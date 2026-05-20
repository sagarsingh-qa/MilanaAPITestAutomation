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
    const token = tokens.token || tokens.authorization;
    const authToken = tokens.authToken || tokens['x-auth'];

    if (!token || !authToken) {
      throw new Error('Missing token/authToken in auth.json');
    }

    return await request.newContext({
      baseURL: apiURL,
      extraHTTPHeaders: {
        Authorization: `Bearer ${token}`,
        'x-auth': `Bearer ${authToken}`,
      },
    });
  } catch (err) {
    console.error('❌ Failed to create API context:', err);
    throw err;
  }
}

module.exports = { createAPIContext };
