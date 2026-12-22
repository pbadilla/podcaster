import { ids, sel } from '../support/selectors';

const columnsOf = (selector: string) =>
  cy
    .get(selector)
    .should('be.visible')
    .then(
      ($cards) => new Set($cards.toArray().map((card) => card.getBoundingClientRect().left)).size,
    );

describe('Responsive layout (mobile first)', () => {
  it('mobile: one column grid, full width filter', () => {
    cy.viewport('iphone-x');
    cy.visit('/');
    columnsOf(sel.podcastCard).should('eq', 1);
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth, 'no horizontal scroll').to.be.at.most(375);
    });
  });

  it('tablet: three columns', () => {
    cy.viewport('ipad-2');
    cy.visit('/');
    columnsOf(sel.podcastCard).should('eq', 3);
  });

  it('desktop: four columns as in the design', () => {
    cy.viewport(1280, 800);
    cy.visit('/');
    columnsOf(sel.podcastCard).should('eq', 4);
  });

  it('mobile: sidebar stacked above the episodes', () => {
    cy.viewport('iphone-x');
    cy.visit(`/podcast/${ids.joeBudden}`);
    cy.get(sel.sidebar)
      .should('be.visible')
      .then(($sidebar) => {
        const sidebarBottom = $sidebar[0]!.getBoundingClientRect().bottom;
        cy.get(sel.episodeCount)
          .should('be.visible')
          .then(($count) => {
            expect($count[0]!.getBoundingClientRect().top).to.be.greaterThan(sidebarBottom);
          });
      });
  });

  it('desktop: sidebar next to the episodes', () => {
    cy.viewport(1280, 800);
    cy.visit(`/podcast/${ids.joeBudden}`);
    cy.get(sel.sidebar)
      .should('be.visible')
      .then(($sidebar) => {
        const sidebarRight = $sidebar[0]!.getBoundingClientRect().right;
        cy.get(sel.episodeCount)
          .should('be.visible')
          .then(($count) => {
            expect($count[0]!.getBoundingClientRect().left).to.be.greaterThan(sidebarRight);
          });
      });
  });
});
