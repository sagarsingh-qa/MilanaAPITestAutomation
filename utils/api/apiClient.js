// utils/api/apiClient.js
const { createAPIContext } = require('../auth');
const logger = require('../logging/logger');

// Generic JSON parse with fallback
function tryParse(text) {
  try { return JSON.parse(text); } catch { return { raw: text }; }
}

async function sendRequest(apiURL, endpoint, payload, headers = {}) {
  logger.info(`POST ${apiURL}${endpoint} payload=${JSON.stringify(payload)}`);
  const apiContext = await createAPIContext(apiURL);
  const response = await apiContext.post(endpoint, { data: payload, headers });
  return {
    status: response.status(),
    body: tryParse(await response.text()),
    response
  };
}

async function sendRequestWithParam(apiURL, endpoint, headers = {}) {
  logger.info(`POST (no body) ${apiURL}${endpoint}`);
  const apiContext = await createAPIContext(apiURL);
  const response = await apiContext.post(endpoint, { headers });
  return {
    status: response.status(),
    body: tryParse(await response.text()),
    response
  };
}

async function sendGetRequestWithParam(apiURL, endpoint, headers = {}) {
  logger.info(`GET ${apiURL}${endpoint}`);
  const apiContext = await createAPIContext(apiURL);
  const response = await apiContext.get(endpoint, { headers });
  return {
    status: response.status(),
    body: tryParse(await response.text()),
    response
  };
}

async function sendGetRequest(apiURL, endpoint, headers = {}) {
  logger.info(`GET ${apiURL}${endpoint}`);
  const apiContext = await createAPIContext(apiURL);
  const response = await apiContext.get(endpoint, { headers });
  return {
    status: response.status(),
    body: tryParse(await response.text()),
    response
  };
}

module.exports = { sendRequest, sendRequestWithParam, sendGetRequest, sendGetRequestWithParam };