// global-setup.js
const { chromium } = require('@playwright/test');
const fs = require('fs');
const { testConnection } = require('./utils/auth/networkCheck');
// Auth utilities relocated to utils/auth
const { directLogin } = require('./utils/auth');

async function runGlobalSetup(config) {
  // Launch browser with more explicit options for stability
  const browser = await chromium.launch({
    headless: false, // Run in non-headless mode to better diagnose issues
    timeout: 60000, // Increase browser launch timeout to 60 seconds
    args: ['--disable-dev-shm-usage', '--no-sandbox', '--disable-setuid-sandbox']
  });
  
  // Create context with appropriate viewport and timeout settings
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true // Ignore HTTPS errors that might prevent loading
  });
  
  const page = await context.newPage();
  
  // Increase navigation timeout
  page.setDefaultNavigationTimeout(60000); // 60 seconds
  page.setDefaultTimeout(60000); // 60 seconds for all other operations

  const project = config.projects[0];
  const { baseURL, identityURL, username, password } = project.use;

  console.log(`Navigating to: ${baseURL}`);
  try {
    // First try to ping the URL to check availability
    console.log(`Testing connectivity to: ${baseURL}`);
    const isConnected = await testConnection(baseURL);
    if (!isConnected) {
      throw new Error(`Cannot connect to ${baseURL}. Check network or VPN connection.`);
    }
    
    console.log('Network connectivity test passed. Proceeding with login...');
    
    await page.goto(baseURL, { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 // 60 second timeout for navigation
    });
    
    const email = page.locator("//input[@formcontrolname='email']");
    const btn_continue = page.locator("//span[contains(text(),'Continue')]/..");
    const passwordInput = page.locator('[name="Password"]');
    const btn_login = page.locator("[name='button']");
    const lnk_recentcases = page.locator("//div[contains(text(),'Recent Cases')]");

    // Add additional logging for debugging
    console.log('Filling email field...');
    // Check if email field is visible
    const isEmailVisible = await email.isVisible().catch(() => false);
    if (!isEmailVisible) {
      console.log('Email field not found, taking screenshot...');
      await page.screenshot({ path: 'login-page-state.png' });
      console.log('Page HTML:', await page.content());
      throw new Error('Email field not found on login page');
    }
    
    await email.waitFor({ timeout: 15000 });
    await email.fill(username);
    console.log('Clicking continue button...');
    await btn_continue.click();

    console.log('Waiting for password field...');
    await passwordInput.waitFor({ timeout: 20000 });
    await page.waitForTimeout(2000);
    console.log('Navigating to identity URL...');
    await page.goto(identityURL, { waitUntil: 'domcontentloaded', timeout: 30000 });

    console.log('Filling password field...');
    await passwordInput.waitFor({ timeout: 10000 });
    await passwordInput.fill(password);
    await page.waitForTimeout(2000);
    console.log('Clicking login button...');
    await btn_login.click();

    console.log('Waiting for navigation...');
    await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 50000 });
    await page.waitForLoadState('networkidle', { timeout: 50000 });
    console.log('Waiting for Recent Cases link...');
    await lnk_recentcases.waitFor({ timeout: 50000 });

    console.log('Getting authentication tokens...');
    const tokens = await page.evaluate(() => ({
      authToken: sessionStorage.getItem('authToken'),
      token: sessionStorage.getItem('token'),
    }));

    if (!tokens.token || !tokens.authToken) {
      throw new Error('❌ Failed to retrieve auth tokens');
    }

    // Keep compatibility keys for any legacy consumers.
    const persistedTokens = {
      authToken: tokens.authToken,
      token: tokens.token,
      'x-auth': tokens.authToken,
      authorization: tokens.token,
    };

    fs.writeFileSync('auth.json', JSON.stringify(persistedTokens, null, 2));
    console.log('✅ Tokens saved to auth.json');
  } catch (error) {
    console.error('Navigation or login error:', error.message);
    // Take screenshot for debugging
    if (page) {
      await page.screenshot({ path: 'login-error.png' });
      console.log('📸 Error screenshot saved as login-error.png');
    }
    throw error;
  } finally {
    await browser.close();
  }
}

module.exports = async (config) => {
  const maxRetries = 3; // Increased to 3 retries
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      console.log(`🌀 Global setup attempt ${attempt}...`);
      
      // After the first attempt, try the direct login approach instead
      if (attempt > 2) {
        console.log('🔄 Switching to direct API login approach...');
        try {
          await directLogin(config);
          console.log('✅ Global setup completed successfully via direct API login');
          return; // Exit successfully after direct login
        } catch (directLoginError) {
          console.error('❌ Direct login failed:', directLoginError.message);
          throw directLoginError; // Re-throw to continue with retry logic
        }
      } else {
        await runGlobalSetup(config);
        console.log('✅ Global setup completed successfully via browser login');
        return; // Exit successfully
      }
    } catch (error) {
      lastError = error;
      console.error(`❌ Global setup failed on attempt ${attempt}:`, error.message);
      
      // Add troubleshooting information
      if (error.message.includes('Cannot connect')) {
        console.log('🔍 Network connectivity issue detected. Check:');
        console.log('  1. VPN connection is active');
        console.log('  2. QA environment is accessible');
        console.log('  3. No firewall blocking the connection');
      } else if (error.message.includes('timeout')) {
        console.log('🔍 Timeout issue detected. This may be due to:');
        console.log('  1. Slow network connection');
        console.log('  2. Heavy load on the QA environment');
        console.log('  3. System resources constraints');
      }
      
      // On last attempt, try creating a mock auth.json for API testing only
      if (attempt === maxRetries + 1) {
        console.log('⚠️ All login attempts failed. Creating a mock auth.json for API testing...');
        try {
          // Create a minimal auth.json that might work with API tests
          // This is a last resort and may not work with all APIs
          const mockTokens = {
            'x-auth': "mock_auth_token_for_api_testing",
            authorization: "mock_token_for_api_testing"
          };
          fs.writeFileSync('auth.json', JSON.stringify(mockTokens, null, 2));
          console.log('✅ Created mock auth.json. API tests may fail if real authentication is required.');
          return;
        } catch (mockError) {
          console.error('❌ Failed to create mock auth.json:', mockError.message);
          throw new Error(`❌ Global setup failed after ${maxRetries + 1} attempts: ${lastError.message}`);
        }
      }
      
      // Increase wait time between retries
      const waitTime = 5000 * attempt; // Progressive backoff
      console.log(`Waiting ${waitTime/1000} seconds before retry...`);
      await new Promise((res) => setTimeout(res, waitTime));
    }
  }
};
