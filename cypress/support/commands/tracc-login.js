import { LoginPage } from "../pages/LoginPage";

/**
 * Cached login via cy.session(): the full UI login runs only when Cypress
 * creates a new session (first run, cleared cache, or different company/user).
 * Reused runs skip typing credentials again.
 *
 * Session id uses company + user only (not password).
 *
 * We do not use a strict validate() here: this app can redirect `/dashboard`
 * back to `/login` right after snapshot restore in some environments. If you
 * see stale sessions later, add validate() that matches your auth model.
 *
 * `login.cy.js` still uses LoginPage directly so AUTH-001 always exercises the
 * login form when you run that spec alone.
 *
 * Session id includes a **version suffix** (e.g. `-v2`). Bump it if you change
 * setup/options for `cy.session` — otherwise Cypress can error: "This session
 * already exists" when the same id was used with different options before.
 */
Cypress.Commands.add("traccLogin", () => {
  const companyId = Cypress.env("COMPANY_ID");
  const userId = Cypress.env("USER_ID");
  const sessionId = `tracc-auth-${companyId}-${userId}-v2`;

  cy.session(sessionId, () => {
    LoginPage.open();
    LoginPage.loginWithEnvCredentials();
    LoginPage.assertLoggedIn();
  }, {
    cacheAcrossSpecs: true,
  });

  cy.visit("/dashboard");
});
