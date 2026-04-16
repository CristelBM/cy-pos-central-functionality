# Cypress QA Automation Standard Procedure

## 1. Purpose

This document combines the team standard for Cypress automation into one procedure, from project setup up to coding, reporting, and data-driven testing.

The standard ensures that Cypress tests are:

- Readable
- Stable
- Maintainable
- Uniform across the QA team

## 2. Scope

This procedure applies to all Cypress automation written in JavaScript for this repository and future QA automation projects that follow the same structure.

## 3. Prerequisites

### Required knowledge

- Basic command line or terminal usage
- Basic JavaScript knowledge
- Basic Git and GitHub workflow

### Required software

- Node.js `v22 LTS`
- npm
- Visual Studio Code
- GitHub account
- Access to the target web application

### Recommended VS Code extensions

- Add Only
- ES6 Mocha Snippets
- Fold Plus
- vscode-icons
- Excel Viewer

### Verify Node installation

```bash
node -v
npm -v
```

Expected result:

- `node` shows `v22.x.x`
- `npm` shows a valid installed version

## 4. Project Setup Procedure

### 4.1 Create the project

```bash
mkdir cy-project-name
cd cy-project-name
npm init -y
npm install cypress --save-dev
npx cypress open
```

Example repository name:

- `cy-hr-functionality`
- `cy-ess-functionality`
- `cy-pos-functionality`

### 4.2 Install required and optional libraries

**Minimum for this template repository** (matches current `package.json`):

```bash
npm install --save-dev cypress dotenv
npm install xlsx
```

**Optional — add when you need them:**

```bash
npm install --save-dev cypress-mochawesome-reporter
npm install --save-dev mochawesome-merge marge
npm install --save-dev cypress-real-events
npm install --save-dev cypress-file-upload
npm install --save-dev cypress-xpath
npm install --save-dev @faker-js/faker
```

- `cypress-mochawesome-reporter` plus `mochawesome-merge` and `marge` are only required if you use the HTML report scripts (`report:merge`, `report:html`) in section 14.
- Other packages are common helpers; install only what the project uses.

### 4.3 Create `.gitignore`

```gitignore
node_modules
cypress/videos
cypress/screenshots
reports
.env
```

### 4.4 Configure package scripts

Use these scripts in `package.json`:

```json
"scripts": {
  "test": "echo \"Error: no test specified\" && exit 1",
  "cy:open": "cypress open",
  "cy:run": "cypress run",
  "cy:smoke": "cypress run --spec \"cypress/e2e/0-smoke/**/*\"",
  "cy:modules": "cypress run --spec \"cypress/e2e/1-modules/**/*\"",
  "cy:regression": "cypress run --spec \"cypress/e2e/2-regression/**/*\"",
  "test:ci:smoke": "npm run cy:smoke",
  "test:ci:modules": "npm run cy:modules",
  "test:ci:regression": "npm run cy:regression",
  "report:merge": "mochawesome-merge reports/mocha/*.json > reports/mochawesome.json",
  "report:html": "marge reports/mochawesome.json -f report -o reports/html",
  "test:ci": "npm run test:ci:smoke",
  "xlsx:one": "node scripts/xlsx-to-json.js",
  "xlsx:tabs": "node scripts/xlsx-tabs-to-json-files.js",
  "xlsx:all": "node scripts/xlsx-to-json-all.js"
}
```

### 4.5 Configure Cypress

Create `cypress.config.js`. This template uses **optional** Mochawesome reporting: if `cypress-mochawesome-reporter` is not installed, Cypress falls back to the built-in `spec` reporter (see `cypress.config.js` in the repository).

