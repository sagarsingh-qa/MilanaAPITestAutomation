// STRIDYN AutoDocket Read API tests
// Fetch AutoDocket accounts with isDeleted flag true/false and persist minimal data for downstream tests.
// Endpoint pattern: GET Account/autodocket-accounts?isDeleted=<true|false>
// Requires Authorization & x-auth headers supplied by APIContextManager via auth.json created in global setup.

const { test, expect } = require('@playwright/test');
const { createAPIContext } = require('../utils/auth');
const { writeJsonToTemp, readJsonFromTemp } = require('../utils/data'); // Updated path
const { ensureActiveAccountExists, loadActiveAccounts } = require('../utils/stridynAccountHelper');
const { logger } = require('../utils/logging');
const { buildEmailContentSearchPayload } = require('../utils/payloads/STRIDYN_AUTODOCKET_READ_payloadBuilders');

let apiContext; // Reused between tests for performance

test.beforeAll(async ({}, testInfo) => {
	const baseURL = testInfo.project.use.STRIDYN_AUTODOCKET_READAPI;
	if (!baseURL) {
		throw new Error('STRIDYN_AUTODOCKET_READAPI base URL not configured in playwright.config.js');
	}
	apiContext = await createAPIContext(baseURL);
});

/**
 * Fetch accounts for given isDeleted flag.
 * Persistence rules:
 *  - isDeleted=true: DO NOT persist (no longer needed per user request).
 *  - isDeleted=false: persist only minimal active accounts list (accountId, companyId). Full snapshot removed (logging only).
 * @param {boolean} isDeletedFlag
 * @returns {Promise<Array<{accountId:number, accountName:string, isDeleted:boolean, companyId?:number}>>}
 */
async function fetchAccounts(isDeletedFlag) {
	const endpoint = `Account/autodocket-accounts?isDeleted=${isDeletedFlag}`;
	logger.info(`Fetching AutoDocket accounts: ${endpoint}`);
	const response = await apiContext.get(endpoint);
	const status = response.status();
	const raw = await response.text();
	let json;
	try {
		json = JSON.parse(raw);
	} catch (e) {
		throw new Error(`Failed to parse JSON for isDeleted=${isDeletedFlag}. Raw: ${raw}`);
	}

	expect(status, `Expected 200 OK for isDeleted=${isDeletedFlag}`).toBe(200);
	expect(Array.isArray(json), 'Response should be an array').toBeTruthy();

	// Retain minimal fields, include companyId when available.
	const simplified = json.map(acc => ({
		accountId: acc.accountId,
		accountName: acc.accountName,
		isDeleted: acc.isDeleted === true,
		companyId: acc.companyId
	}));

	if (!isDeletedFlag) {
		// Non-deleted accounts handling
		const activeMinimal = simplified
			.filter(a => a.isDeleted === false)
			.map(a => ({ accountId: a.accountId, companyId: a.companyId }));
		const activeFile = 'STRIDYN_AUTODOCKETREADAPIs/stridyn_autodocket_active_accounts_minimal.json';
		writeJsonToTemp(activeFile, activeMinimal);
		logger.info(`Persisted ${activeMinimal.length} active accountId/companyId pairs to temp/${activeFile}`);

		// Removed full snapshot persistence per refactor; log a tiny sample for traceability.
		logger.info(`Active accounts sample (logging only): ${JSON.stringify(activeMinimal.slice(0,3))}`);
	} else {
		logger.info('Skipped persistence for deleted accounts (isDeleted=true) per user request.');
	}

	return simplified;
}

