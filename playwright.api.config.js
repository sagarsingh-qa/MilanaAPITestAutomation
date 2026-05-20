// playwright.api.config.js - Configuration for API tests only
const { defineConfig } = require('@playwright/test');

// Detect current environment (default: stage)
const ENV = process.env.ENV || 'stage';

// Define env-specific values
const envConfig = {
  qa: {
    baseURL: 'https://edockets.qa.alncorp.com/login',
    identityURL: "https://identity.qa.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Fedockets.qa.alncorp.com",
    username: 'ppalle@alncorp.com',
    password: 'P@ssw0rd',
    waitURL: 'https://edockets.qa.alncorp.com/case-management/cm',
    CMREADAPI: 'https://cmread.api.qa.alncorp.com/api/',
    CMWRITEAPI: 'https://cmwrite.api.qa.alncorp.com/api/',
    LOOKUPAPI: 'https://lookups.api.qa.alncorp.com/api/',
    STRIDYN_AUTODOCKET_READAPI: 'https://api.qa.stridyn.aderant.com/milana-autodocket-readapi/api/'
  },
  stage: {
    baseURL: 'https://edockets.stage.alncorp.com/login',
    identityURL: "https://identity.stage.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Fedockets.stage.alncorp.com",
    username: 'sagar.aderant@gmail.com',
    password: 'TestAutomation@123',
    waitURL: 'https://edockets.stage.alncorp.com/case-management/cm',
    CMREADAPI: 'https://cmread.api.stage.alncorp.com/api/',
    CMWRITEAPI: 'https://cmwrite.api.stage.alncorp.com/api/',
    LOOKUPAPI: 'https://lookups.api.stage.alncorp.com/api/',
    STRIDYN_AUTODOCKET_READAPI: 'https://api.stage.stridyn.aderant.com/milana-autodocket-readapi/api/'
  },
  prod: {
    baseURL: 'https://alncloud.alncorp.com/login',
    identityURL: "https://identity.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Falncloud.alncorp.com",
    username: 'QAAutoTestUser01@aderant.com',
    password: 'AdAdminQATest01$',
    waitURL: 'https://alncloud.alncorp.com/case-management/cm',
    CMREADAPI: 'https://cmread.api.stage.alncorp.com/api/',
    CMWRITEAPI: 'https://cmwrite.api.stage.alncorp.com/api/',
    LOOKUPAPI: 'https://lookups.api.stage.alncorp.com/api/',
    STRIDYN_AUTODOCKET_READAPI: 'https://api.stridyn.aderant.com/milana-autodocket-readapi/api/'
  }
};

const selectedEnv = envConfig[ENV];
if (!selectedEnv) {
  throw new Error(`Invalid ENV value: '${ENV}'. Must be one of ${Object.keys(envConfig).join(', ')}`);
}

module.exports = defineConfig({
  // Use simplified API-focused setup
  globalSetup: require.resolve('./api-setup.js'),
  testDir: './tests',
  timeout: 120 * 1000, // Increased to 120 seconds
  expect: {
    timeout: 15000, // Increased to 15 seconds
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 1, // Set to 1 for local testing, increase for CI if needed
  workers: 2, // Set to 2 for local testing, increase for CI if needed

  reporter: [
   ['list'],  
   ['html', { outputFolder: 'playwright-report', open: 'never' }],
   ['./emailReporter.js']
  ],
  
  // Simplified for headless API testing
  use: {
    headless: true,
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  // Pass environment data to tests via project.use
  projects: [
    {
      name: ENV.toUpperCase(),
      use: {
        baseURL: selectedEnv.baseURL,
        identityURL: selectedEnv.identityURL,
        username: selectedEnv.username,
        password: selectedEnv.password,
        waitURL: selectedEnv.waitURL,
        CMREADAPI: selectedEnv.CMREADAPI,
        CMWRITEAPI: selectedEnv.CMWRITEAPI,
        LOOKUPAPI: selectedEnv.LOOKUPAPI,
        STRIDYN_AUTODOCKET_READAPI: selectedEnv.STRIDYN_AUTODOCKET_READAPI,
      },
    },
  ],
});