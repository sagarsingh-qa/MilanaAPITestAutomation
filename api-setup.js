// api-setup.js
// This is a simplified setup file that only prepares for API testing
// without trying to use browser-based authentication

const fs = require('fs');

/**
 * Checks if auth.json exists and creates a mock one if it doesn't
 */
function ensureAuthFile() {
  try {
    // Check if auth.json exists
    if (fs.existsSync('auth.json')) {
      console.log('✅ Using existing auth.json file');
      return true;
    }
    
    // Create mock auth tokens
    const mockTokens = {
      authToken: "mock_auth_token_for_api_testing",
      token: "mock_token_for_api_testing"
    };
    
    fs.writeFileSync('auth.json', JSON.stringify(mockTokens, null, 2));
    console.log('⚠️ Created mock auth.json for API testing only.');
    console.log('⚠️ Note: Some API calls may fail if they require valid authentication.');
    return true;
  } catch (error) {
    console.error('❌ Failed to ensure auth.json exists:', error.message);
    return false;
  }
}

module.exports = async (config) => {
  console.log('🌀 Running simplified API setup...');
  
  if (ensureAuthFile()) {
    console.log('✅ API setup completed successfully');
  } else {
    throw new Error('❌ API setup failed');
  }
};