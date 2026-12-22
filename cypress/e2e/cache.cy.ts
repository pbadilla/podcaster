import { ids, sel } from '../support/selectors';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

describe('Client cache (localStorage, 1 day)', () => {
  it('stores the podcast list with the time it was obtained', () => {
    cy.visit('/');
    cy.get(sel.podcastCard).should('have.length.greaterThan', 0);
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'podcaster:top-podcasts')
      .should('be.a', 'string')
      .then((raw) => {
        const entry = JSON.parse(String(raw)) as { storedAt: number; value: unknown[] };
        expect(entry.value).to.have.length.greaterThan(0);
        expect(Date.now() - entry.storedAt).to.be.lessThan(ONE_DAY_MS);
      });
  });

  it('stores each podcast detail', () => {
    cy.visit(`/podcast/${ids.joeBudden}`);
    cy.get(sel.episodeRow).should('have.length', 5);
    cy.window()
      .its('localStorage')
      .invoke('getItem', `podcaster:podcast-detail:${ids.joeBudden}`)
      .should('be.a', 'string');
  });

  it('keeps the original timestamp while the entry is fresh', () => {
    const storedAt = Date.now() - 60 * 60 * 1000;
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          'podcaster:top-podcasts',
          JSON.stringify({ storedAt, value: [{ id: '1' }] }),
        );
      },
    });
    cy.get(sel.podcastCard).should('have.length.greaterThan', 0);
    cy.window().then((win) => {
      const entry = JSON.parse(win.localStorage.getItem('podcaster:top-podcasts') ?? '{}') as {
        storedAt: number;
      };
      expect(entry.storedAt).to.eq(storedAt);
    });
  });
});
