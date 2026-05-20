// utils/auth/directLoginStrategy.js
const fs = require('fs');

/**
 * Attempts direct (non-UI) authentication against the identity provider.
 * Expects project.use.identityURL, username, password.
 * Returns { authToken, token } persisted to auth.json
 */
async function directLogin(config) {
  const project = config.projects[0];
  const { identityURL, username, password } = project.use;

  console.log('🔑 Attempting direct login via authentication APIs...');

  const urlObj = new URL(identityURL);
  const domain = urlObj.origin;

  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);
  formData.append('grant_type', 'password');
  formData.append('client_id', 'eDockets');
  formData.append('scope', 'openid profile email');

  try {
    const fetch = await import('node-fetch').then(module => module.default);
    const tokenEndpoint = `${domain}/connect/token`;
    console.log(`Requesting token from: ${tokenEndpoint}`);

    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    if (!response.ok) {
      throw new Error(`Failed to get token: ${response.status} ${response.statusText}`);
    }

    const tokenData = await response.json();

    const tokens = {
      authToken: tokenData.access_token,
      token: tokenData.id_token || tokenData.access_token
    };

    if (!tokens.token || !tokens.authToken) {
      throw new Error('Failed to extract required tokens from response');
    }

    fs.writeFileSync('auth.json', JSON.stringify(tokens, null, 2));
    console.log('✅ Tokens saved to auth.json via direct authentication');

    return tokens;
  } catch (error) {
    console.error('❌ Direct login failed:', error.message);
    throw error;
  }
}

module.exports = { directLogin };
