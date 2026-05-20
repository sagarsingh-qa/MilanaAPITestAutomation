// @ts-check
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
  globalSetup: require.resolve('./global-setup'),
  testDir: './tests',
  timeout: 120 * 1000, // Increased to 120 seconds
  expect: {
    timeout: 15000, // Increased to 15 seconds
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  //retries: process.env.CI ? 2 : 0,
  retries: 1, // Set to 1 for local testing, increase for CI if needed
  //workers: process.env.CI ? 1 : undefined,
  workers: 2, // Set to 2 for local testing, increase for CI if needed

  reporter: [
   ['list'],  
  ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ['./emailReporter.js']
],
  
  use: {
    //baseURL: selectedEnv.baseURL,
    headless: false,
    browserName: 'chromium',
    screenshot: 'on',
    trace: 'retain-on-failure',
    launchOptions: {
      slowMo: 100, // Slow down operations by 100ms for stability
      timeout: 60000, // 60 seconds launch timeout
      args: ['--disable-dev-shm-usage', '--no-sandbox', '--disable-setuid-sandbox']
    },
    navigationTimeout: 60000, // 60 seconds navigation timeout
    actionTimeout: 30000, // 30 seconds action timeout
    //extraHTTPHeaders: {
      //'env-user': selectedEnv.username,
    //},
  },

  // ✅ Inject additional env data to each test via project.use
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
        STRIDYN_AUTODOCKET_READAPI: selectedEnv.STRIDYN_AUTODOCKET_READAPI
      },
    },
  ],
});
