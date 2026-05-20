// utils/logging/logger.js
const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, `log-${new Date().toISOString().slice(0, 10)}.log`);

function ts() { return new Date().toISOString(); }
function write(level, msg) {
  fs.appendFileSync(logFile, `[${ts()}] [${level}] ${msg}\n`, 'utf8');
}

const logger = {
  info: (m) => { console.log(`ℹ️  [INFO]: ${m}`); write('INFO', m); },
  error: (m, e) => { console.error(`❌ [ERROR]: ${m}`); if (e) console.error(e.stack||e); write('ERROR', `${m} ${e? (e.stack||e):''}`); },
  warn: (m) => { console.warn(`⚠️  [WARN]: ${m}`); write('WARN', m); },
  debug: (m) => { console.debug(`🐞 [DEBUG]: ${m}`); write('DEBUG', m); }
};

module.exports = logger;