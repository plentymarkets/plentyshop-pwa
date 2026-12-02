import { defineConfig } from 'cypress';
import dotenv from 'dotenv';
import { TEST_SYSTEM_DOMAIN } from './__tests__/support/variables';

dotenv.config();

const currentApiEndpoint = process.env.API_ENDPOINT;

if (currentApiEndpoint !== TEST_SYSTEM_DOMAIN) {
  console.error(
    `Skipping Cypress tests. API_ENDPOINT is "${currentApiEndpoint}" but tests require "${TEST_SYSTEM_DOMAIN}"`,
  );
  process.exit(0);
}

export default defineConfig({
  fixturesFolder: '__tests__/fixtures',
  viewportHeight: 1080,
  viewportWidth: 1920,
  pageLoadTimeout: 70000,
  defaultCommandTimeout: 20_000,
  screenshotOnRunFailure: true,
  screenshotsFolder: '__tests__/report/screenshots',
  video: false,
  chromeWebSecurity: false,
  // Cypress 16 changed the default to 0; keep the previous delay so typing triggers the app's input handlers
  keystrokeDelay: 10,
  // Non-sensitive values readable in the browser via Cypress.expose()
  expose: {
    DEFAULT_FEEDBACK_ITEMS_PER_PAGE: 10,
    POST_CODE_VALIDATION_COUNTRY: 'United Kingdom',
    CONFIG_ID: process.env.CONFIG_ID || '1',
  },
  // Sensitive values, only readable via cy.env()
  env: {
    E2E_TEST_PAYPAL_EMAIL: process.env.E2E_TEST_PAYPAL_EMAIL || '',
    E2E_TEST_PAYPAL_PASSWORD: process.env.E2E_TEST_PAYPAL_PASSWORD || '',
  },
  e2e: {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    baseUrl: 'http://localhost:3000',
    specPattern: '__tests__/test/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: '__tests__/support/e2e.ts',
    retries: {
      runMode: 2,
    },
  },
});
