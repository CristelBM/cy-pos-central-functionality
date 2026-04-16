# Project Prompt Template

Use this as your reusable base prompt when asking AI to help with this Cypress QA automation project.

## 0. Repository snapshot (this project)

Use this block so the AI matches **this** repo, not generic Cypress advice.

**Stack**

- Cypress `^15`, JavaScript only, spec pattern `cypress/e2e/**/*.cy.js`
- Config: `cypress.config.js` — `baseUrl` from `CYPRESS_BASE_URL` (default `https://hr.lstvqatest.online`), `env` from `dotenv` + process: this repo currently maps `HR_COMPANY`, `HR_USER`, `HR_PASS` (see `LoginPage`). For new work you can standardize on generic `COMPANY_ID`, `USER_ID`, `PASSWORD` in prompts and map them in `env: { ... }` to match existing code.
- Optional reporter: `cypress-mochawesome-reporter` if installed (`reports/mocha`)

**Where things live**

| Purpose | Location |
|--------|----------|
| Specs | `cypress/e2e/` — e.g. `0-smoke/`, `1-modules/<area>/`, `2-regression/` |
| Page Objects | `cypress/support/pages/<Name>Page.js` (e.g. `LoginPage.js`) — `export const LoginPage = { selectors: {}, ... }` |
| Custom commands | `cypress/support/commands/*.js`, wired from `cypress/support/commands.js` |
| Routes / helpers | `cypress/support/utils/` (e.g. `routes.js`) |
| Fixtures — committed hand-authored | `cypress/fixtures/master-file/` |
| Fixtures — generated for runs | `cypress/fixtures/generated/` |
| Excel → JSON | `scripts/xlsx-to-json.js`, `xlsx-tabs-to-json-files.js`, `xlsx-to-json-all.js` |

**Conventions to mirror**

- **Page Object**: file name `SomethingPage.js` (PascalCase + `Page`), single object with `selectors: { ... }`, methods use those selectors; no raw selectors in specs when avoidable.
- **Login**: `LoginPage.open()` → `LoginPage.loginAsHrUser()` uses `Cypress.env("HR_COMPANY" | "HR_USER" | "HR_PASS")` — never hardcode credentials.
- **Specs**: `describe` groups; `it(\`[${testCaseId}] ${description}\`, ...)`; data-driven tests often `forEach` over fixture arrays with `testCaseId`, `description`, fields.
- **Support**: `cypress/support/e2e.js` loads `./commands`; uncaught exceptions ignored globally (existing pattern).

**npm scripts note**

- `cy:smoke` targets `cypress/e2e/0-smoke/**/*`.
- `cy:modules` / CI `test:ci:modules` target `cypress/e2e/1-modules/**/*` (single home for module / feature-area specs).

---

## 0.5 Fill-in: base URL, login URL, env names, selectors, credentials

Copy this block into every prompt and **replace the bracketed parts**. Use **generic Cypress env keys** in generated code so the same prompt pattern works across projects; wire them in `cypress.config.js` from `process.env` or `.env` (never commit real secrets).

**Recommended generic env variable names**

| Purpose | Cypress.env() key | Typical process.env / .env name |
|--------|---------------------|----------------------------------|
| Company / tenant code | `COMPANY_ID` | `COMPANY_ID` |
| User login id | `USER_ID` | `USER_ID` |
| Password | `PASSWORD` | `PASSWORD` |

If this repository already uses other names (for example `HR_COMPANY`, `HR_USER`, `HR_PASS`), either keep one scheme in code or map them once in `cypress.config.js` `env: { ... }`.

**Paste block for AI prompts**

```text
--- Application URLs ---
- Base URL (app origin): [e.g. https://app.example.com]
- Login URL: [path relative to baseUrl, e.g. /login — OR full URL if not using Cypress baseUrl]
- After login, expected URL contains or equals: [e.g. /dashboard]

--- Cypress config (describe only; do not put real secrets in chat) ---
- baseUrl should be: [same as Base URL above, or note "use CYPRESS_BASE_URL"]
- In code, read credentials only via:
  - Cypress.env("COMPANY_ID")
  - Cypress.env("USER_ID")
  - Cypress.env("PASSWORD")

--- Login page selectors (belong in Page Object selectors: {}) ---
- Company field: [CSS or data-cy]
- User ID field: [CSS or data-cy]
- Password field: [CSS or data-cy]
- Login / submit button: [CSS or data-cy]
- Post-login success element (if any): [CSS or text to assert]

--- Sample credentials (for local .env only; never paste real passwords into shared AI chats if policy forbids) ---
- COMPANY_ID=[example or "see .env"]
- USER_ID=[example or "see .env"]
- PASSWORD=[use .env locally — do not hardcode in repo]
```

---

## 1. Global Reusable Prompt

Copy this first, then replace the placeholders only. **Include the block from section 0.5** (filled in) at the top when URLs or login are involved.

