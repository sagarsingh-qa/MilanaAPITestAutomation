
const { test, expect } = require('@playwright/test');
const { sendRequest, sendRequestWithParam } = require('../utils/api');
const { validateSuccessResponse } = require('../utils/validators/responseValidators');
const { logger } = require('../utils/logging');
const { readJsonValue, readJsonFile } = require('../utils/data');

const {
  buildCaseInformationPayload,
  buildCaseFactsPayload,
  buildInsertCaseAttorneysPayload,
  buildInsertCaseJudgePayload,
  buildInsertCaseStandardPartyPayload,
  buildSaveClientPayload,
  buildCloneCasePayload,
  buildNatureOfSuitLookUpPayload

} = require('../utils/payloads/CMWritePayloadBuilders');

const fs = require('fs');
const path = require('path');


// Read values from temp JSON files using utility
const standardPartyTypeSysId = readJsonValue('./temp/standardPartyTypeSysId.json', 'standardPartyTypeSysId');
const { attySysId, attorneyId } = readJsonFile('./temp/attorneyIds.json');
const  judgeSysId  = readJsonValue('./temp/judgeIds.json','judgeSysId');
const standardPartySysId = readJsonValue('./temp/standardPartySysId.json', 'standardPartySysId');

let savedCaseSysId;
let caseUID;
let matterSysId;
let jurisdictionId;
const persistedCaseFile = path.resolve(__dirname, '../temp/savedCaseSysId.json');

// Helper to load persisted caseSysId if in-memory value not present (e.g. test retry scenario)
function ensureCaseSysIdLoaded() {
  if (!savedCaseSysId) {
    try {
      if (fs.existsSync(persistedCaseFile)) {
        const raw = fs.readFileSync(persistedCaseFile, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.caseSysId) {
          savedCaseSysId = parsed.caseSysId;
          logger.info(`Loaded persisted caseSysId=${savedCaseSysId} from ${persistedCaseFile}`);
        } else {
          logger.warn(`Persisted case file found but caseSysId missing: ${persistedCaseFile}`);
        }
      } else {
        logger.warn(`Persisted case file does not exist (expected after first case creation): ${persistedCaseFile}`);
      }
    } catch (e) {
      logger.error(`Failed loading persisted caseSysId: ${e.message}`);
    }
  }
}

/******* CLIENT API TESTS ********/ 
test('POST Save Client', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Generate unique client ID
  const uniqueId = `${Date.now()}`;
  // Build payload for Save Client
  const payload = buildSaveClientPayload(uniqueId);
  // Set endpoint
  const endpoint = 'Client/SaveClient';
  // Send request using reusable API client
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});


/******* CASE API TESTS ********/
test('Save a Case using Case Information API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Generate unique random size
  const randomSize = Math.floor(Math.random() * (99999 - 10 + 1)) + 10;
  // Build payload for Save Case
  const payload = buildCaseInformationPayload(randomSize);
  // Set endpoint
  const endpoint = 'Case/CaseInformation';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
  console.log(`Case Information API response body: ${JSON.stringify(body)}`);
  // Save caseSysId for use in next test
  /*
  savedCaseSysId = body.content.caseSysId;
  caseUID = body.content.caseUID;
  matterSysId = body.content.matterSysId ?? body.content.matterSysID ?? body.content.inMatterSysID ?? null;
  */
  
  // Save caseSysId,caseUID and matterSysId for use in next test
  const content = body?.content || {};
  savedCaseSysId = content.caseSysId;
  caseUID = content.caseUID;
  matterSysId = content.matterSysId ?? content.matterSysID ?? content.inMatterSysID ?? null;
  jurisdictionId = content.jurisdiction ?? null;

  logger.info(`Persisting newly created caseSysId=${savedCaseSysId},caseUID=${caseUID}, matterSysId=${matterSysId} and jurisdictionId=${jurisdictionId} for downstream tests/retries.`);
  try {
    fs.writeFileSync(persistedCaseFile, JSON.stringify({ caseSysId: savedCaseSysId, caseUID: caseUID, matterSysId: matterSysId ?? null, jurisdictionId: jurisdictionId ?? null }, null, 2), 'utf-8');
  } catch (e) {
    logger.error(`Failed to persist caseSysId to ${persistedCaseFile}: ${e.message}`);
  }
});

test('Save Case Facts using CaseFacts API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Build payload for Save Case
  const payload = buildCaseFactsPayload(savedCaseSysId);
  // Set endpoint
  const endpoint = 'Case/CaseFacts';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});

test('Assign Attorney to Case using InsertCaseAttorneys API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Build payload for Assign Attorney
  ensureCaseSysIdLoaded();
  logger.info(`Assigning Attorney ID: ${attorneyId} and Atty Sys ID: ${attySysId} to Case Sys ID: ${savedCaseSysId}`);
  
  const payload = buildInsertCaseAttorneysPayload(savedCaseSysId, attySysId, attorneyId);
  // Set endpoint
  const endpoint = 'Case/InsertCaseAttorneys';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});

test('Assign a Judge to a case using InsertCaseJudges API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Build payload for Assign Judge
  ensureCaseSysIdLoaded();
  logger.info(`Assigning Judge ID: ${judgeSysId} to Case Sys ID: ${savedCaseSysId}`);
  const payload = buildInsertCaseJudgePayload(savedCaseSysId, judgeSysId);
  // Set endpoint
  const endpoint = 'Case/InsertCaseJudges';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});

test('Assign Standard Party to Case using InsertCaseStandardParties API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Build payload for Assign Standard Party
  ensureCaseSysIdLoaded();
  logger.info(`Assigning Standard Party Sys ID: ${standardPartySysId} with Standard Party Type Sys ID: ${standardPartyTypeSysId} to Case Sys ID: ${savedCaseSysId}`);
  const payload = buildInsertCaseStandardPartyPayload(savedCaseSysId, standardPartySysId, standardPartyTypeSysId);
  // Set endpoint
  const endpoint = 'Case/InsertCaseStandardParties';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Assign Standard Party response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});

test('Verify Clone Case API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Generate unique random size
  const randomSize = Math.floor(Math.random() * (99999 - 10 + 1)) + 10;
  // Build payload for Clone Case
  ensureCaseSysIdLoaded();
  const payload = buildCloneCasePayload(randomSize,savedCaseSysId);
  logger.info(`Cloning case from sourceCaseSysId=${savedCaseSysId} with new extension=${randomSize}`);
  // Set endpoint
  const endpoint = 'Case/CloneCase';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Clone Case response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});

test('Verify Nature of Suit LookUp API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  // Build payload for Nature of Suit LookUp
  const payload = buildNatureOfSuitLookUpPayload();
  logger.info(`Looking up Nature of Suit values for Company ID=1`); 
  // Set endpoint
  const endpoint = 'LookupAPI/NatureOfSuitLookUp';
  // Send request using reusable API Case
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' }); 

  logger.info(`Nature of Suit LookUp response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);
  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
});


