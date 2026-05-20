// utils/auth/APIContextManager.js
const fs = require('fs');
const { request } = require('@playwright/test');

/**
 * Creates a Playwright APIRequestContext with auth headers loaded from auth.json.
 * @param {string} apiURL - Base URL for API requests.
 */
async function createAPIContext(apiURL) {
  try {
    const tokens = JSON.parse(fs.readFileSync('auth.json', 'utf8'));
    return await request.newContext({
      baseURL: apiURL,
      extraHTTPHeaders: {
        Authorization: `Bearer ${tokens.token}`,
        'x-auth': `Bearer ${tokens.authToken}`,
      },
    });
  } catch (err) {
    console.error('❌ Failed to create API context:', err);
    throw err;
  }
}

module.exports = { createAPIContext };
