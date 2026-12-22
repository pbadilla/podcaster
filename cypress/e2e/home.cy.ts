import topPodcasts from '../../test/fixtures/itunes/top-podcasts.json';
import { ids, sel } from '../support/selectors';

const total = topPodcasts.feed.entry.length;

describe('Main view (/)', () => {
  beforeEach(() => cy.visit('/'));

  it('server-renders the podcast list (SSR)', () => {
    cy.request('/')
      .its('body')
      .should('contain', 'The Joe Budden Podcast')
      .and('contain', 'Podcaster');
  });

  it('shows every podcast with image, title and author, and the counter', () => {
    cy.get(sel.podcastCard).should('have.length', total);
    cy.get(sel.podcastCount).should('have.text', String(total));
    cy.get(sel.podcastCard)
      .first()
      .within(() => {
        cy.get('img').should('be.visible');
        cy.contains('The Joe Budden Podcast');
        cy.contains('Author: The Joe Budden Network');
      });
  });

  it('filters immediately by title, case insensitive', () => {
    cy.get(sel.filter).type('song exploder');
    cy.get(sel.podcastCard).should('have.length', 1).and('contain', 'Song Exploder');
    cy.get(sel.podcastCount).should('have.text', '1');
  });

  it('filters by author', () => {
    cy.get(sel.filter).type('Pushkin');
    cy.get(sel.podcastCard).should('have.length', 1).and('contain', 'Broken Record');
  });

  it('reacts to every keystroke and restores the list when cleared', () => {
    cy.get(sel.filter).type('npr');
    cy.get(sel.podcastCard).should('have.length', 1);
    cy.get(sel.filter).clear();
    cy.get(sel.podcastCard).should('have.length', total);
  });

  it('shows a message when nothing matches', () => {
    cy.get(sel.filter).type('zzzz-no-podcast');
    cy.get(sel.podcastCard).should('not.exist');
    cy.get(sel.podcastCount).should('have.text', '0');
    cy.contains('No podcasts match');
  });

  it('navigates to the podcast detail on click, without reloading the document', () => {
    cy.markDocument();
    cy.get(sel.podcastCard).contains('The Joe Budden Podcast').click();
    cy.location('pathname').should('eq', `/podcast/${ids.joeBudden}`);
    cy.get(sel.sidebar).should('contain', 'The Joe Budden Podcast');
    cy.assertSameDocument();
  });
});