```js
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { defineConfig } = require("cypress");

const hasMochawesomeReporter = fs.existsSync(
  path.join(__dirname, "node_modules", "cypress-mochawesome-reporter"),
);

module.exports = defineConfig({
  env: {
    HR_COMPANY: process.env.HR_COMPANY,
    HR_USER: process.env.HR_USER,
    HR_PASS: process.env.HR_PASS,
  },
  reporter: hasMochawesomeReporter ? "cypress-mochawesome-reporter" : "spec",
  reporterOptions: hasMochawesomeReporter
    ? {
        reportDir: "reports/mocha",
        overwrite: false,
        html: false,
        json: true,
      }
    : undefined,

  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "https://hr.lstvqatest.online",
    specPattern: "cypress/e2e/**/*.cy.js",

    setupNodeEvents(on, config) {
      if (hasMochawesomeReporter) {
        require("cypress-mochawesome-reporter/plugin")(on);
      }
      return config;
    },
  },
});
```

New projects may add `projectId`, `experimentalPromptCommand`, or other options as needed; keep one source of truth in the repo’s actual `cypress.config.js`.

### 4.6 Environment variables

Store sensitive values in `.env` and never hardcode them in test files.

Example:

```env
CYPRESS_BASE_URL=https://your-test-site.example.com
HR_COMPANY=sample-company
HR_USER=sample-user
HR_PASS=sample-password
```

Required variables for authenticated HR automation:

- `CYPRESS_BASE_URL`
- `HR_COMPANY`
- `HR_USER`
- `HR_PASS`

### 4.7 Connect VS Code to GitHub account

Before pushing code, connect Visual Studio Code to your GitHub account.

Steps:

1. Open VS Code.
2. Click the `Accounts` icon at the lower-left or upper-right area of VS Code.
3. Select `Sign in with GitHub`.
4. A browser window will open and ask for GitHub authorization.
5. Log in to your GitHub account and approve VS Code access.
6. Return to VS Code and confirm that your GitHub account is connected.

Recommended checks:

- Open the Source Control panel and confirm Git features are available.
- Confirm your repository can be cloned, committed, and pushed from VS Code.
- If prompted, install the GitHub Pull Requests and Issues extension.

Optional first-time Git setup:

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

### 4.8 Clone repository from GitHub using VS Code

After connecting VS Code to GitHub, clone the automation repository to your local machine.

Steps:

1. Open VS Code.
2. Press `Ctrl+Shift+P` to open the Command Palette.
3. Type `Git: Clone` and select it.
4. Paste the GitHub repository URL.
5. Choose the local folder where the repository will be saved.
6. Wait for the clone process to finish.
7. Click `Open` when VS Code asks to open the cloned repository.

Alternative method:

1. Open the Source Control panel in VS Code.
2. Select `Clone Repository`.
3. Choose the GitHub repository from the list or paste the repository URL.
4. Select the local destination folder.
5. Open the repository after cloning.

Recommended checks after cloning:

- confirm `package.json` is visible in the project root
- open the integrated terminal in VS Code
- run `npm install` if dependencies are not yet installed
- verify the project opens without missing file errors

## 5. Mandatory Repository Structure

Use this standard structure (this repository follows it; add optional folders when they are needed):

```text
cypress/
├── e2e/
│   ├── 0-smoke/
│   ├── 1-modules/            # module / feature-area specs (e.g. 1-modules/master-file/) — single modules suite
│   ├── 2-regression/         # optional — create when you add regression-only specs
│   └── api/                  # optional — API checks if the project uses them
├── fixtures/
│   ├── excel/                # source workbooks for conversion scripts
│   ├── generated/            # JSON output from scripts (often imported in specs)
│   └── master-file/          # hand-maintained or extended JSON used by some suites
└── support/
    ├── commands/
    ├── pages/
    └── utils/
scripts/
```

`npm run cy:modules` runs `cypress/e2e/1-modules/**/*`. `npm run cy:regression` runs `cypress/e2e/2-regression/**/*` — create `2-regression/` (and add specs) before relying on that script in CI; add specs under `1-modules/` for the modules suite.

### Rules

- Test specs only go in `cypress/e2e/**`
- Page Objects only go in `cypress/support/pages/`
- Custom commands only go in `cypress/support/commands/`
- Utilities only go in `cypress/support/utils/`
- Fixtures only go in `cypress/fixtures/`
- Do not place random helper functions inside spec files unless they are small and truly spec-specific

