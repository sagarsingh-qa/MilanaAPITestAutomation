const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config(); // for EMAIL_USER & EMAIL_PASS

class EmailReporter {
  constructor() {
    // Key: filename, Value: Array of {testId, status}
    this.fileTestCases = new Map();
  }

  onTestEnd(test, result) {
    const filename = test.location.file;
    const testId = `${test.parent.title} > ${test.title}`;
    if (!this.fileTestCases.has(filename)) {
      this.fileTestCases.set(filename, []);
    }
    // Check if test already exists in array
    const arr = this.fileTestCases.get(filename);
    const idx = arr.findIndex(tc => tc.testId === testId);
    if (idx !== -1) {
      arr[idx].status = result.status;
    } else {
      arr.push({ testId, status: result.status });
    }
    this.fileTestCases.set(filename, arr);
  }

  async onEnd() {
    // Build HTML table for email body
    let tableRows = '';
    for (const [filename, arr] of this.fileTestCases.entries()) {
      const total = arr.length;
      const passed = arr.filter(tc => tc.status === 'passed').length;
      const failed = arr.filter(tc => tc.status === 'failed').length;
      // Remove .spec.js extension and display only the base name
      let apiType = path.basename(filename).replace(/\.spec\.js$/, '');
      let failedDisplay = failed > 0 ? `<b style='color:red;'>${failed}</b>` : `${failed}`;
      tableRows += `<tr><td>${apiType}</td><td>${total}</td><td>${passed}</td><td>${failedDisplay}</td></tr>`;
    }
    const htmlTable = `
      <h2>Playwright Test Summary</h2>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse; font-family:Arial, sans-serif; font-size:13px;">
        <thead style="background:#f2f2f2;">
          <tr>
            <th>API Type</th>
            <th>Total Tests</th>
            <th>Passed</th>
            <th>Failed</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;
    console.log('\n📊 Per-File Test Summary');
    console.log('----------------------------');
    console.log(htmlTable);
    console.log('----------------------------\n');

    const reportPath = path.resolve('playwright-report/index.html');

    // Prepare data arrays for chart
    const labels = [];
    const passedData = [];
    const failedData = [];
    for (const [filename, arr] of this.fileTestCases.entries()) {
      labels.push(path.basename(filename).replace(/\.spec\.js$/, ''));
      passedData.push(arr.filter(tc => tc.status === 'passed').length);
      failedData.push(arr.filter(tc => tc.status === 'failed').length);
    }

    const chartHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" />
<title>Milana API Automation - Graph Summary</title>
<style>body{font-family:Arial, sans-serif; margin:20px;} h2{margin-top:0;} .meta{color:#555;font-size:12px;margin-bottom:10px;} table{border-collapse:collapse;margin-top:20px;} th,td{border:1px solid #ccc;padding:6px 10px;font-size:12px;} th{background:#f7f7f7;} .fail{color:#c00;font-weight:bold;} .pass{color:#090;font-weight:bold;}</style>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script></head><body>
<h2>Milana API Automation - Test Summary (Graph)</h2>
<div class="meta">Generated: ${new Date().toISOString()}</div>
<canvas id="summaryChart" height="120"></canvas>
<script>
const ctx = document.getElementById('summaryChart');
new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ${JSON.stringify(labels)},
    datasets: [
      { label: 'Passed', data: ${JSON.stringify(passedData)}, backgroundColor: 'rgba(54,162,235,0.7)', borderColor: 'rgb(54,162,235)', borderWidth: 1 },
      { label: 'Failed', data: ${JSON.stringify(failedData)}, backgroundColor: 'rgba(255,99,132,0.7)', borderColor: 'rgb(255,99,132)', borderWidth: 1 }
    ]
  },
  options: { responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true, precision:0 } } }
});
</script>
${htmlTable}
</body></html>`;

    try {
      const reportDir = path.resolve('playwright-report');
      if (!fs.existsSync(reportDir)) {
        fs.mkdirSync(reportDir, { recursive: true });
        console.log(`📂 Created report directory: ${reportDir}`);
      }
      const graphPath = path.join(reportDir, 'summary-graph.html');
      fs.writeFileSync(graphPath, chartHtml, 'utf-8');
      console.log(`📝 Wrote graphical summary to ${graphPath}`);
    } catch (e) {
      console.error('❌ Failed writing summary-graph.html:', e.message);
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    try {
      await transporter.sendMail({
        from: `"Playwright Reporter" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO || 'sagar.aderant@gmail.com',
        subject: 'Milana API Test Automation Results',
  html: `${htmlTable}<p style="margin-top:15px;font-size:12px;color:#555;">Graphical summary is attached as <b>summary-graph.html</b>.</p>`,
        headers: { 'X-Priority': '1 (Highest)', 'Importance': 'High' },
        attachments: [
          {
            filename: 'playwright-report.html',
            path: reportPath
          },
          {
            filename: 'summary-graph.html',
            path: path.resolve('playwright-report/summary-graph.html')
          }
        ]
      });
      console.log('✅ Email sent successfully with report.');
    } catch (err) {
      console.error('❌ Failed to send email:', err.message);
      console.error('   EMAIL_USER present:', !!process.env.EMAIL_USER, '| EMAIL_TO:', process.env.EMAIL_TO);
      console.error('   Hint: If using Gmail with 2FA, create an App Password and place it in EMAIL_PASS.');
    }
  }
}

module.exports = EmailReporter;
