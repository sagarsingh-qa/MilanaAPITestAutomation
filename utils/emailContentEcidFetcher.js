// Utility to fetch a suitable ECID for Email Content endpoints (details, body, attachments)
// Applies session context (Company_Id) then runs a primary query and optional fallback.
// Environment variable overrides:
//   COMPANY_ID -> session context company id (default 1)
//   ECID_PRIMARY_TOP -> number for TOP in primary query (default 10)
//   ECID_FALLBACK_TOP -> number for TOP in fallback query (default 25)
// Returns { ecid, source, rows } where source is 'primary' or 'fallback'.

const logger = require('./logger');
const { getAutoDocketConnection, closeAutoDocketConnection } = require('./DBConnection');

async function fetchEmailContentEcid() {
  const companyId = process.env.COMPANY_ID || '1';
  const primaryTop = parseInt(process.env.ECID_PRIMARY_TOP || '10', 10);
  const fallbackTop = parseInt(process.env.ECID_FALLBACK_TOP || '25', 10);

  const sessionContextQuery = "EXEC sp_set_session_context @key=N'Company_Id', @value='" + companyId + "'";

  // Primary query mirrors existing logic but allows dynamic TOP
  const primaryQuery = `SELECT TOP ${primaryTop} ecid FROM dbo.nef_pdf WHERE ecid IN (SELECT TOP ${primaryTop} ecid FROM dbo.emailcontent WHERE processed = 1 and HasParsed = 0 ORDER BY mod_date DESC)`;

  // Fallback broadens TOP and relaxes HasParsed condition (expects some processed items even if HasParsed filter yields no rows)
  const fallbackQuery = `SELECT TOP ${fallbackTop} ecid FROM dbo.emailcontent WHERE processed = 1 ORDER BY mod_date DESC`;

  let pool;
  let ecid = null;
  let source = null;
  let rows = 0;

  try {
    pool = await getAutoDocketConnection();
    logger.info(`Setting session context Company_Id=${companyId} via: ${sessionContextQuery}`);
    await pool.request().query(sessionContextQuery);
    logger.info('Session context set successfully. Executing primary ECID query.');
    logger.info(`Primary ECID query: ${primaryQuery}`);
    const primaryResult = await pool.request().query(primaryQuery);
    rows = primaryResult.recordset?.length || 0;
    logger.info(`Primary ECID query row count: ${rows}`);
    if (rows > 0) {
      ecid = primaryResult.recordset[0].ecid;
      source = 'primary';
      logger.info(`Selected ECID from primary query: ${ecid}`);
    } else {
      logger.warn('Primary ECID query returned 0 rows. Executing fallback ECID query.');
      logger.info(`Fallback ECID query: ${fallbackQuery}`);
      const fallbackResult = await pool.request().query(fallbackQuery);
      const fbRows = fallbackResult.recordset?.length || 0;
      logger.info(`Fallback ECID query row count: ${fbRows}`);
      if (fbRows > 0) {
        ecid = fallbackResult.recordset[0].ecid;
        source = 'fallback';
        rows = fbRows; // reflect fallback rows
        logger.info(`Selected ECID from fallback query: ${ecid}`);
      } else {
        logger.error('Fallback ECID query also returned 0 rows. No ECID available.');
      }
    }
  } catch (err) {
    logger.error(`Error during ECID selection: ${err.message}`);
  } finally {
    await closeAutoDocketConnection();
  }

  return { ecid, source, rows };
}

module.exports = { fetchEmailContentEcid };
