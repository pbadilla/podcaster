/// <reference types="cypress" />

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      markDocument(): Chainable<void>;
      assertSameDocument(): Chainable<void>;
    }
  }
}

type MarkedWindow = Cypress.AUTWindow & { __spaMarker?: boolean };

Cypress.Commands.add('markDocument', () => {
  cy.window().then((win) => {
    (win as MarkedWindow).__spaMarker = true;
  });
});

Cypress.Commands.add('assertSameDocument', () => {
  cy.window().its('__spaMarker').should('equal', true);
});

export {};