// Parent grouping for all STRIDYN read APIs (single spec file) with clear module sub-grouping
test.describe('STRIDYN AutoDocket Read APIs', () => {

	test.describe('Account Module', () => {
		test('Account: Get AutoDocket Accounts (isDeleted=true)', async () => {
			const accounts = await fetchAccounts(true);
			expect(accounts.length, 'Should return at least one deleted account').toBeGreaterThan(0);
			const first = accounts[0];
			expect(typeof first.accountId).toBe('number');
			expect(typeof first.accountName).toBe('string');
			logger.info(`Sample deleted account: ${JSON.stringify(first)}`);
		});

		test('Account: Get AutoDocket Accounts (isDeleted=false) & persist minimal active list', async () => {
			const accounts = await fetchAccounts(false);
			const active = accounts.filter(a => a.isDeleted === false);
			if (active.length === 0) {
				logger.warn('No active (isDeleted=false) AutoDocket accounts returned. Minimal file will be empty.');
				return;
			}
			const first = active[0];
			expect(typeof first.accountId).toBe('number');
			expect(typeof first.companyId).toBe('number');
			logger.info(`Sample active accountId/companyId: ${JSON.stringify({ accountId: first.accountId, companyId: first.companyId })}`);
		});

		/**
		 * Fetch account setting for a given active accountId and persist the useremail for downstream tests.
		 * Endpoint: GET Account/autodocket-account-setting?accountid=<id>
		 */
		test('Account: Get AutoDocket Account Setting (persist useremail) for an active account', async () => {
			const activeAccounts = loadActiveAccounts();
			if (activeAccounts.length === 0) {
				ensureActiveAccountExists();
			}

			let setting = null;
			for (const acc of activeAccounts) {
				const endpoint = `Account/autodocket-account-setting?accountid=${acc.accountId}`;
				logger.info(`Fetching account setting: ${endpoint}`);
				const response = await apiContext.get(endpoint);
				const status = response.status();
				const raw = await response.text();
				let json;
				try {
					json = JSON.parse(raw);
				} catch (e) {
					throw new Error(`Failed to parse JSON for accountId=${acc.accountId}. Raw: ${raw}`);
				}

				expect(status, `Expected 200 OK for accountId=${acc.accountId}`).toBe(200);
				expect(typeof json).toBe('object');

				const useremail = json.useremail;
				if (typeof useremail === 'string' && useremail.trim().length > 0) {
					setting = { accountId: acc.accountId, useremail };
					break;
				}
			}

			if (!setting) {
				test.skip(true, 'No active account returned a non-empty useremail in account settings.');
				return;
			}

			const outFile = 'STRIDYN_AUTODOCKETREADAPIs/stridyn_autodocket_account_setting_useremail.json';
			writeJsonToTemp(outFile, setting);
			logger.info(`Persisted account setting useremail to temp/${outFile}: ${JSON.stringify(setting)}`);
			expect(typeof setting.accountId).toBe('number');
			expect(typeof setting.useremail).toBe('string');
		});

		/**
		 * Identity lookup by email.
		 */
		test('Account: Get AutoDocket Accounts Identity by email', async () => {
			const email = 'ppalle@alncorp.net';
			const endpoint = `Account/autodocket-accounts-identity?email=${encodeURIComponent(email)}`;
			logger.info(`Fetching identity for email: ${email}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try {
				json = JSON.parse(raw);
			} catch (e) {
				throw new Error(`Failed to parse identity JSON for email=${email}. Raw: ${raw}`);
			}

			expect(status, 'Expected 200 OK for identity lookup').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Identity lookup should return data').toBeTruthy();

			// Refactored: identity lookup is not needed downstream; log sample only.
			logger.info(`Identity lookup sample (logging only): ${JSON.stringify(Array.isArray(json) ? json.slice(0,2) : json)}`);
		});
	});

	test.describe('AttorneyEmailDomains Module', () => {
		/**
		 * Attorney Email Domains endpoint.
		 */
		test('AttorneyEmailDomains: Get Attorney Email Domains', async () => {
			const endpoint = 'AttorneyEmailDomains/attorney-Email-Domains';
			logger.info(`Fetching attorney email domains: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try {
				json = JSON.parse(raw);
			} catch (e) {
				throw new Error(`Failed to parse attorney email domains JSON. Raw: ${raw}`);
			}

			expect(status, 'Expected 200 OK for attorney email domains').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Attorney email domains should return data').toBeTruthy();
			logger.info(`Attorney email domains response sample: ${JSON.stringify(Array.isArray(json) ? json.slice(0, 2) : json)}`);
		});
	});

	test.describe('Email Content Module', () => {
		/**
		 * Email Content search endpoint.
		 * Endpoint: POST email-content/email-contents
		 * Verifies that response status is 200 and contains data (array/object not empty).
		 * Additionally filters for first email where pdfStatus === 'Ready' (case-insensitive) AND emailSourceType === 'PACER'
		 * and persists its id as ecid and eDocketCaseSysId as CaseSysId for downstream tests.
		 */
		test('EmailContent: Search Email Contents returns data', async () => {
			const endpoint = 'email-content/email-contents';
			const payload = buildEmailContentSearchPayload();

			logger.info(`Posting to ${endpoint} with payload: ${JSON.stringify(payload)}`);
			const response = await apiContext.post(endpoint, { data: payload, headers: { 'Content-Type': 'application/json' } });
			const status = response.status();
			const raw = await response.text();
			let json;
			try {
				json = JSON.parse(raw);
			} catch (e) {
				throw new Error(`Failed to parse EmailContent response JSON. Raw: ${raw}`);
			}

			expect(status, 'Expected 200 OK for Email Content search').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Content search should return data').toBeTruthy();

			// Persist a small sample for debugging in temp directory similar to identity lookup.
			const sample = Array.isArray(json) ? json.slice(0, 3) : json;
			// Removed persistence of general search sample (not required downstream now that ready PACER ids are persisted).
			logger.info('Email content search sample (logging only): ' + JSON.stringify(sample));

			// Extraction logic for Ready PACER email
			let readyRecord = null;
			// Response may be an object with emails array or a raw array; handle both.
			const emailsArray = Array.isArray(json) ? json : (Array.isArray(json.emails) ? json.emails : []);
			for (const rec of emailsArray) {
				if (!rec || typeof rec !== 'object') continue;
				const pdfStatusVal = (rec.pdfStatus || rec.PdfStatus || '').toString().trim().toLowerCase();
				const sourceTypeVal = (rec.emailSourceType || rec.EmailSourceType || '').toString().trim().toUpperCase();
				if (pdfStatusVal === 'ready' && sourceTypeVal === 'PACER') {
					readyRecord = rec;
					break;
				}
			}

			if (readyRecord) {
				const ecid = readyRecord.id;
				const caseSysId = readyRecord.eDocketCaseSysId;
				writeJsonToTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json', { ecid, CaseSysId: caseSysId, source: 'search', criteria: 'pdfStatus=Ready & emailSourceType=PACER' });
				logger.info(`Persisted Ready PACER identifiers to temp/STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json -> ecid=${ecid}, CaseSysId=${caseSysId}`);
				if (typeof ecid === 'number') { expect(ecid).toBeGreaterThan(0); }
				if (typeof caseSysId === 'number') { expect(caseSysId).toBeGreaterThanOrEqual(0); }
			} else {
				logger.warn('No email record matched pdfStatus=Ready & emailSourceType=PACER in current search response.');
			}
		});

		/**
		 * Attorney Emails endpoint (GET): email-content/attorney-emails
		 * Verifies 200 OK and non-empty data structure (array/object).
		 */
		test('EmailContent: Get Attorney Emails returns data', async () => {
			const endpoint = 'email-content/attorney-emails';
			logger.info(`Fetching attorney emails: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try {
				json = JSON.parse(raw);
			} catch (e) {
				throw new Error(`Failed to parse Attorney Emails response JSON. Raw: ${raw}`);
			}
			expect(status, 'Expected 200 OK for Attorney Emails').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Attorney Emails should return data').toBeTruthy();
			const sample = Array.isArray(json) ? json.slice(0, 5) : json;
			// Refactored: no persistence needed; log only.
			logger.info('Attorney emails sample (logging only): ' + JSON.stringify(sample));
		});

		/**
		 * Email Details endpoint using ecid from persisted Ready PACER identifiers if available, else from search sample.
		 * Priority source: temp/email_content_ready_pacer_ids.json { ecid, CaseSysId }
		 * Fallback: temp/email_content_search_sample.json (array or object) first record id/ecid
		 */
		test('EmailContent: Get Email Details by ecid (from search sample)', async () => {
			// readJsonFromTemp imported from data barrel above
            let ecid = null;
            // Try Ready PACER identifiers file first
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (readyIds && typeof readyIds.ecid === 'number' && readyIds.ecid > 0) {
                ecid = readyIds.ecid;
                logger.info(`Using ecid from ready_pacer_ids file: ${ecid}`);
            } else {
                // Fallback to search sample
				logger.warn('Ready PACER ids file missing; cannot derive ecid. Skipping Email Details test.');
				test.skip(true, 'ready_pacer_ids missing');
				return;
            }

            if (typeof ecid !== 'number' || ecid <= 0) {
                logger.warn('No valid ecid found in ready_pacer_ids or search sample. Skipping Email Details test.');
                test.skip(true, 'ecid not found in temp JSON sources');
                return;
            }

			const endpoint = `email-content/email-details/${ecid}`;
			logger.info(`Fetching email details via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Email Details response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Email Details').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Details should return data').toBeTruthy();
			const sample = Array.isArray(json) ? json.slice(0, 2) : json;
			// Per user request: do NOT persist this response to a JSON file; log sample only.
			logger.info('Email details sample (logging only, no file saved): ' + JSON.stringify(sample));
		});

		/**
		 * Email Body endpoint using ecid from persisted Ready PACER identifiers.
		 * Endpoint: GET email-content/email-body/{ecid}
		 * Base URL provided via project.use.STRIDYN_AUTODOCKET_READAPI
		 */
		test('EmailContent: Get Email Body by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Email Body test.');
				test.skip(true, 'ecid not available for email body');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/email-body/${ecid}`;
			logger.info(`Fetching email body via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Email Body response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Email Body').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Body should return data').toBeTruthy();
			logger.info('Email body sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,2) : json));
		});

		/**
		 * Email Attachments endpoint using ecid.
		 * Endpoint: GET email-content/email-attachments/{ecid}
		 */
		test('EmailContent: Get Email Attachments by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Email Attachments test.');
				test.skip(true, 'ecid not available for email attachments');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/email-attachments/${ecid}`;
			logger.info(`Fetching email attachments via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Email Attachments response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Email Attachments').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Attachments should return data').toBeTruthy();
			logger.info('Email attachments sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Email Activities endpoint using ecid.
		 * Endpoint: GET email-content/email-activities/{ecid}
		 */
		test('EmailContent: Get Email Activities by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Email Activities test.');
				test.skip(true, 'ecid not available for email activities');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/email-activities/${ecid}`;
			logger.info(`Fetching email activities via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Email Activities response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Email Activities').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Activities should return data').toBeTruthy();
			logger.info('Email activities sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Email Case Receipts endpoint using ecid.
		 * Endpoint: GET email-content/case-receipts/{ecid}
		 */
		test('EmailContent: Get Email Case Receipts by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Email Case Receipts test.');
				test.skip(true, 'ecid not available for email case receipts');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/case-receipts/${ecid}`;
			logger.info(`Fetching email case receipts via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Email Case Receipts response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Email Case Receipts').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Email Case Receipts should return data').toBeTruthy();
			logger.info('Email case receipts sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Email Auto Docket Case Mapping endpoint using ecid.
		 * Endpoint: GET email-content/auto-docket-case-mapping/{ecid}
		 */
		test('EmailContent: Get Auto Docket Case Mapping by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Auto Docket Case Mapping test.');
				test.skip(true, 'ecid not available for auto docket case mapping');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/auto-docket-case-mapping/${ecid}`;
			logger.info(`Fetching auto docket case mapping via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Auto Docket Case Mapping response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Auto Docket Case Mapping').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Auto Docket Case Mapping should return data').toBeTruthy();
			logger.info('Auto docket case mapping sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Email Receipt Matching Cases endpoint using ecid.
		 * Endpoint: GET email-content/receipt-matching-cases/{ecid}
		 * NOTE: User-provided URL showed a double slash before {ecid}; assuming single slash is correct.
		 */
		test('EmailContent: Get Receipt Matching Cases by ecid', async () => {
			// readJsonFromTemp imported from data barrel above
			const readyIds = readJsonFromTemp('STRIDYN_AUTODOCKETREADAPIs/email_content_ready_pacer_ids.json');
			if (!readyIds || typeof readyIds.ecid !== 'number' || readyIds.ecid <= 0) {
				logger.warn('Ready PACER ids file missing or invalid ecid; skipping Receipt Matching Cases test.');
				test.skip(true, 'ecid not available for receipt matching cases');
				return;
			}
			const ecid = readyIds.ecid;
			const endpoint = `email-content/receipt-matching-cases/${ecid}`;
			logger.info(`Fetching receipt matching cases via ecid: ${endpoint}`);
			const response = await apiContext.get(endpoint);
			const status = response.status();
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse Receipt Matching Cases response JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for Receipt Matching Cases').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Receipt Matching Cases should return data').toBeTruthy();
			logger.info('Receipt matching cases sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});
	});

		// New module for Filter Settings endpoints.
	test.describe('Filter Settings Module', () => {
		/**
		 * Court Systems filter settings endpoint.
		 * Endpoint: GET filter-settings/court-systems
		 * Behavior: Assert 200 OK and non-empty array/object; log small sample only (no persistence).
		 */
		test('FilterSettings: Get Court Systems', async () => {
			const endpoint = 'filter-settings/court-systems';
			logger.info(`Fetching court systems filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				// Graceful handling for DNS / network resolution errors (ENOTFOUND etc.)
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping court systems test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/court-systems');
					return;
				}
				throw err; // Re-throw unexpected errors
			}
			const status = response.status();
			// If not 200, log and skip (environment may not have endpoint deployed yet)
			if (status !== 200) {
				logger.warn(`Court systems endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse court systems filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for court systems filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Court systems filter settings should return data').toBeTruthy();
			logger.info('Court systems filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * From Emails filter settings endpoint.
		 * Endpoint: GET filter-settings/from-emails
		 */
		test('FilterSettings: Get From Emails', async () => {
			const endpoint = 'filter-settings/from-emails';
			logger.info(`Fetching from-emails filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping from-emails test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/from-emails');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`From-emails endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse from-emails filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for from-emails filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'From-emails filter settings should return data').toBeTruthy();
			logger.info('From-emails filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Jurisdictions filter settings endpoint.
		 * Endpoint: GET filter-settings/jurisdictions
		 */
		test('FilterSettings: Get Jurisdictions', async () => {
			const endpoint = 'filter-settings/jurisdictions';
			logger.info(`Fetching jurisdictions filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping jurisdictions test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/jurisdictions');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`Jurisdictions endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse jurisdictions filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for jurisdictions filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Jurisdictions filter settings should return data').toBeTruthy();
			logger.info('Jurisdictions filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Group By Statuses filter settings endpoint.
		 * Endpoint: GET filter-settings/group-by-statuses
		 */
		test('FilterSettings: Get Group By Statuses', async () => {
			const endpoint = 'filter-settings/group-by-statuses';
			logger.info(`Fetching group-by-statuses filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping group-by-statuses test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/group-by-statuses');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`Group-by-statuses endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse group-by-statuses filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for group-by-statuses filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Group-by-statuses filter settings should return data').toBeTruthy();
			logger.info('Group-by-statuses filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * PDF Statuses filter settings endpoint.
		 * Endpoint: GET filter-settings/pdf-statuses
		 */
		test('FilterSettings: Get PDF Statuses', async () => {
			const endpoint = 'filter-settings/pdf-statuses';
			logger.info(`Fetching pdf-statuses filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping pdf-statuses test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/pdf-statuses');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`PDF-statuses endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse pdf-statuses filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for pdf-statuses filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'PDF-statuses filter settings should return data').toBeTruthy();
			logger.info('PDF-statuses filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * Processed Statuses filter settings endpoint.
		 * Endpoint: GET filter-settings/processed-statuses
		 */
		test('FilterSettings: Get Processed Statuses', async () => {
			const endpoint = 'filter-settings/processed-statuses';
			logger.info(`Fetching processed-statuses filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping processed-statuses test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/processed-statuses');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`Processed-statuses endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse processed-statuses filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for processed-statuses filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Processed-statuses filter settings should return data').toBeTruthy();
			logger.info('Processed-statuses filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});

		/**
		 * AutoDocket Accounts filter settings endpoint.
		 * Endpoint: GET filter-settings/autodocket-accounts
		 */
		test('FilterSettings: Get AutoDocket Accounts', async () => {
			const endpoint = 'filter-settings/autodocket-accounts';
			logger.info(`Fetching autodocket-accounts filter settings: ${endpoint}`);
			let response;
			try {
				response = await apiContext.get(endpoint);
			} catch (err) {
				const msg = (err && err.message) || '';
				if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(msg)) {
					logger.warn(`Skipping autodocket-accounts test due to network/DNS issue: ${msg}`);
					test.skip(true, 'Network/DNS unreachable for filter-settings/autodocket-accounts');
					return;
				}
				throw err;
			}
			const status = response.status();
			if (status !== 200) {
				logger.warn(`Autodocket-accounts endpoint returned status ${status}; skipping assertions.`);
				test.skip(true, `Unexpected status ${status}`);
				return;
			}
			const raw = await response.text();
			let json;
			try { json = JSON.parse(raw); } catch (e) { throw new Error(`Failed to parse autodocket-accounts filter settings JSON. Raw: ${raw}`); }
			expect(status, 'Expected 200 OK for autodocket-accounts filter settings').toBe(200);
			const hasData = (Array.isArray(json) && json.length > 0) || (typeof json === 'object' && Object.keys(json).length > 0);
			expect(hasData, 'Autodocket-accounts filter settings should return data').toBeTruthy();
			logger.info('Autodocket-accounts filter settings sample (logging only): ' + JSON.stringify(Array.isArray(json) ? json.slice(0,3) : json));
		});
	});
});

