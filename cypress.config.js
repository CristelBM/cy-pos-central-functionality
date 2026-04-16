require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { defineConfig } = require("cypress");

const DEFAULT_TRACC_BASE =
  process.env.CYPRESS_BASE_URL || "https://tracctest.lstviweb.com:9080";

const hasMochawesomeReporter = fs.existsSync(
  path.join(__dirname, "node_modules", "cypress-mochawesome-reporter"),
);

module.exports = defineConfig({
  env: {
    COMPANY_ID: process.env.COMPANY_ID,
    USER_ID: process.env.USER_ID,
    PASSWORD: process.env.PASSWORD,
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
    baseUrl: DEFAULT_TRACC_BASE,
    specPattern: "cypress/e2e/**/*.cy.js",
    // Full HD — typical desktop/laptop layout so the runner preview shows more UI
    // (Cypress default is 1000×660, which often clips sidebars and modals.)
    viewportWidth: 1920,
    viewportHeight: 1080,

    setupNodeEvents(on, config) {
      if (hasMochawesomeReporter) {
        require("cypress-mochawesome-reporter/plugin")(on);
      }
      return config;
    },
  },
});