## 6. Naming Standards

### Repository naming

Format:

```text
cy-[system]-[feature]
```

Examples:

- `cy-ess-functionality`
- `cy-hr-functionality`

### Folder naming

Rules:

- lowercase only
- no spaces
- kebab-case

Examples:

- `timeclock-checkin`
- `leave-approval`

### Spec file naming

Format:

```text
feature-action.cy.js
```

Examples:

- `login.cy.js`
- `leave-request.cy.js`

### Module prefix naming

Use these prefixes when naming spec files for specific business areas:

- Master file tests: `mf-[module].cy.js`
- Transaction tests: `trans-[action]-[module].cy.js`

Examples:

- `mf-position-type.cy.js`
- `mf-department.cy.js`
- `trans-add-leave-balance.cy.js`
- `trans-file-leave-request.cy.js`

### Describe block standard

- 1 spec file = 1 module or feature

Example:

```js
describe("Leave Module", () => {});
```

### Test title standard

Every test title must include a test case ID.

**Manual / static tests** — use a readable ID and scenario:

```text
[MODULE-###] scenario
```

Example:

```js
it("[AUTH-001] user can login with valid credentials", () => {});
```

**Data-driven tests** — the ID often comes from fixture fields `testCaseId` and `description`:

```js
it(`[${testCaseId}] ${description}`, () => {
  // ...
});
```

Both styles are acceptable as long as the test case ID is visible in the runner output.

## 7. Coding Standards

### 7.1 Selector standard

Preferred selector priority:

1. `data-*` attributes
2. `name`
3. `id`

Examples:

```js
cy.get('[data-cy="login-btn"]').click();
cy.get('[name="login-btn"]').click();
cy.get("#login-btn").click();
```

Not allowed except as a temporary fallback:

- `nth-child` selectors
- long CSS chains
- random UI library class names

Bad example:

```js
cy.get("div > div:nth-child(2) button.btn-primary").click();
```

If the application has no stable selector:

1. Coordinate with the developer to add a reliable attribute or ID.
2. If that is not yet possible, keep the selector inside the Page Object only.

### 7.2 AAA pattern

Every test must follow:

- Arrange
- Act
- Assert

Example:

```js
it("[AUTH-001] user can login", () => {
  // Arrange
  LoginPage.open();

  // Act
  LoginPage.login(user.username, user.password);

  // Assert
  LoginPage.assertLoggedIn();
});
```

### 7.3 One purpose per test

- One test should validate one main expectation.
- Do not combine many unrelated validations in one test.

### 7.4 Page Object standard

- **File naming:** one page object per file under `cypress/support/pages/`, **PascalCase** with a `Page` suffix and `.js` extension (e.g. `LoginPage.js`, `PositionTypePage.js`). The exported object name should match (e.g. `export const LoginPage = { ... }` in `LoginPage.js`).

Spec files must not contain repeated UI steps.

Good:

```js
LoginPage.login(username, password);
```

Bad:

```js
cy.get(...).type(...);
cy.get(...).type(...);
cy.get(...).click();
```

Example Page Object:

```js
export const LoginPage = {
  open() {
    // Use the path your app uses: "/login", "/", etc. This template uses "/" for the app entry.
    cy.visit("/");
  },

  login(username, password) {
    cy.get('[data-cy="username"]').clear().type(username);
    cy.get('[data-cy="password"]').clear().type(password, { log: false });
    cy.get('[data-cy="login-btn"]').click();
  },

  assertLoggedIn() {
    cy.url().should("include", "/dashboard");
  },
};
```

### 7.5 Custom commands standard

Use custom commands for repeated actions across multiple features or areas, such as:

- login
- logout
- common navigation
- reusable API helpers

Example:

