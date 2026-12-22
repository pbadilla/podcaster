import { ids, sel } from '../support/selectors';

describe('Header and client navigation', () => {
  it('shows an indicator in the top right corner while navigating, then hides it', () => {
    cy.visit('/');
    cy.get(sel.navigationIndicator).should('not.exist');

    cy.get(sel.podcastCard).contains('New Rory & MAL').click();
    cy.get(sel.navigationIndicator)
      .should('be.visible')
      .then(($indicator) => {
        const { right, top } = $indicator[0]!.getBoundingClientRect();
        expect(right).to.be.greaterThan(Cypress.config('viewportWidth') * 0.8);
        expect(top).to.be.lessThan(100);
      });

    cy.location('pathname').should('eq', `/podcast/${ids.newRory}`);
    cy.get(sel.episodeRow).should('have.length.greaterThan', 0);
    cy.get(sel.navigationIndicator).should('not.exist');
  });

  it('the app title links to the main view (client side)', () => {
    cy.visit(`/podcast/${ids.joeBudden}`);
    cy.markDocument();
    cy.contains('header a', 'Podcaster').click();
    cy.location('pathname').should('eq', '/');
    cy.get(sel.podcastCard).should('have.length.greaterThan', 0);
    cy.assertSameDocument();
  });

  it('uses clean URLs (no hash routing) and supports back/forward', () => {
    cy.visit('/');
    cy.get(sel.podcastCard).contains('The Joe Budden Podcast').click();
    cy.get(sel.episodeRow).first().find('a').click();
    cy.location().should((location) => {
      expect(location.hash).to.eq('');
      expect(location.pathname).to.eq(`/podcast/${ids.joeBudden}/episode/${ids.htmlEpisode}`);
    });

    cy.go('back');
    cy.location('pathname').should('eq', `/podcast/${ids.joeBudden}`);
    cy.get(sel.episodeRow).should('have.length', 5);
    cy.get(sel.navigationIndicator).should('not.exist');
  });
});
