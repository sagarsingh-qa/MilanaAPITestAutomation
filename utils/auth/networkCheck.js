// utils/auth/networkCheck.js
const https = require('https');
const http = require('http');

/**
 * Tests network connectivity to a URL
 * @param {string} url - The URL to test connection to
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<boolean>} - True if connection successful
 */
async function testConnection(url, timeout = 10000) {
  return new Promise((resolve) => {
    try {
      const protocol = url.startsWith('https') ? https : http;
      const req = protocol.get(url, { timeout }, (res) => {
        console.log(`Connection to ${url} returned status: ${res.statusCode}`);
        resolve(res.statusCode >= 200 && res.statusCode < 400);
      });

      req.on('error', (err) => {
        console.error(`Connection to ${url} failed: ${err.message}`);
        resolve(false);
      });

      req.on('timeout', () => {
        console.error(`Connection to ${url} timed out after ${timeout}ms`);
        req.destroy();
        resolve(false);
      });
    } catch (error) {
      console.error(`Error testing connection to ${url}: ${error.message}`);
      resolve(false);
    }
  });
}

module.exports = {
  testConnection,
};
