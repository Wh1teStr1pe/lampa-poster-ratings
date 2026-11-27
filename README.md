# Lampa Poster Ratings

A Lampa 3.x plugin that shows IMDb and Kinopoisk ratings on movie and series posters.

On the full details page, the default theme replaces native scores when an enabled rating is available. Cardify shows the same ratings next to the age classification on the right. Both views share the poster cache and settings.

## Installation

Host `poster-ratings.js` over HTTPS and add its direct URL in **Settings → Extensions**. Restart Lampa. If you previously used krajcik Interface Ratings, disable it to avoid duplicate badges.

In **Settings → Poster ratings**, you can toggle IMDb, Kinopoisk and retrieval of missing ratings through CUB independently.

## Data sources

The plugin first reads ratings from the card. For visible CUB and TMDB cards on the active screen, it requests missing ratings through CUB. Duplicate cards share one request. Up to two requests run concurrently.

Complete results stay fresh for seven days. Missing or partial results become eligible for refresh after one day. A failed request preserves known scores and delays another attempt for five minutes. Refresh starts after a poster has been visible for 300 ms. Cached scores remain available while the plugin refreshes them. Settings include a cache reset.

## Development

Install dependencies with `bun install --frozen-lockfile` and the test browser with `bunx playwright-core install chromium`. Run `bun run typecheck`, `bun run build`, then `bun test`. The browser tests load the built `poster-ratings.js`.

See the [architecture map](ARCHITECTURE.md), the [layer guide](docs/architecture/guides/layers.md) and the [import checks and setup instructions](docs/architecture/guides/checks.md).
