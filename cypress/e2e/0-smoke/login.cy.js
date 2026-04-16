import { LoginPage } from "../../support/pages/LoginPage";

describe("Authentication — TRACC", () => {
  it("[AUTH-001] user can sign in with valid credentials from env", () => {
    LoginPage.open();
    LoginPage.loginWithEnvCredentials();
    LoginPage.assertLoggedIn();
  });
});
