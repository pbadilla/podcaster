import { ids, sel } from '../support/selectors';

describe('Browser fallback when the server cannot reach iTunes', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/proxy?url=*').as('proxy');
  });

  it('loads the podcast in the browser through the CORS proxy and caches it', () => {
    cy.visit(`/podcast/${ids.serverDown}`);
    cy.wait('@proxy');
    cy.get(sel.episodeRow).should('have.length', 5);
    cy.get(sel.sidebar).should('be.visible');
    cy.window()
      .its('localStorage')
      .invoke('getItem', `podcaster:podcast-detail:${ids.serverDown}`)
      .should('be.a', 'string');
  });

  it('does not request it again while the cached copy is less than a day old', () => {
    const detail = {
      podcast: {
        id: ids.serverDown,
        title: 'Cached podcast',
        author: 'Cache',
        imageUrl: 'https://is1-ssl.mzstatic.com/x.jpg',
        summary: '',
      },
      episodeCount: 0,
      episodes: [],
    };
    cy.visit(`/podcast/${ids.serverDown}`, {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          `podcaster:podcast-detail:${ids.serverDown}`,
          JSON.stringify({ storedAt: Date.now() - 60 * 60 * 1000, value: detail }),
        );
      },
    });
    cy.get(sel.episodeCount).should('have.text', 'Episodes: 0');
    cy.get(sel.sidebar).should('contain', 'Cached podcast');
    cy.get('@proxy.all').should('have.length', 0);
  });

  it('requests it again when the cached copy is older than a day', () => {
    const detail = {
      podcast: {
        id: ids.serverDown,
        title: 'Stale podcast',
        author: 'Cache',
        imageUrl: 'https://is1-ssl.mzstatic.com/x.jpg',
        summary: '',
      },
      episodeCount: 0,
      episodes: [],
    };
    cy.visit(`/podcast/${ids.serverDown}`, {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          `podcaster:podcast-detail:${ids.serverDown}`,
          JSON.stringify({ storedAt: Date.now() - 25 * 60 * 60 * 1000, value: detail }),
        );
      },
    });
    cy.wait('@proxy');
    cy.get(sel.episodeRow).should('have.length', 5);
    cy.get(sel.sidebar).should('not.contain', 'Stale podcast');
  });
});
