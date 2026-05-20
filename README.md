# Milana API Automation & Performance Framework

## Overview

This project provides a robust framework for:
- **API automation and validation** using Playwright (browser-based login for real-world token capture)
- **Performance/load testing** using k6, with flexible ramp-up and steady-state load profiles
- **Separation of concerns** for different API endpoints (Milana Data Export vs. AutoDocket)
- **Environment-driven configuration** (QA, Stage, Prod)

---

## Project Structure

```
MilanaAPIAutomation/
├── playwright.config.js
├── global-setup.js
├── package.json
├── auth.json
├── K6-Performance/
│   ├── auth.js
│   └── milana-dataexport.js
├── utils/
│   └── auth/
│       └── APIContextManager.js
├── tests/
│   └── ... (Playwright test specs, if any)
├── README.md
└── MilanaAPIAutomation-README.pdf
```

---

## Key Components

### 1. Playwright
- Used for browser-based login to capture real tokens (authorization, x-auth) from sessionStorage.
- `global-setup.js` runs before tests or performance runs to generate `auth.json`.

### 2. k6
- Used for performance/load testing.
- Reads tokens from `auth.json` and injects them into requests.
- Supports ramp-up, steady-state, and ramp-down load profiles.

### 3. Environment Configuration
- Controlled via the `ENV` environment variable (`qa`, `stage`, `prod`).
- All URLs, credentials, and API endpoints are environment-specific and managed in `playwright.config.js`.

### 4. Header Management
- Milana Data Export endpoints use only `ClientId`, `ClientSecret`, and `Content-Type`.
- AutoDocket endpoints use only `Authorization` and `X-Auth` headers.

---

## Setup

### Prerequisites

- Node.js (v16+ recommended)
- npm (v8+ recommended)
- k6 (install from https://k6.io/docs/getting-started/installation/)

### Install Dependencies

```powershell
npm install
```

---

## Usage

### 1. Generate Tokens (Browser-based Login)

Set the environment and run Playwright’s global setup:

```powershell
$env:ENV="qa"
npx playwright test --config=playwright.config.js
```

This will launch Chromium, perform login, and save tokens to `auth.json`.

### 2. Run k6 Performance Test (with Ramp-up)

```powershell
k6 run --http-debug="full" .\K6-Performance\milana-dataexport.js -o cloud
```

- The script will:
  - Ramp up to 2 VUs over 10s
  - Hold at 2 VUs for 30s
  - Ramp down to 0 VUs over 5s

#### Example k6 Options in `milana-dataexport.js`:

```js
export const options = {
  stages: [
    { duration: '10s', target: 2 }, // ramp-up
    { duration: '30s', target: 2 }, // steady
    { duration: '5s', target: 0 },  // ramp-down
  ],
};
```

### 3. One-liner for Full Workflow

```powershell
$env:ENV="qa"
npx playwright test --config=playwright.config.js ; k6 run .\K6-Performance\milana-dataexport.js -o cloud
```

---

## Customization

- **Change environment:** Set `$env:ENV="stage"` or `"prod"` as needed.
- **Adjust load:** Edit the `stages` array in `milana-dataexport.js` for different ramp/hold profiles.
- **Add endpoints:** Extend `milana-dataexport.js` or add new scripts in `K6-Performance/`.

---

## Security

- Do not commit real credentials or tokens to version control.
- Use environment variables or secrets management for sensitive data in production.

---

## Support

- For issues or enhancements, contact the automation team or open an issue in your repository.

---

Let me know if you want this saved as `README.md` in your project root, or if you want any section expanded (e.g., code samples, troubleshooting, or npm scripts)!