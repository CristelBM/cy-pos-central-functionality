export const LoginPage = {
  selectors: {
    companyId: '[name="company_id"]',
    userId: '[name="username"]',
    password: '[name="password"]',
    signInButton: "#formAuthentication button.d-grid",
    welcomeToast: '[role="alert"].toast.show',
    toastBody: ".toast-body",
    mainMeAuto: "#main div.me-auto",
    toastCloseRoundedPill: "#main div.toast-body button.rounded-pill",
  },

  /** App entry is `/` (login form), not `/login`. */
  open() {
    cy.visit("/");
  },

  login(companyId, userId, password) {
    const { selectors } = LoginPage;
    cy.get(selectors.companyId).should("be.visible").click({ force: true });
    cy.get(selectors.companyId).clear({ force: true }).type(companyId, {
      force: true,
    });
    cy.get(selectors.userId).click({ force: true }).type(userId, { force: true });
    cy.get(selectors.password)
      .click({ force: true })
      .clear({ force: true })
      .type(password, {
        log: false,
        force: true,
        parseSpecialCharSequences: false,
      });
    cy.get(selectors.signInButton).should("be.visible").click({ force: true });
  },

  loginWithEnvCredentials() {
    const companyId = Cypress.env("COMPANY_ID");
    const userId = Cypress.env("USER_ID");
    const password = Cypress.env("PASSWORD");

    expect(companyId, "COMPANY_ID must be set (e.g. in .env)").to.be.a(
      "string",
    ).and.not.be.empty;
    expect(userId, "USER_ID must be set (e.g. in .env)").to.be.a("string").and
      .not.be.empty;
    expect(password, "PASSWORD must be set (e.g. in .env)").to.be.a("string")
      .and.not.be.empty;

    LoginPage.login(companyId, userId, password);
  },

  /** Clicks used after successful auth (matches recorded UI flow). */
  finishPostLoginUi() {
    const { selectors } = LoginPage;
    cy.get(selectors.mainMeAuto, { timeout: 20000 }).click({ force: true });
    cy.get("body").then(($body) => {
      if ($body.find(selectors.toastCloseRoundedPill).length) {
        cy.get(selectors.toastCloseRoundedPill).first().click({ force: true });
      }
    });
  },

  assertLoggedIn() {
    const { selectors } = LoginPage;
    cy.get(selectors.welcomeToast, { timeout: 30000 })
      .should("be.visible")
      .find(selectors.toastBody)
      .should("contain.text", "Welcome back");
    cy.url({ timeout: 15000 }).should("include", "/dashboard");
    LoginPage.finishPostLoginUi();
  },
};