```js
Cypress.Commands.add("login", (username, password) => {
  cy.session([username], () => {
    cy.visit("/login");
    cy.get('[data-cy="username"]').type(username);
    cy.get('[data-cy="password"]').type(password, { log: false });
    cy.get('[data-cy="login-btn"]').click();
    cy.url().should("include", "/dashboard");
  });
});
```

Rule:

- If `cy.session()` is used, do not manually log in again inside each test.

### 7.6 Test data standard

Do not hardcode credentials or sensitive data.

Not allowed:

```js
cy.get(...).type("admin");
cy.get(...).type("password123");
```

Allowed sources:

- `Cypress.env()`
- `.env`
- fixture files

Example:

```js
cy.fixture("users").then(({ admin }) => {
  cy.login(admin.username, admin.password);
});
```

### 7.7 Waiting and timing standard

Never use fixed waits unless there is no reliable alternative.

Not allowed:

```js
cy.wait(3000);
```

Allowed waits:

- wait for visible UI state
- wait for `cy.intercept()` alias
- wait for URL change
- wait for assertion completion

Example:

```js
cy.intercept("POST", "/api/login").as("login");
cy.get('[name="login-btn"]').click();
cy.wait("@login");
cy.url().should("include", "/dashboard");
```

### 7.8 Assertion standard

Preferred style:

- `should(...)`
- chained assertions where clear and readable

Example:

```js
cy.get('[data-cy="toast"]').should("contain.text", "Saved");
```

Rules:

- Always assert something meaningful after an action.
- Do not leave tests that only click or type without verification.

## 8. Test Grouping Standard

Recommended structure:

- `0-smoke/` for fast critical-path tests
- `1-modules/` for module / feature-level coverage (group by area, e.g. `1-modules/master-file/`) — use this folder only, not a separate `modules/` name
- `2-regression/` for complete end-to-end coverage (add the folder when you introduce that suite)
- `api/` for API validation (optional)

Examples:

- `cypress/e2e/0-smoke/login-smoke.cy.js`
- `cypress/e2e/1-modules/master-file/mf-postion-type.cy.js`
- `cypress/e2e/api/health.cy.js` (when present)

API example:

```js
describe("API Health", () => {
  it("[API-001] health endpoint returns 200", () => {
    cy.request("GET", "/api/health")
      .its("status")
      .should("eq", 200);
  });
});
```

## 9. Test Isolation and Cleanup Standard

Each automated test must be able to run independently and repeatedly without depending on the result of another test.

Rules:

- A test must prepare its own required preconditions.
- A test must not depend on execution order.
- A test must not reuse records created by another test unless that is the specific scenario being validated.
- Test data created during execution should be cleaned up when possible.
- If cleanup is not possible, use unique test data to avoid collisions with existing records.

Recommended practices:

- generate unique names for create, edit, and duplicate validation scenarios
- use dedicated test accounts for automation
- reset or remove created records through UI, API, or database-approved cleanup process
- keep setup in `beforeEach()` only when every test genuinely needs the same starting state

Not allowed:

- assuming a previous test already created the needed data
- reusing old shared records without verifying they still exist and are valid
- writing tests that pass only when run in a specific sequence

## 10. Data-Driven Testing Standard

Use data-driven testing when:

- the same flow runs with multiple inputs
- one feature needs many validations
- test case coverage is maintained in Excel or JSON

### Standard approach

1. Store raw Excel files in `cypress/fixtures/excel/`
2. Convert Excel to JSON
3. Import the JSON fixture into the Cypress spec
4. Loop through each data set and generate tests

### Example test structure

```js
import testData from "../../../fixtures/generated/position-type-extended-test-data.json";

const { add = [] } = testData;

describe("HR Master File - Position Type", () => {
  add.forEach(({ testCaseId, description, name }) => {
    it(`[${testCaseId}] ${description}`, () => {
      PositionTypePage.clickAdd();
      PositionTypePage.enterName(name);
      PositionTypePage.clickSave();
      PositionTypePage.assertSuccessMessage("Successfully");
    });
  });
});
```

### Rules for data-driven tests

