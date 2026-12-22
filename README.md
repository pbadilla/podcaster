# Podcaster

A mini app to browse and listen to the **top 100 music podcasts** on Apple Podcasts.

**Stack:** Next.js 16 (App Router, SSR) · React 19 · TypeScript · Context API · CSS Modules · Bun · Cypress

| Main view                                       | Podcast detail                                          | Episode detail                                          |
| ----------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------- |
| ![Main view](docs/screenshots/home-desktop.png) | ![Podcast detail](docs/screenshots/podcast-desktop.png) | ![Episode detail](docs/screenshots/episode-desktop.png) |

## Getting started

You need [Bun](https://bun.sh) 1.4 or later. Node.js is not required.

```bash
bun install
bun run dev      # development: unminified, with source maps
bun run build    # production: minified and concatenated
bun run start    # serve the production build
```

Open <http://localhost:3000>.

| Command            | What it does                                 |
| ------------------ | -------------------------------------------- |
| `bun run check`    | Lint, format check, typecheck and unit tests |
| `bun test`         | Unit tests                                   |
| `bun run test:e2e` | Cypress against a mock iTunes API (headless) |
| `bun run lint:fix` | Fix lint problems                            |
| `bun run format`   | Format the code with Prettier                |

Run `bun run cypress:install` once before the first e2e run.

**Environment variables (optional).** Copy `.env.example` to `.env.local` to change them:

- `ITUNES_API_URL`: iTunes API base URL used on the server. Defaults to `https://itunes.apple.com`.
- `NEXT_PUBLIC_CORS_PROXY_URL`: CORS proxy the browser uses only as a fallback. Defaults to allorigins.

## Features

- **Main view:** top 100 podcasts with an instant filter by title or author.
- **Podcast detail:** sidebar with image, title, author and description, plus the episode count and list.
- **Episode detail:** the same sidebar, the episode's description as HTML (sanitized) and a native audio player.
- **Single-page navigation** with clean URLs and an indicator in the header while a page loads.
- **One-day cache** of the podcast list and each podcast's detail, both in the browser and on the server.
- **Responsive**, mobile-first design.
- **Clean console:** errors are logged, and every e2e test fails if the app calls `console.error`.

## Architecture

Layered (hexagonal-lite): dependencies point inwards, and the domain knows nothing about React, Next.js or
iTunes. ESLint enforces these boundaries.

```text
app/             Routing (Next.js): pages, layouts, metadata
ui/              React: components, contexts, custom hooks, CSS Modules
infrastructure/  Adapters: iTunes API, HTTP, caches, HTML sanitizer
core/            Domain: models, repository port, pure use cases
```

- **Data** is fetched on the server (no CORS limits, cached for all users). The browser keeps its own cache and
  falls back to a CORS proxy.
- **State** lives in React contexts (`NavigationContext`, `PodcastCatalogContext`, `PodcastDetailContext`), each
  with its own hook.
- **Styles** are written from scratch: design tokens as CSS custom properties in `src/app/globals.css`, and one
  CSS Module per component.

## Testing

- **Unit tests** (`bun test`, 27 tests) cover the data layer: the iTunes adapter, HTTP clients, caches and
  the sanitizer.
- **End-to-end tests** (Cypress, 33 tests in 7 specs) run the production build against a mock iTunes API, so
  they work offline and give the same results every time.
- **CI** (GitHub Actions) runs lint, format, typecheck, unit and e2e tests on every push and pull request.

## Design decisions

- **Next.js instead of a Vite SPA:** SSR, code splitting per route and clean URLs out of the box, while
  navigation still works like an SPA.
- **Episode count shows the total** (`trackCount`); the list shows the 20 latest episodes.
- **Podcast description comes from the top 100 feed**, because the lookup endpoint doesn't return one.
- **`xss` as the HTML sanitizer**: the same allow-list runs on the server and in the browser.

## Project structure

- **`src/`**: the application
  - **`app/`**: routes and layouts
    - `/`: main view
    - `/podcast/[podcastId]`: podcast detail
    - `/podcast/[podcastId]/episode/[episodeId]`: episode detail
  - **`config/`**: constants and environment
  - **`core/`**: domain models and use cases
  - **`infrastructure/`**: iTunes, HTTP, cache and sanitizer adapters
  - **`ui/`**: components, contexts and hooks
- **`cypress/`**: end-to-end specs and support files
- **`scripts/`**: e2e runner and mock iTunes server
- **`test/`**: unit test fixtures
- **`.specs/`**: requirements, architecture and acceptance criteria
