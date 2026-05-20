/**
 * STRIDYN AutoDocket Read API payload builders.
 * Contains builder(s) for endpoints under milana-autodocket-readapi.
 */

/**
 * Builds payload for Email Content search endpoint.
 * Endpoint: POST email-content/email-contents
 * @param {Object} overrides - Optional overrides for default fields.
 * @returns {Object} payload
 */
function buildEmailContentSearchPayload(overrides = {}) {
  const base = {
    criteria: '',
    pageNumber: 1,
    pageSize: '50',
    emailsSortColumn: '[email.date_received]',
    sortOrder: 1,
    emailFilter: 2,
    pdfFilter: '',
    fromEmail: '',
    emailSourceTypeId: 0,
    juridictionId: 0,
    accountIds: [10],
    attorneyEmails: '',
    processedBy: ''
  };
  return { ...base, ...overrides };
}

module.exports = { buildEmailContentSearchPayload };