```text
You are helping me in a Cypress QA automation project.

--- URLs, login, env, selectors, credentials (fill from section 0.5) ---
[Paste your completed 0.5 block here]

Project context:
- Repository type: Cypress end-to-end test automation
- Language: JavaScript only
- Framework: Cypress
- Pattern: Page Object Model
- Credentials: use Cypress.env("COMPANY_ID"), Cypress.env("USER_ID"), Cypress.env("PASSWORD") only — never hardcode real secrets in source files
- Fixtures: prefer JSON under cypress/fixtures/generated/ for runnable data; master-file JSON under cypress/fixtures/master-file/ for source-of-truth when using xlsx scripts
- Page Objects location: cypress/support/pages/ — file names like `LoginPage.js` (PascalCase + `Page.js`)
- Specs location: cypress/e2e/
- Style: readable, stable, maintainable, aligned with AAA pattern
- Test naming: include test case IDs in each it() title
- Selector rule: keep selectors inside the Page Object, not scattered in the spec

Important project rules:
- Follow the existing structure and naming already used in the repository
- Reuse existing Page Objects, custom commands, and helpers when possible
- Do not invent a different framework, TypeScript setup, or folder structure
- Keep the output practical and ready to paste into this project
- If something is unclear, prefer matching the current repo conventions

Task:
[Describe exactly what you want generated or updated]

Module or feature:
[Example: Login, Position Type, Leave Request, Department]

Target artifact only:
[Choose one: Page Object only / spec file only / custom command only / fixture only / refactor only / bug fix only]

Source inputs:
- Existing file to follow: [path or none]
- Reference flow: [recorded UI steps or none]
- Test data source: [fixture path / excel file / manual data]
- Page URL or route: [value]

Functional requirements:
- [Requirement 1]
- [Requirement 2]
- [Requirement 3]

Output requirements:
- Return code only if possible
- Keep selectors centralized in selectors: {}
- Use existing imports and naming conventions where applicable
- Avoid unnecessary cy.get() in specs when the Page Object should handle it
- Keep assertions clear and maintainable
```

## 2. Page Object Prompt

```text
Generate or update the Page Object only for this Cypress project.

Rules:
- JavaScript only
- Output Page Object only
- Do not generate the spec file
- Save under cypress/support/pages/
- Centralize selectors inside selectors: {}
- Create reusable action methods and reusable assertion methods when practical
- Use Cypress.env("COMPANY_ID"), Cypress.env("USER_ID"), Cypress.env("PASSWORD") for credentials if login data is needed (or map to existing repo env names in cypress.config.js)
- Match the current repo naming and code style

Feature/module:
[module name]

File target:
[path]

UI flow or behavior:
[paste steps]

Fields, buttons, dialogs, table actions, and validations:
[paste details]
```

## 3. Spec Prompt

```text
Generate the Cypress spec file only for this project.

Rules:
- JavaScript only
- Output spec file only
- Do not generate the Page Object
- Use the existing Page Object methods and imports
- Follow AAA pattern
- Include test case IDs in each it() title
- Use fixture data from cypress/fixtures/generated/
- Avoid raw selectors in the spec unless truly necessary
- Keep the tests readable, stable, and maintainable

Feature/module:
[module name]

Spec file target:
[path]

Page Object to use:
[path]

Fixture to use:
[path]

Test scenarios:
[paste scenarios]
```

## 4. Fix Or Refine Prompt

```text
Refine the existing Cypress code for this project without changing the overall project structure.

Goal:
[bug fix / flaky test fix / selector cleanup / refactor]

Rules:
- JavaScript only
- Preserve the current framework and folder structure
- Keep selectors in the Page Object when possible
- Reuse existing methods before adding new ones
- Do not hardcode credentials
- Keep the final code simple, readable, and stable
- Explain briefly what changed and why

Files involved:
- [file 1]
- [file 2]

Problem observed:
[paste error, flaky behavior, or issue]
```

## 5. Quick Fill Template

If you want the shortest version, use this:

```text
For this Cypress JavaScript Page Object Model project, help me create/update [artifact] for [module].

URLs & login (fill in): Base [url], Login [url/path], selectors [summary or "see Page Object"].
Env: COMPANY_ID, USER_ID, PASSWORD via Cypress.env() only.

Follow these rules:
- JavaScript only
- Use existing repo structure and naming
- Use Cypress.env("COMPANY_ID"), Cypress.env("USER_ID"), Cypress.env("PASSWORD") for secrets (never hardcode)
- Keep selectors in the Page Object
- Use JSON fixtures from cypress/fixtures/generated/
- Follow AAA pattern
- Include test case IDs in it() titles
- Make the code readable, stable, and maintainable

Target file:
[path]

Inputs:
[steps, test data, errors, or requirements]

Return:
[Page Object only / spec only / refactor only / fix only]
```

## 6. Recommended Habit

To keep AI output cleaner in this repo:

- Ask for one artifact at a time
- Generate the Page Object first
- Review selectors and methods
- Generate the spec after the Page Object is correct
- Run Cypress and refine based on actual failures
