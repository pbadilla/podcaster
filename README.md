# Podcaster

A mini app to browse and listen to the **top 100 music podcasts** on Apple Podcasts.
It was built for the Inditex front-end technical test (`docs/Prueba_tecnica-Frontend-INDITEX.pdf`), following
the evaluation guide (`docs/DOC_react_test_podcasts_guidance_senior.pdf`).

**Next.js 16 (App Router, SSR) · React 19 · TypeScript (strict) · Context API · CSS from scratch · Bun · Cypress**

| Main view                                       | Podcast detail                                          | Episode detail                                          |
| ----------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------- |
| ![Main view](docs/screenshots/home-desktop.png) | ![Podcast detail](docs/screenshots/podcast-desktop.png) | ![Episode detail](docs/screenshots/episode-desktop.png) |

| Filtering                                      | Mobile                                      |
| ---------------------------------------------- | ------------------------------------------- |
| ![Filter](docs/screenshots/filter-desktop.png) | ![Mobile](docs/screenshots/home-mobile.png) |

---

## Contents

1. [Quick start (Bun)](#1-quick-start-bun)
2. [Development and production modes](#2-development-and-production-modes)
3. [Requirements checklist](#3-requirements-checklist)
4. [Architecture](#4-architecture)
5. [Data, SSR and caching strategy](#5-data-ssr-and-caching-strategy)
6. [State management: Context API and custom hooks](#6-state-management-context-api-and-custom-hooks)
7. [Components](#7-components)
8. [Styles: CSS from scratch, mobile first](#8-styles-css-from-scratch-mobile-first)
9. [Lazy loading](#9-lazy-loading)
10. [Testing](#10-testing)
11. [Code quality: linters, formatter, types, CI](#11-code-quality-linters-formatter-types-ci)
12. [Git workflow](#12-git-workflow)
13. [AI-assisted development (`.specs` and skills)](#13-ai-assisted-development-specs-and-skills)
14. [Design decisions and trade-offs](#14-design-decisions-and-trade-offs)
15. [Project structure](#15-project-structure)

---

## 1. Quick start (Bun)

[Bun](https://bun.sh) is the toolchain for everything: package manager, script runner, unit test runner
(`bun test`), the iTunes mock server (`Bun.serve`) and the e2e orchestrator.

**Prerequisites:** Bun **1.4+** (`curl -fsSL https://bun.sh/install | bash`). Node.js is **not** required.
If it is on your `PATH`, the `next` CLI uses it; if not, Bun runs Next.js itself. Both were verified.

```bash
bun install                # install dependencies (bun.lock is committed)
bun run dev                # development mode   → http://localhost:3000
```

```bash
bun run build              # production build (concatenated + minified assets)
bun run start              # serve the production build → http://localhost:3000
```

### All scripts

| Command                   | What it does                                                                     |
| ------------------------- | -------------------------------------------------------------------------------- |
| `bun run dev`             | Development server: hot reload, assets **not minified**, source maps             |
| `bun run build`           | Production build: assets **concatenated and minified**, static shell prerendered |
| `bun run start`           | Serves the production build                                                      |
| `bun run lint`            | ESLint (TS/React) + stylelint (CSS), with `--max-warnings=0`                     |
| `bun run lint:fix`        | Auto-fixes lint problems                                                         |
| `bun run format`          | Formats the code with Prettier (`format:check` only checks it)                   |
| `bun run typecheck`       | `tsc` for the app and for the Cypress project                                    |
| `bun test`                | Unit tests (Bun's test runner); `bun run test:coverage` adds coverage            |
| `bun run test:e2e`        | Full e2e run: mock API → build → start → Cypress headless → cleanup              |
| `bun run test:e2e:open`   | Same, with the Cypress UI                                                        |
| `bun run cypress:install` | Downloads the Cypress binary once (Bun skips postinstall scripts by default)     |
| `bun run mock:itunes`     | Starts the iTunes API double on `:4010`                                          |
| `bun run check`           | lint + format check + typecheck + unit tests (the pre-push gate)                 |

### Environment variables (optional)

Copy `.env.example` to `.env.local` if you need to change them:

| Variable                     | Default                               | Used by                                           |
| ---------------------------- | ------------------------------------- | ------------------------------------------------- |
| `ITUNES_API_URL`             | `https://itunes.apple.com`            | Server (SSR). The e2e suite points it to the mock |
| `NEXT_PUBLIC_CORS_PROXY_URL` | `https://api.allorigins.win/raw?url=` | Browser fallback only (see §5)                    |

## 2. Development and production modes

The spec asks for a development mode with unminified assets and a production mode with concatenated and minified
assets. Next.js (Turbopack) provides both:

- `bun run dev`: modules are served unminified and readable, with source maps and Fast Refresh.
- `bun run build && bun run start`: JS and CSS are bundled per route, minified and content-hashed under
  `.next/static`. The main view is prerendered as static HTML (revalidated daily); the detail routes are
  _partially prerendered_: a static shell plus streamed content.

```text
Route (app)                                     Revalidate  Expire
┌ ○ /                                                   1d      1w
├ ○ /_not-found
├   /podcast/[podcastId]
│ └ ◐ /podcast/[podcastId]
└   /podcast/[podcastId]/episode/[episodeId]
  └ ◐ /podcast/[podcastId]/episode/[episodeId]
○  (Static)  ◐  (Partial Prerender)
```

## 3. Requirements checklist

| Requirement (test PDF)                                                                    | Where / how                                                                                | Tested                                                           |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| SPA: client navigation, no full reloads                                                   | `next/link` through `AppLink`; App Router soft navigation                                  | `home`, `podcast-detail`, `episode-detail` (same-document check) |
| Clean URLs, no `#`                                                                        | File-system routes `/`, `/podcast/[podcastId]`, `/podcast/[podcastId]/episode/[episodeId]` | `navigation.cy.ts`                                               |
| Dev mode unminified, prod mode minified                                                   | `next dev` / `next build` (§2)                                                             | build output                                                     |
| **Main view:** top 100 music podcasts                                                     | `queryTopPodcasts()` → `PodcastCatalog`                                                    | `home.cy.ts`                                                     |
| List cached on the client, requested again only after one day                             | localStorage cache with a 1-day TTL + server cache with a 1-day revalidate (§5)            | `cache.cy.ts`, `browser-fallback.cy.ts`, unit tests              |
| Immediate filter by title **and** author                                                  | `filterPodcasts()` on every keystroke (case and accent insensitive)                        | `home.cy.ts`                                                     |
| Click on a podcast → its detail                                                           | `PodcastCard` is an `AppLink`                                                              | `home.cy.ts`                                                     |
| **Podcast detail:** sidebar with image, title, author, description                        | `PodcastSidebar` (shared by the podcast layout)                                            | `podcast-detail.cy.ts`                                           |
| Episode count + list with title, date, duration                                           | `EpisodeList`                                                                              | `podcast-detail.cy.ts`                                           |
| Detail cached on the client for one day                                                   | Same cache, one key per podcast                                                            | `cache.cy.ts`, `browser-fallback.cy.ts`                          |
| Click on an episode title → episode detail                                                | `AppLink` in each row                                                                      | `podcast-detail.cy.ts`                                           |
| **Episode detail:** same sidebar; image, title and author link to the podcast             | Nested layout keeps the sidebar; all three are links                                       | `episode-detail.cy.ts`                                           |
| Title, description and native HTML5 audio player                                          | `EpisodeDetail` + `AudioPlayer` (`<audio controls>`)                                       | `episode-detail.cy.ts`                                           |
| HTML descriptions rendered interpreted, not escaped                                       | Sanitized with an allow-list, then `dangerouslySetInnerHTML`                               | `episode-detail.cy.ts` + unit tests                              |
| **Header:** title links to the main view                                                  | `Header` → `AppLink href="/"`                                                              | `navigation.cy.ts`                                               |
| Indicator in the top-right corner during client navigation, hidden when the view is ready | `NavigationContext` + `NavigationIndicator` + `RouteReady` (§6)                            | `navigation.cy.ts`                                               |
| Errors shown only in the console                                                          | Logged with message and stack; minimal, non-blocking UI                                    | `browser-fallback.cy.ts`                                         |

Extra (evaluation guide): SSR, CSS variables, Context API, custom hooks, components from scratch, strict
TypeScript, linters and formatter, unit and e2e tests, clean console (every e2e test fails if the app calls
`console.error`), responsive mobile-first design, deploy-ready.

## 4. Architecture

A **layered (hexagonal-lite) architecture**. Dependencies always point inwards: the domain knows nothing about
React, Next.js or iTunes.

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ app/            Routing only (Next.js): pages, layouts, Suspense, metadata │
├──────────────────────────────────────────────────────────────────────────┤
│ ui/             React: components, contexts (state), custom hooks, CSS     │
├──────────────────────────────────────────────────────────────────────────┤
│ infrastructure/ Adapters: HTTP, iTunes, caches, sanitizer, composition     │
│                 roots for the server (SSR) and for the browser             │
├──────────────────────────────────────────────────────────────────────────┤
│ core/           Domain: models, repository port, pure use cases            │
└──────────────────────────────────────────────────────────────────────────┘
```

**Why:** each layer has one reason to change. A redesign touches `ui/`; a new data provider (an RSS feed, a
BFF) touches `infrastructure/`; a new routing strategy touches `app/`. The domain (`Podcast`, `Episode`,
`PodcastDetail`, `filterPodcasts`) is plain TypeScript and trivial to test or reuse.

### SOLID in practice

| Principle | Example                                                                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **S**RP   | `ItunesPodcastRepository` only fetches and maps; caching lives in `CachedPodcastRepository`; sanitizing in `HtmlSanitizer`; routes only compose.                                                                         |
| **O**CP   | Behaviour is added with decorators, without editing the wrapped class: `CachedPodcastRepository` (cache) and `CorsProxyHttpClient` (proxy).                                                                              |
| **L**SP   | Any `CacheStore` (`StorageCacheStore`, `MemoryCacheStore`) or `HttpClient` can replace another; the tests use in-memory fakes.                                                                                           |
| **I**SP   | Small ports: `HttpClient` (one method), `CacheStore` (two), `HtmlSanitizer` (one), `PodcastRepository` (two). The UI only sees the `PodcastBrowserStore` facade.                                                         |
| **D**IP   | The UI and use cases depend on `PodcastRepository`, never on iTunes. Concrete objects are built only in two composition roots (`serverPodcastRepository.ts`, `createBrowserRepository.ts`) and injected through context. |

Patterns used: **Repository**, **Adapter** (iTunes DTO → domain), **Decorator** (cache, proxy),
**Facade** (`podcastBrowserStore`), **Provider / dependency injection** (React context), **Composition root**.

## 5. Data, SSR and caching strategy

### Why the data is fetched on the server

The spec suggests `allorigins.win` to work around the missing CORS headers on iTunes. When this project was
started that proxy answered **HTTP 408 after 26 seconds**, while iTunes answered directly in about 0.5 s. Fetching on
the server (where CORS does not apply) makes the app fast and reliable, and gives **SSR** for free: the 100
podcasts, the sidebar and the episode list are already in the HTML.

### Three cache levels

```text
 Browser                                 Next.js server                         iTunes
┌──────────────────────────┐  RSC/HTML  ┌───────────────────────────────┐ fetch ┌────────┐
│ ① localStorage (1 day)   │◀──────────▶│ ② 'use cache' + cacheLife     │──────▶│  API   │
│   podcaster:top-podcasts │            │    'podcasts' (revalidate 1d) │       └────────┘
│   podcaster:podcast-...  │            └───────────────────────────────┘
│ ③ Router cache (5 min)   │   fallback (server down): browser → CORS proxy → iTunes
└──────────────────────────┘
```

1. **Server data cache** (`src/infrastructure/server/podcastQueries.ts`). `'use cache'` with a custom
   `podcasts` profile (`revalidate: 1 day`, see `next.config.ts`). iTunes is requested **at most once a day per
   resource, for all visitors**. The main view is a static page regenerated daily (ISR).
2. **Client cache** (`StorageCacheStore`, localStorage, 1-day TTL). Data rendered by the server is persisted on
   hydration with the time it was obtained. A fresh entry keeps its original timestamp, so the TTL counts from
   the first request, as the spec says. If the server could not get the data, the browser reads this cache
   first and only goes to the network when the entry is missing or older than one day
   (`CachedPodcastRepository`, cache-first).
3. **Client router cache** (`stale: 5 min`). Going back and forth between visited views is instant, with no
   request at all.

**What this gains:** fewer requests (one per day and resource on the server, none for repeated client
navigation), instant first paint (HTML already contains the data), resilience (the page still works if iTunes
or the server fails, from localStorage or through the browser fallback), and no dependency on a slow CORS
proxy for the normal path.

**Failure path:** if iTunes fails on the server, the error is logged, `connection()` prevents baking the failure
into the static shell, and the page is sent with `status: 'unavailable'`. The browser then lazy-loads its data
stack (`loadBrowserRepository`) and tries localStorage, then iTunes through the CORS proxy. Errors are only
written to the console, as the spec requests. The e2e suite covers this path (`browser-fallback.cy.ts`).

### Rendering model

- **Cache Components and Partial Prerendering:** the header and skeletons form a static shell; podcast data
  streams in through `<Suspense>`.
- **Partial Prefetching:** links prefetch one reusable shell per route, so navigation shows the skeleton instantly.
- **Per-page metadata** (`<title>`, description) is generated from the data, which helps SEO and history.
- Dates are formatted with UTC fields, so server and browser render the same string (no hydration mismatch).

Check SSR yourself:

```bash
bun run build && bun run start
curl -s localhost:3000/ | grep -o 'data-testid="podcast-card"' | wc -l     # → 100
curl -s localhost:3000/podcast/1535809341 | grep -o 'Episodes: <!-- -->[0-9]*'
```

## 6. State management: Context API and custom hooks

| Context                 | State                                                     | Consumers                                        |
| ----------------------- | --------------------------------------------------------- | ------------------------------------------------ |
| `NavigationContext`     | `isNavigating`, `startNavigation`, `completeNavigation`   | `AppLink`, `NavigationIndicator`, `RouteReady`   |
| `PodcastCatalogContext` | podcasts, load status, filter text, filtered list         | `PodcastCatalog`                                 |
| `PodcastDetailContext`  | podcast detail and status (one source for 3 components)   | `PodcastSidebar`, `EpisodeList`, `EpisodeDetail` |
| `PodcastStoreContext`   | the data store (dependency injection, swappable in tests) | the providers above                              |

Custom hooks: `useHydratedResource` bridges server data and the browser cache (persist, or cache-first plus
network fallback, with cancellation). `useEpisode` finds an episode in the current podcast. There is also one
hook per context: `useNavigation`, `usePodcastCatalog`, `usePodcastDetail`, `usePodcastStore`.

**Navigation indicator:** App Router has no router events, so the state is explicit. `AppLink` (a wrapper
around `next/link`) and the browser back/forward buttons _start_ a navigation. Each view renders `<RouteReady />`
once its content is on screen, which _completes_ it. A 10 s safety timeout prevents a stuck spinner. The
indicator sits in a fixed-size slot at the right of the header, so it never moves the layout.

## 7. Components

All components are written from scratch: no UI library, no Tailwind, no shadcn. Each folder contains the
component and its CSS module.

| Component                                       | Responsibility                                                                   |
| ----------------------------------------------- | -------------------------------------------------------------------------------- |
| `Header`, `NavigationIndicator`, `Spinner`      | App title link and the top-right navigation indicator                            |
| `AppLink`                                       | The only link component: `next/link` + navigation start                          |
| `PodcastCatalog`                                | Main view: toolbar (`Badge` + `SearchInput`) and `PodcastGrid` of `PodcastCard`s |
| `PodcastDetailLayout`, `PodcastSidebar`         | Two-column layout shared by the podcast and episode views                        |
| `EpisodeList`                                   | Counter + episode table (a table on desktop, stacked rows on mobile)             |
| `EpisodeDetail`, `AudioPlayer`                  | Episode title, sanitized HTML description, native player                         |
| `Card`, `Badge`, `SearchInput`, `StatusMessage` | Reusable primitives (polymorphic `Card` with an `as` prop)                       |
| `Skeleton` (+ variants)                         | Suspense fallbacks that mirror the final layout (no layout shift)                |
| `RouteReady`, `RequestTimeMarker`               | Behaviour-only components: navigation end; explicit request-time rendering       |

**Why this split:** components follow the visual blocks of the design (card, sidebar, table, player), so each
one maps to a box in the mockups. Primitives (`Card`, `Badge`) are reused across views. Data access is never
inside presentational components: they read context, and providers own the data. Server Components
(pages, layouts) fetch data; Client Components handle interaction.

## 8. Styles: CSS from scratch, mobile first

- **Design tokens as CSS custom properties** in `src/app/globals.css`: colours, typography, a 4 px spacing scale,
  radii, shadows, layout sizes and motion. Components only use `var(--token)`, so theming means editing one
  file.
- **CSS Modules** per component: scoped class names, no global leaks, and unused CSS is dropped per route.
- **Mobile first**: base styles target small screens, and only `width >= …` media queries add layout
  (breakpoints 480 / 600 / 768 / 1024 px). Grid: 1 → 2 → 3 → 4 columns. Detail: stacked → sidebar and main side
  by side. Episodes: stacked rows → a real table. ARIA roles keep table semantics when CSS changes `display`.
- Modern CSS: logical properties (`inline-size`, `margin-block`), media query range syntax, `clip-path` for the
  visually hidden pattern, `prefers-reduced-motion`, `:focus-visible`.
- The layout follows the mockups: round covers overlapping the card, a blue counter badge, the sidebar with
  dividers, an italic description, and a striped episode table.

## 9. Lazy loading

| What                                          | How                                                                                                 | Why                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Browser data stack (HTTP, mappers, sanitizer) | `import()` in `loadBrowserRepository` (separate 22 KB chunk)                                        | Only needed if the server failed; never in the initial HTML |
| Podcast images                                | `next/image` with `loading="lazy"`, except the first 4 cards and the sidebar (eager, high priority) | Fast LCP, while the 96 images below the fold load on scroll |
| Audio                                         | `<audio preload="none">`                                                                            | Episode files are tens of MB; downloaded only on play       |
| Route code                                    | Per-route chunks from the App Router + Partial Prefetching of the shells                            | Each view downloads only its own code                       |
| Data per region                               | `<Suspense>` boundaries with skeletons                                                              | Shell first, content streamed in                            |

## 10. Testing

### Unit tests: `bun test` (27 tests, about 20 ms)

As requested, unit tests cover **only the external data fetching layer**: the iTunes adapter, HTTP clients, CORS
proxy, caches and the sanitizer applied to API content. They live next to the code (`src/**/*.test.ts`) and use
in-memory fakes (`test/support`) with fixtures recorded from the real API (`test/fixtures/itunes`).

```ts
it('fetches the top podcasts again when more than a day has passed', async () => {
  await repository.getTopPodcasts();
  now += ONE_DAY_MS + 1;
  await repository.getTopPodcasts();

  expect(inner.getTopPodcasts).toHaveBeenCalledTimes(2);
});
```

| File                              | Covers                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `fetchHttpClient.test.ts`         | JSON parsing, `HttpError` with URL and status, network errors                                         |
| `corsProxyHttpClient.test.ts`     | Target URL encoded behind the proxy                                                                   |
| `itunesPodcastRepository.test.ts` | Endpoints, DTO → domain mapping, description from the top feed, not found, errors, HTML vs plain text |
| `storageCacheStore.test.ts`       | Namespacing, timestamps, 1-day expiry, corrupted entries                                              |
| `cachedPodcastRepository.test.ts` | Cache-first, refetch after one day, no caching of "not found" or failures                             |
| `xssHtmlSanitizer.test.ts`        | Formatting kept; scripts, handlers and `javascript:` URLs removed; safe links                         |

### End-to-end: Cypress (33 tests in 7 specs)

```bash
bun run cypress:install   # first time only
bun run test:e2e          # headless; or test:e2e:open for the UI
```

The app fetches iTunes **on the server**, where `cy.intercept` cannot reach. So `scripts/e2e.ts` starts a
**Bun mock of the iTunes API** (`scripts/mock-itunes-server.ts`), builds the app against it (into `.next-e2e`, so
your `.next` is untouched), starts it in production mode, runs Cypress and stops everything it started.
Results are deterministic and work offline.

| Spec                     | Covers                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `home.cy.ts`             | SSR, list, counter, filter by title and author, empty state, navigation without reload                           |
| `podcast-detail.cy.ts`   | SSR, sidebar, count, rows (title, date, duration), episode link, page title, unknown podcast                     |
| `episode-detail.cy.ts`   | Shared sidebar and its 3 links, title, native player, **HTML interpreted, scripts removed**                      |
| `navigation.cy.ts`       | **Top-right indicator appears and disappears**, title link, clean URLs, back/forward                             |
| `cache.cy.ts`            | localStorage entries, timestamp kept while fresh                                                                 |
| `browser-fallback.cy.ts` | Server fails → browser loads through the proxy; **no request while the copy is < 1 day old**; refetch when stale |
| `responsive.cy.ts`       | 1 / 3 / 4 columns, no horizontal scroll on mobile, sidebar stacked vs side by side                               |

Every test also fails if the app writes to `console.error` (`cypress/support/e2e.ts`), which enforces the
"clean console" criterion. The only exception is the app's own `[podcasts]` failure log, which the spec requires
and which only appears in the tests that simulate an iTunes outage. The suite passes against both `next build`
and `next dev`.

```ts
it('shows an indicator in the top right corner while navigating, then hides it', () => {
  cy.visit('/');
  cy.get(sel.podcastCard).contains('New Rory & MAL').click();
  cy.get(sel.navigationIndicator).should('be.visible'); // + position check
  cy.get(sel.episodeRow).should('have.length.greaterThan', 0);
  cy.get(sel.navigationIndicator).should('not.exist');
});
```

## 11. Code quality: linters, formatter, types, CI

- **ESLint 10** (flat config): `next/core-web-vitals`, `next/typescript`, consistent type imports, `eqeqeq`, no
  stray `console.log`, and `eslint-config-prettier`. It runs with `--max-warnings=0`: **0 errors, 0 warnings**.
- **Architecture enforced by the linter**: `no-restricted-imports` per layer. `core/` cannot import React,
  Next.js or other layers; `infrastructure/` cannot import UI; `ui/` cannot import adapters directly.
- **stylelint** (`stylelint-config-standard`) for CSS Modules, with camelCase class names: 0 problems.
- **Prettier** as the formatter, plus `.editorconfig`.
- **TypeScript strict** with `noUncheckedIndexedAccess`, `noImplicitOverride` and typed routes (`PageProps`,
  `LayoutProps`). No `any` in the app.
- **GitHub Actions** (`.github/workflows/ci.yml`): lint → format → typecheck → unit tests with coverage → e2e,
  with screenshots uploaded on failure. There is also a PR template.

## 12. Git workflow

- **Conventional Commits**: `feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`, `ci:`.
- **Branches**: `main` is always green; work happens on `feat/*`, `fix/*` and `chore/*` branches merged through pull
  requests, with CI required.
- **Tags** at relevant steps, as the test suggests, for example `v0.1.0-setup`, `v0.2.0-main-view`,
  `v0.3.0-podcast-detail`, `v0.4.0-episode-detail`, `v0.5.0-tests`, `v1.0.0`.

## 13. AI-assisted development (`.specs` and skills)

The repository is ready for AI coding agents (Claude Code, Codex, Cursor and similar):

- **`.specs/`**: spec-driven documentation. It holds product requirements with IDs, technical constraints, the
  architecture, acceptance criteria mapped to tests, and the evaluation checklist. Agents (and people) start
  here.
- **`.claude/skills/`**: reusable task playbooks that agents load on demand:
  - `podcaster-feature`: adding a feature through the layers
  - `podcaster-testing`: writing and running unit and e2e tests
  - `podcaster-styling`: CSS and design-token rules
  - `podcaster-quality-gate`: everything to run before a commit or pull request
- **`AGENTS.md`** (and `CLAUDE.md`, which imports it): project rules, commands and guardrails. It keeps the
  block Next.js 16 generates, which points agents to the versioned docs in `node_modules/next/dist/docs`.

## 14. Design decisions and trade-offs

| Decision                                                           | Why / trade-off                                                                                                                                                                                                                 |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16 App Router** instead of a Vite SPA                    | SSR, streaming, per-route code splitting, a minified prod / readable dev build and file routing with clean URLs, all out of the box. Client navigation remains SPA-like (no document reloads).                                  |
| **Fetch on the server** instead of only allorigins                 | Not limited by CORS, much faster, cacheable for all users. The browser keeps a cache and a proxy fallback, so the client storage requirement still holds.                                                                       |
| **Cache Components** (`'use cache'`) instead of `fetch` revalidate | The current Next.js 16 caching model: explicit, typed lifetimes (`cacheLife('podcasts')`).                                                                                                                                      |
| **`xss` (js-xss) sanitizer**                                       | Isomorphic and dependency free, so the same allow-list runs during SSR and in the browser. `sanitize-html` was tried first but depends on `postcss`, which Turbopack externalizes in dev in a way Bun's runtime cannot resolve. |
| **Episode count = `trackCount`**                                   | The spec asks for "the number of episodes the podcast currently has", which is the total (for example 788). The list shows the 20 latest, the limit set in the spec's URL.                                                      |
| **Description from the top feed**                                  | The lookup endpoint has no podcast description; the top 100 feed has it (`summary`). The detail merges both. Podcasts outside the top 100 show no description.                                                                  |
| **Unknown podcast: message, not `notFound()`**                     | The response is already streaming (HTTP 200) when the ID is resolved, so `notFound()` would add nothing. A "Podcast not found" view with `noindex` metadata is rendered instead.                                                |
| **`RequestTimeMarker` on the podcast page**                        | Next 16 requires routes whose metadata depends on the URL to opt in to request-time rendering explicitly. It is cheap: the data is cached.                                                                                      |
| **English UI**                                                     | Matches the mockups ("Filter podcasts...", "Episodes", "Description").                                                                                                                                                          |
| **Fixtures recorded from the real API**                            | Unit and e2e tests are deterministic and offline. One fixture adds an HTML description with a `<script>` to test sanitizing.                                                                                                    |

**Deploying:** any platform that runs Next.js 16 works. On Vercel it needs zero configuration
(`vercel deploy`). On a VPS, run `bun install && bun run build && bun run start` behind a reverse proxy.

## 15. Project structure

```text
.
├── .claude/skills/            # AI agent skills (see §13)
├── .github/                   # CI workflow + PR template
├── .specs/                    # Spec-driven docs: requirements, architecture, acceptance criteria
├── cypress/
│   ├── e2e/                   # 7 specs (33 tests)
│   └── support/               # clean-console guard, commands, selectors
├── docs/                      # The test statement, evaluation guide, screenshots
├── scripts/
│   ├── e2e.ts                 # Bun orchestrator: mock → build → start → Cypress → cleanup
│   └── mock-itunes-server.ts  # Bun.serve double of the iTunes API (+ CORS proxy)
├── src/
│   ├── app/                   # ROUTING: layouts, pages, metadata, Suspense boundaries
│   │   ├── page.tsx                                   # /
│   │   └── podcast/[podcastId]/
│   │       ├── layout.tsx                             # sidebar layout + PodcastDetailProvider
│   │       ├── page.tsx                               # /podcast/{id}
│   │       └── episode/[episodeId]/page.tsx           # /podcast/{id}/episode/{id}
│   ├── config/                # constants, server-only and public env
│   ├── core/                  # DOMAIN: models, ports, pure use cases (no framework)
│   ├── infrastructure/        # ADAPTERS
│   │   ├── http/              #   HttpClient port, fetch adapter, CORS proxy decorator
│   │   ├── itunes/            #   iTunes repository, DTOs, mappers, URLs
│   │   ├── cache/             #   CacheStore port, localStorage/memory stores, cache decorator
│   │   ├── sanitizer/         #   HtmlSanitizer port + allow-list adapter
│   │   ├── server/            #   SSR composition root + 'use cache' queries
│   │   └── browser/           #   browser composition root (lazy) + store facade
│   └── ui/                    # PRESENTATION: components, contexts, hooks, styles
├── test/                      # unit test fixtures and fakes
├── AGENTS.md / CLAUDE.md      # agent instructions
└── next.config.ts             # Cache Components, cache profile, images, distDir
```
