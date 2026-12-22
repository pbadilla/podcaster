import { ids, sel } from '../support/selectors';

describe('Podcast detail (/podcast/{podcastId})', () => {
  beforeEach(() => cy.visit(`/podcast/${ids.joeBudden}`));

  it('server-renders the sidebar and the episode list (SSR)', () => {
    cy.request(`/podcast/${ids.joeBudden}`)
      .its('body')
      .should('contain', 'Episodes: <!-- -->788')
      .and('contain', 'Episode 990');
  });

  it('shows the sidebar with image, title, author and description', () => {
    cy.get(sel.sidebar).within(() => {
      cy.get('img').should('be.visible').and('have.attr', 'alt', 'The Joe Budden Podcast');
      cy.contains('The Joe Budden Podcast');
      cy.contains('by The Joe Budden Network');
      cy.contains('Description:');
      cy.contains('Joe Budden and his friends');
    });
  });

  it('shows the number of episodes and the list with title, date and duration', () => {
    cy.get(sel.episodeCount).should('have.text', 'Episodes: 788');
    cy.get(sel.episodeRow).should('have.length', 5);
    cy.get(sel.episodeRow)
      .first()
      .should('contain', 'Episode 990 | "Wallahi"')
      .and('contain', '16/12/2026')
      .and('contain', '3:01:36');
  });

  it('navigates to the episode detail when clicking its title', () => {
    cy.markDocument();
    cy.get(sel.episodeRow).first().find('a').click();
    cy.location('pathname').should('eq', `/podcast/${ids.joeBudden}/episode/${ids.htmlEpisode}`);
    cy.get(sel.episodeDetail).should('contain', 'Episode 990');
    cy.assertSameDocument();
  });

  it('page title includes the podcast name', () => {
    cy.title().should('eq', 'The Joe Budden Podcast | Podcaster');
  });

  it('shows a not found message for an unknown podcast', () => {
    cy.visit('/podcast/123');
    cy.contains('Podcast not found.');
    cy.contains('a', 'Back to the podcast list').should('have.attr', 'href', '/');
    cy.get('meta[name="robots"]').should('have.attr', 'content', 'noindex');
  });
});