- Keep one row of test data aligned to one test case
- Include `testCaseId` and `description`
- Keep reusable actions in Page Objects or custom commands
- Do not put large test data arrays directly inside spec files

## 11. Excel to JSON Conversion Procedure

This repository already includes scripts for converting Excel test data into JSON fixtures for Cypress.

### 11.1 Where to put Excel files

Place Excel files in:

```text
cypress/fixtures/excel/
```

Example:

```text
cypress/fixtures/excel/position-type-test-data.xlsx
```

### 11.2 Excel file format

Each worksheet must follow this format:

- Row 1 = column headers
- Row 2 onward = test data

Example:

```text
testCaseId | description | name
POS-TYPE-010 | should add regular employee | Regular Employee
POS-TYPE-011 | should add probationary employee | Probationary Employee
```

### 11.3 Convert one Excel file into one JSON file

Command:

```bash
npm run xlsx:one -- position-type-test-data.xlsx
```

Output:

```text
cypress/fixtures/generated/position-type-test-data.json
```

Behavior:

- each worksheet becomes one property in a single JSON object
- a worksheet named `README` is ignored

### 11.4 Convert each Excel sheet into separate JSON files

Command:

```bash
npm run xlsx:tabs -- position-type-test-data.xlsx
```

Output folder:

```text
cypress/fixtures/generated/position-type-test-data/
```

Example output files:

- `pageLoad.json`
- `add.json`
- `edit.json`
- `delete.json`
- `validation.json`

Behavior:

- each worksheet becomes its own JSON file
- empty rows are skipped
- a worksheet named `README` is ignored

### 11.5 Convert all Excel files automatically

Command:

```bash
npm run xlsx:all
```

Default output:

```text
cypress/fixtures/generated/
```

Behavior:

- converts every `.xlsx` file from `cypress/fixtures/excel/`
- creates one JSON file per workbook in `cypress/fixtures/generated/`

### 11.6 Example Cypress usage after conversion

```js
import testData from "../../../fixtures/generated/position-type-extended-test-data.json";

const { add = [] } = testData;

add.forEach(({ testCaseId, description, name }) => {
  it(`[${testCaseId}] ${description}`, () => {
    PositionTypePage.clickAdd();
    PositionTypePage.enterName(name);
    PositionTypePage.clickSave();
  });
});
```

## 12. Test Execution Procedure

### Open Cypress runner

```bash
npm run cy:open
```

### Run all tests headless

```bash
npm run cy:run
```

### Run smoke tests

```bash
npm run cy:smoke
```

### Run module tests

```bash
npm run cy:modules
```

### Run regression tests

```bash
npm run cy:regression
```

Requires at least one spec under `cypress/e2e/2-regression/` — add that folder and specs when you introduce a regression suite; otherwise Cypress may report no matching files.

### Run one spec file

```bash
npx cypress run --spec "cypress/e2e/0-smoke/login-smoke.cy.js"
```

## 13. Browser and Viewport Coverage Standard

Each suite must define the minimum browser and screen coverage expected before the run is considered complete.

Recommended baseline:

- Smoke suite: latest Chrome, desktop viewport
- Module suite: latest Chrome, desktop viewport
- Regression suite: latest Chrome plus at least one additional supported browser when required by the project

Recommended viewport baseline:

- Desktop: `1366x768` or project standard desktop size
- Laptop: `1440x900` if used by the business
- Mobile: only when the application supports responsive or mobile web behavior

Rules:

- If the application is officially supported on multiple browsers, regression must include those supported browsers.
- If a module has responsive behavior, include viewport coverage for that module.
- Browser and viewport requirements must be agreed with the QA Lead and documented in the project README or test plan.

Example execution:

```bash
npx cypress run --browser chrome
npx cypress run --browser edge
```

## 14. Reporting Procedure

**Mochawesome is optional** in this template: install `cypress-mochawesome-reporter` (and register the plugin in `cypress.config.js` as in section 4.5) to write JSON under `reports/mocha/`. Without it, Cypress uses the default `spec` reporter.

