import { defineConfig } from 'cypress';

export default defineConfig({
  fixturesFolder: 'test/fixtures',
  e2e: {
    baseUrl: 'http://localhost:3100',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 8000,
    video: false,
    retries: 0,
  },
});
