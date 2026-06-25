const { test, expect } = require('@playwright/test');
const { sendRequest } = require('../utils/api');
const { validateSuccessResponse } = require('../utils/validators/responseValidators');
const { buildStandardPartyTypesPayload } = require('../utils/payloads/lookupPayloadBuilders');
const { buildJurisdictionsPayload } = require('../utils/payloads/lookupPayloadBuilders');
const { logger } = require('../utils/logging');
const { writeJsonToTemp } = require('../utils/data');

let standardPartyTypeSysId;

/******* Attorney Search API Tests ********/ 
test('Get the standardPartyTypeSysId using StandardPartyTypes Look up API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const lookupApiURL = testInfo.project.use.LOOKUPAPI;
  // Build payload for Save Client
  const payload = buildStandardPartyTypesPayload();
  // Set endpoint
  const endpoint = 'LookupAPI/StandardPartyTypes';
  // Send request using reusable API client
  const { status, body } = await sendRequest(lookupApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
  // Extract standardPartyTypeSysId from response
  standardPartyTypeSysId = body.content[0].standardPartyTypeSysId;

  // Save to temp file for use in other test files using utility
  writeJsonToTemp('standardPartyTypeSysId.json', { standardPartyTypeSysId });
  
  logger.info(`Standard Party Type System ID Found in the response is::::: ${standardPartyTypeSysId}`);
  console.log('Standard Party Type System ID:', standardPartyTypeSysId);
});

//****JusrisdictionsLookUp */
test('Get the JurisdictionSysId using Jurisdictions Look up API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const lookupApiURL = testInfo.project.use.LOOKUPAPI;
  // Build payload for Save Client
  const payload = buildJurisdictionsPayload();
  // Set endpoint
  const endpoint = 'LookupAPI/JusrisdictionsLookUp';
  // Send request using reusable API client
  const { status, body } = await sendRequest(lookupApiURL, endpoint, payload, { 'Content-Type': 'application/json' });  
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
  // Extract JurisdictionSysId from response
  const jurisdictionSysId = body.content[0].jurisdictionSysId;

  logger.info(`Jurisdiction System ID Found in the response is::::: ${jurisdictionSysId}`);
  console.log('Jurisdiction System ID:', jurisdictionSysId);
});