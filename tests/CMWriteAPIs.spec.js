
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
  buildNatureOfSuitLookUpPayload,
  buildSaveDocketInformationPayload,
  buildSendEmailPayload,
  buildSaveDocketEventsPayload,
  buildSaveEventPayload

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

//Read values from temp JSON files using utility
let savedDocketSysId;
const persistedDocketFile = path.resolve(__dirname, '../temp/savedDocketSysId.json');

// Helper to load persisted docketSysId if in-memory value not present (e.g. test retry scenario)
function ensureDocketSysIdLoaded() {
  if (!savedDocketSysId) {
    try {
      if (fs.existsSync(persistedDocketFile)) {
        const raw = fs.readFileSync(persistedDocketFile, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.docketSysId) {
          savedDocketSysId = parsed.docketSysId;
          logger.info(`Loaded persisted docketSysId=${savedDocketSysId} from ${persistedDocketFile}`);
        } else {
          logger.warn(`Persisted docket file found but docketSysId missing: ${persistedDocketFile}`);
        }
      } else {
        logger.warn(`Persisted docket file does not exist (expected after first docket creation): ${persistedDocketFile}`);
      }
    } catch (e) {
      logger.error(`Failed loading persisted docketSysId: ${e.message}`);
    }
  }
}


// Read values from temp JSON files using utility
let savedEventSysId;
const persistedEventFile = path.resolve(__dirname, '../temp/savedEventSysId.json');

// Helper to load persisted eventSysId if in-memory value not present (e.g. test retry scenario)
function ensureEventSysIdLoaded() {
  if (!savedEventSysId) {
    try {
      if (fs.existsSync(persistedEventFile)) {
        const raw = fs.readFileSync(persistedEventFile, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.eventSysId) {
          savedEventSysId = parsed.eventSysId;
          logger.info(`Loaded persisted eventSysId=${savedEventSysId} from ${persistedEventFile}`);
        } else {
          logger.warn(`Persisted event file found but eventSysId missing: ${persistedEventFile}`);
        }
      } else {
        logger.warn(`Persisted event file does not exist (expected after first event creation): ${persistedEventFile}`);
      }
    } catch (e) {
      logger.error(`Failed loading persisted eventSysId: ${e.message}`);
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


/************************* July ************************/
test('Save Docket Information using SaveDocketInformation API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;

  // Ensure case id is available from prior creation or persisted temp file
  ensureCaseSysIdLoaded();
  logger.info(`Saving docket information for Case Sys ID: ${savedCaseSysId}`);

  // Build payload for Save Docket Information
  const payload = buildSaveDocketInformationPayload(savedCaseSysId);

  // Set endpoint
  const endpoint = 'Docket/SaveDocketInformation';

  // Send request using reusable API client
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Save Docket Information response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);

  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
  logger.info(`Docket information saved successfully. Response: ${JSON.stringify(body)}`);

  // Save docketSysId for use in next test
  const content = body?.content || {};
  savedDocketSysId = content?.docketSysId;
  logger.info(`Persisting newly created docketSysId=${savedDocketSysId} for downstream tests/retries.`); 
  try {
    fs.writeFileSync(persistedDocketFile, JSON.stringify({ docketSysId: savedDocketSysId }, null, 2), 'utf-8');
  } catch (e) {
    logger.error(`Failed to persist docketSysId to ${persistedDocketFile}: ${e.message}`);
  } 
});

////////////******************///////////////////

test('Send Email using SendEmail API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;
  const orgGuid = 'CE2D7FB9-16BF-43DE-9F19-C94C62267E14'; // Replace with actual orgGuid if needed

  // Build payload for Send Email
  const payload = buildSendEmailPayload();
  logger.info(`Sending docket advisory email to: ${payload.ToMail}`);

  // Set endpoint
  //const endpoint = `EmailEventGrid/SendEmail?orgGuid=${orgGuid}`;
  const endpoint = `Event/SaveEmailWizard`;

  // Send request using reusable API client
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Send Email response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);

  // Assert status code
  expect(status).toBe(200);
  // Assert explicit success contract
  expect(body?.is_success).toBeTruthy();
  // Validate response body
  validateSuccessResponse(body);
  logger.info(`Email sent successfully. Response: ${JSON.stringify(body)}`);
});

