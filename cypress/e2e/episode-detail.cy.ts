import { ids, sel } from '../support/selectors';

const episodeUrl = (episodeId: string) => `/podcast/${ids.joeBudden}/episode/${episodeId}`;

describe('Episode detail (/podcast/{podcastId}/episode/{episodeId})', () => {
  it('shows the same sidebar as the podcast view', () => {
    cy.visit(episodeUrl(ids.htmlEpisode));
    cy.get(sel.sidebar).should('contain', 'The Joe Budden Podcast').and('contain', 'Description:');
  });

  it('shows title, description and a native audio player', () => {
    cy.visit(episodeUrl(ids.htmlEpisode));
    cy.get(sel.episodeDetail).within(() => {
      cy.get('h1').should('have.text', 'Episode 990 | "Wallahi"');
      cy.get(sel.audioPlayer).should('have.prop', 'tagName', 'AUDIO').and('have.attr', 'controls');
      cy.get(sel.audioPlayer)
        .should('have.attr', 'src')
        .and('match', /^https:\/\//);
    });
  });

  it('renders HTML descriptions interpreted (not escaped) and without scripts', () => {
    cy.visit(episodeUrl(ids.htmlEpisode));
    cy.get(sel.episodeDescription).within(() => {
      cy.get('strong').should('have.text', 'HTML');
      cy.get('a')
        .should('have.attr', 'href', 'https://example.com')
        .and('have.attr', 'target', '_blank');
      cy.get('script').should('not.exist');
    });
    cy.get(sel.episodeDescription).should('not.contain', '<strong>');
    cy.window().its('__xss').should('be.undefined');
  });

  it('keeps line breaks of plain text descriptions', () => {
    cy.visit(episodeUrl(ids.plainEpisode));
    cy.get(sel.episodeDescription).find('br').should('exist');
  });

  it('links image, title and author of the sidebar to the podcast detail', () => {
    for (const target of ['img', 'by The Joe Budden Network', 'The Joe Budden Podcast']) {
      cy.visit(episodeUrl(ids.htmlEpisode));
      cy.markDocument();
      if (target === 'img') cy.get(sel.sidebar).find('img').click();
      else cy.get(sel.sidebar).contains('a', target).click();
      cy.location('pathname').should('eq', `/podcast/${ids.joeBudden}`);
      cy.get(sel.episodeRow).should('have.length', 5);
      cy.assertSameDocument();
    }
  });

  it('shows a message for an unknown episode', () => {
    cy.visit(episodeUrl('999'));
    cy.contains('Episode not found.');
    cy.contains('a', 'Back to The Joe Budden Podcast').should(
      'have.attr',
      'href',
      `/podcast/${ids.joeBudden}`,
    );
  });
});
