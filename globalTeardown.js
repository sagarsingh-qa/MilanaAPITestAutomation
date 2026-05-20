const fs         = require('fs');
const path       = require('path');          // ← make sure path is required first
const nodemailer = require('nodemailer');
const archiver = require('archiver');

module.exports = async () => {
  // compute the paths **inside** the teardown, then log them
  const jsonPath   = path.resolve('test-result.json');           // root-level json
  const reportPath = path.resolve('playwright-report/index.html');

  console.log('Running globalTeardown…');
  console.log('Looking for JSON report at:', jsonPath);

  // guard: does the JSON file exist?
  if (!fs.existsSync(jsonPath)) {
    console.error('❌  test-result.json not found. Is the JSON reporter configured?');
    return;
  }

  /* ---------- Parse results ---------- */
  const raw = fs.readFileSync(jsonPath, 'utf-8');
  const report = JSON.parse(raw);

  let total = 0, passed = 0, failed = 0;
  function collectResults(suites) {
  for (const suite of suites) {
    if (suite.suites) {
      collectResults(suite.suites); // recurse into nested suites
    }
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        for (const result of test.results || []) {
          total++;
          if (result.status === 'passed') passed++;
          else if (result.status === 'failed') failed++;
        }
      }
    }
  }
}

collectResults(report.suites);

  const summary = `
    ✅ Total Cases Executed: ${total}
    🟢 Passed:               ${passed}
    🔴 Failed:               ${failed}
  `;

  /* ---------- Send e-mail ---------- */
 /* const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: 'milanatestautomation@gmail.com', pass: 'bdzddivevxmchyor' }
  });*/


// Zip the Playwright HTML report folder
/*const zipPath = path.resolve('playwright-report.zip');
const output = fs.createWriteStream(zipPath);
const archive = archiver('zip');*/

/*archive.pipe(output);
archive.directory('playwright-report/', false);
await archive.finalize();*/

  /*await transporter.sendMail({
    from: '"Playwright Reporter" <milanatestautomation@gmail.com>',
    to:   'chaitu.090418@gmail.com',
    subject: '📊 Playwright Test Report Summary',
    text:   summary,
    html:  `<pre>${summary}</pre>`,
    attachments: [
    { filename: 'playwright-report.zip', path: zipPath }
  ]
  });

  console.log('✅  Email sent successfully with report and stats.');*/
};
