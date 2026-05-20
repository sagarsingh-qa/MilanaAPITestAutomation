// @ts-check
const { defineConfig } = require('@playwright/test');

// Detect current environment (default: stage)
const ENV = process.env.ENV || 'stage';

// Define env-specific values
const envConfig = {
  qa: {
    baseURL: 'https://edockets.qa.alncorp.com/login',
    identityURL: "https://identity.qa.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Fedockets.qa.alncorp.com",
    username: 'sagar.aderant@gmail.com',
    password: 'TestAutomation@123',
    waitURL: 'https://edockets.qa.alncorp.com/case-management/cm',
    APIURL: 'https://restful-booker.herokuapp.com',
  },
  stage: {
    baseURL: 'https://edockets.stage.alncorp.com/login',
    identityURL: "https://identity.stage.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Fedockets.stage.alncorp.com",
    username: 'sagar.aderant@gmail.com',
    password: 'TestAutomation@123',
    waitURL: 'https://edockets.stage.alncorp.com/case-management/cm',
    APIURL: 'https://restful-booker.herokuapp.com',
  },
  prod: {
    baseURL: 'https://alncloud.alncorp.com/login',
    identityURL: "https://identity.alncorp.com/Account/Login?mlp=true&client=eDockets&returnUrl=https%3A%2F%2Falncloud.alncorp.com",
    username: 'QAAutoTestUser01@aderant.com',
    password: 'AdAdminQATest01$',
    waitURL: 'https://alncloud.alncorp.com/case-management/cm',
    APIURL: 'https://restful-booker.herokuapp.com',
  }
};

const selectedEnv = envConfig[ENV];

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60 * 1000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  //retries: process.env.CI ? 2 : 0,
  retries: 1, // Set to 1 for local testing, increase for CI if needed
  //workers: process.env.CI ? 1 : undefined,
  workers: 2, // Set to 2 for local testing, increase for CI if needed

  use: {
    //baseURL: selectedEnv.baseURL,
    headless: false,
    browserName: 'chromium',
    screenshot: 'on',
    trace: 'retain-on-failure',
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
        APIURL: selectedEnv.APIURL,
      },
    },
  ],
});
