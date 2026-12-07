# Lampa Poster Ratings

A Lampa 3.x plugin that shows IMDb and Kinopoisk ratings on movie and series posters.

On the full details page, the default theme replaces native scores when an enabled rating is available. Cardify shows the same ratings next to the age classification on the right. Both views share the poster cache and settings.

## Installation

Host `poster-ratings.js` over HTTPS and add its direct URL in **Settings → Extensions**. Restart Lampa. If you previously used krajcik Interface Ratings, disable it to avoid duplicate badges.

In **Settings → Poster ratings**, you can toggle IMDb, Kinopoisk and retrieval and refresh of ratings through CUB independently.

## Data sources

The plugin first reads ratings from the card. For visible titles on the active screen, it can retrieve missing scores through CUB using a valid TMDB ID. The request matches the detail query that Lampa sends in your TMDB language, because CUB adds IMDb and Kinopoisk scores only to that query. If CUB omits a score, the plugin keeps the score it already knows. A foreign catalog must supply an explicit `tmdb_id`; CUB, TMDB and unlabelled cards can use their own ID. Duplicate cards share one request. Up to two requests run concurrently.

Ratings from cards with a valid media key are shared across rows and restarts. The cache holds about 1,000 titles in memory, plus those visible on screen, and up to 10,000 in IndexedDB. Reopening a poster preserves its existing refresh deadline.

Complete results stay fresh for seven days. Missing or partial results become eligible for refresh after one day. A failed request preserves known scores and their original freshness deadline, and delays another attempt for five minutes. Refresh starts after a poster has been visible for 300 ms. Cached scores remain available while the plugin refreshes them. Settings include a cache reset.

## Development

Bun is pinned to 1.3.10. With mise, run `mise trust` and `mise install`. Install dependencies with `bun install --frozen-lockfile`, the test browser with `bunx playwright-core install chromium`, and the Git hooks with `prek install`. Run `bun run typecheck`, `bun run build`, then `bun run test`. The browser tests load the built `poster-ratings.js`. See the [toolchain guide](docs/architecture/guides/tooling.md) for what each hook checks.

Start with the [architecture map](ARCHITECTURE.md). The [architecture index](docs/architecture/README.md) links to the implementation guides, migration references and decision log.