To use the `report:merge` and `report:html` scripts from `package.json`, also install:

```bash
npm install --save-dev mochawesome-merge marge
```

### Standard report flow

1. Run the target test suite (with Mochawesome installed and configured).
2. Merge JSON results.
3. Generate HTML report.

Commands:

```bash
npm run cy:run
npm run report:merge
npm run report:html
```

### Report output

- raw report JSON: `reports/mocha/` (when using Mochawesome)
- merged report JSON: `reports/mochawesome.json`
- HTML report: `reports/html/`

### Evidence output

- screenshots: `cypress/screenshots/`
- videos: `cypress/videos/`

## 15. Flaky Test Handling Standard

A flaky test is a test that sometimes passes and sometimes fails without a real application change.

Rules:

- Do not mark a flaky test as passed by repeatedly rerunning it without investigation.
- Investigate whether the root cause is test timing, unstable selectors, shared data, environment instability, or a real defect.
- If a test is confirmed flaky and cannot be fixed immediately, tag or isolate it based on team agreement.
- The reason for quarantine must be documented in the pull request, defect ticket, or test maintenance tracker.

Allowed temporary action:

- one controlled rerun for investigation or evidence gathering

Not allowed:

- unlimited reruns until the pipeline becomes green
- merging unstable tests into the stable suite without disclosure

Recommended fixes:

- replace fixed waits with condition-based waits
- improve selectors
- create unique data
- add cleanup steps
- move unstable setup into reliable helper methods or API preparation

## 16. Git and GitHub Workflow Standard

### Branches

- `main` = stable and production-ready automation
- `develop` = integration branch
- `qa/<name>/<feature>` = personal QA working branch

Examples:

- `qa/cristel/login-test`
- `qa/john/timeclock`
- `qa/maria/leave-module`

### Rules

- Do not commit directly to `main`
- Only stable and reviewed code should reach `main`
- QA work should merge into `develop` first

### Daily workflow

```bash
git checkout develop
git pull origin develop
git checkout -b qa/cristel/timeclock
git add .
git commit -m "Add timeclock check-in test"
git push origin qa/cristel/timeclock
```

Then create a pull request:

```text
qa/cristel/timeclock -> develop
```

## 17. GitHub Actions CI Standard

CI should:

- run automatically on `main` and `develop`
- run on pull requests targeting `develop`
- allow manual suite selection
- upload reports, screenshots, and videos as artifacts

### Required GitHub secret

Repository Settings -> Secrets -> Actions

Add:

- `CYPRESS_BASE_URL`
- `HR_COMPANY`
- `HR_USER`
- `HR_PASS`

### Recommended workflow file

Path:

```text
.github/workflows/cypress.yml
```

This workflow should:

- checkout the repository
- install Node.js
- install dependencies with `npm ci`
- run the selected suite
- upload artifacts even when tests fail

If the project uses authenticated HR flows, expose these secrets to the workflow `env` section or the Cypress run step.

## 18. Definition of Done

Before raising a pull request, confirm that:

- the test is placed in the correct folder
- the spec file name follows the standard
- each test title includes the test case ID
- selectors are stable and not brittle
- repeated UI actions are in Page Objects or commands
- no hardcoded credentials are used
- no unnecessary `cy.wait(number)` is used
- the test includes clear assertions
- the test can run independently from other tests
- created data is cleaned up or made unique
- flaky behavior has been resolved or documented
- required browser and viewport coverage has been executed
- the target suite runs successfully
- report output is generated when needed
- data-driven files are converted correctly if Excel was updated

## 19. Summary

This SOP is the single reference for:

- project setup
- folder and naming standards
- Cypress coding rules
- test isolation and cleanup
- test execution
- browser and viewport coverage
- reporting
- flaky test handling
- Git workflow
- CI execution
- data-driven testing
- Excel to JSON conversion

All new QA automation should follow this procedure unless the team formally agrees on an updated standard.
