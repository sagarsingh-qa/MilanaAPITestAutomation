// utils/validators/responseValidators.js
const logger = require('../logging/logger');

function validateSuccessResponse(body) {
  logger.info(`Validating success response (keys=${Object.keys(body).length})`);
  if (!body || typeof body !== 'object') {
    throw new Error('API response body is not an object.');
  }
  if (body.is_success === false || (body.is_success !== undefined && !body.is_success)) {
    throw new Error(`API call failed. Message: ${body.message || 'No message provided.'}`);
  }
  return true;
}

module.exports = { validateSuccessResponse };