/////////////*************************///////////////////
// Save Docket Events using SaveDocketEvents API
test('Save Docket Events using SaveDocketEvents API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;

  // Ensure docket id is available from prior creation or persisted temp file
  ensureDocketSysIdLoaded();
  logger.info(`Saving docket events for Docket Sys ID: ${savedDocketSysId}`);

  // Build payload for Save Docket Events
  const payload = buildSaveDocketEventsPayload(savedDocketSysId);
  logger.info(`Saving docket events with DocketSysID=${payload.DocketSysID}, StartDate=${payload.Events[0].StartDateObj}, EndDate=${payload.Events[0].EndDateObj}, Caption=${payload.Events[0].Caption}`);

  // Set endpoint
  const endpoint = 'Docket/SaveDocketEvents';

  // Send request using reusable API client
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Save Docket Events response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);

  // Assert status code
  expect(status).toBe(200);
  // Validate response body
  validateSuccessResponse(body);
  logger.info(`Docket events saved successfully. Response: ${JSON.stringify(body)}`);

  //save eventSysId for use in next test
  const content = body?.content || {};
  const eventSysId =
    content?.events?.[0]?.eventSysId === 0
      ? content?.newEventSysId
      : content?.events?.[0]?.eventSysId;

  // Persist eventSysId to temp file for downstream tests/retries
  savedEventSysId = eventSysId;
  logger.info(`Persisting newly created eventSysId=${savedEventSysId} for downstream tests/retries.`);
  try {
    fs.writeFileSync(persistedEventFile, JSON.stringify({ eventSysId: savedEventSysId }, null, 2), 'utf-8');
  } catch (e) {
    logger.error(`Failed to persist eventSysId to ${persistedEventFile}: ${e.message}`);
  }
});

////////////////////******************//////////////////////
test('Save Events using SaveEvents API', async ({}, testInfo) => {
  // Get Write API URL from project config
  const writeApiURL = testInfo.project.use.CMWRITEAPI;

  // Ensure docket id is available from prior creation or persisted temp file
  ensureDocketSysIdLoaded();
  logger.info(`Saving events for Docket Sys ID: ${savedDocketSysId}`);

  // Build payload for Save Events
  const payload = buildSaveEventPayload(savedDocketSysId);
  logger.info(`Saving events with DocketSysID=${payload.DocketSysID}, PrimaryEventDate=${payload.Events[0].StartDateObj}, EventCount=${payload.Events.length}`);

  // Set endpoint
  const endpoint = 'Docket/SaveEvents';

  // Send request using reusable API client
  const { status, body } = await sendRequest(writeApiURL, endpoint, payload, { 'Content-Type': 'application/json' });
  logger.info(`Save Events response status=${status}, is_success=${body && body.is_success}, message=${body && body.message}`);

  // Assert status code
  expect(status).toBe(200);
  //
  validateSuccessResponse(body);
  logger.info(`Save Events completed successfully. Response: ${JSON.stringify(body)}`);

  // Save eventSysId for use in next test
  const content = body?.content || {};
  const eventSysId =
  content?.events?.[0]?.eventSysId === 0
    ? content?.newEventSysId
    : content?.events?.[0]?.eventSysId;

  // Persist eventSysId to temp file for downstream tests/retries
  savedEventSysId = eventSysId;
  logger.info(`Persisting newly created eventSysId=${savedEventSysId} for downstream tests/retries.`);  
  try {
    fs.writeFileSync(persistedEventFile, JSON.stringify({ eventSysId: savedEventSysId }, null, 2), 'utf-8');
  } catch (e) {
    logger.error(`Failed to persist eventSysId to ${persistedEventFile}: ${e.message}`);
  } 
  
  logger.info(`Save Events completed successfully. eventSysId=${eventSysId}`);
});



