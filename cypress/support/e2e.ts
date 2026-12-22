/// <reference types="cypress" />
import './commands';

const EXPECTED_FAILURE_TAG = '[podcasts]';

Cypress.on('window:before:load', (win) => {
  cy.spy(win.console, 'error').as('consoleError');
});

afterEach(() => {
  cy.get<sinon.SinonSpy>('@consoleError').then((spy) => {
    const unexpected = spy
      .getCalls()
      .map((call) => call.args.map(String).join(' '))
      .filter((message) => !message.includes(EXPECTED_FAILURE_TAG));
    expect(unexpected, 'unexpected console.error calls').to.deep.equal([]);
  });
});
