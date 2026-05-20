// Utility helpers for working with Stridyn AutoDocket active (non-deleted) accounts.
// Reads from temp/stridyn_autodocket_active_accounts_minimal.json
// File structure: [ { accountId: number, companyId: number }, ... ]

const fs = require('fs');
const path = require('path');
const logger = require('./logging/logger');

// NOTE: Path updated to reflect refactored persistence location inside STRIDYN_AUTODOCKETREADAPIs subfolder.
// tests/STRIDYN_AUTODOCKETREADAPIs.spec.js writes to: temp/STRIDYN_AUTODOCKETREADAPIs/stridyn_autodocket_active_accounts_minimal.json
const ACTIVE_FILE = path.resolve(__dirname, '../temp/STRIDYN_AUTODOCKETREADAPIs/stridyn_autodocket_active_accounts_minimal.json');

/**
 * Load all active (non-deleted) accounts from the minimal file.
 * Returns empty array if file is missing or invalid.
 * @returns {Array<{accountId:number, companyId:number}>}
 */
function loadActiveAccounts() {
  try {
    if (!fs.existsSync(ACTIVE_FILE)) {
      logger.warn(`Active accounts file not found: ${ACTIVE_FILE}`);
      return [];
    }
    const data = JSON.parse(fs.readFileSync(ACTIVE_FILE, 'utf-8'));
    if (!Array.isArray(data)) {
      logger.warn('Active accounts file content is not an array.');
      return [];
    }
    return data.filter(a => typeof a.accountId === 'number' && typeof a.companyId === 'number');
  } catch (e) {
    logger.error(`Failed to read active accounts file: ${e.message}`);
    return [];
  }
}

/**
 * Get the first active account (deterministic selection for reproducibility).
 * @returns {{accountId:number, companyId:number}|null}
 */
function getFirstActiveAccount() {
  const accounts = loadActiveAccounts();
  return accounts.length > 0 ? accounts[0] : null;
}

/**
 * Get a random active account (useful for broader coverage across runs).
 * @returns {{accountId:number, companyId:number}|null}
 */
function getRandomActiveAccount() {
  const accounts = loadActiveAccounts();
  if (accounts.length === 0) return null;
  const idx = Math.floor(Math.random() * accounts.length);
  return accounts[idx];
}

/**
 * Assert that at least one active account exists; throw helpful error if not.
 */
function ensureActiveAccountExists() {
  const first = getFirstActiveAccount();
  if (!first) {
    throw new Error('No active AutoDocket accounts available. Ensure STRIDYN Autodocket accounts test has been run and produced the minimal file.');
  }
  return first;
}

module.exports = {
  loadActiveAccounts,
  getFirstActiveAccount,
  getRandomActiveAccount,
  ensureActiveAccountExists,
};
