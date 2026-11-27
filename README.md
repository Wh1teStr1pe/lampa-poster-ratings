# Lampa Poster Ratings

A Lampa 3.x plugin that shows IMDb and Kinopoisk ratings on movie and series posters.

## Installation

Host `poster-ratings.js` over HTTPS and add its direct URL in **Settings → Extensions**. Restart Lampa. If you previously used krajcik Interface Ratings, disable it to avoid duplicate badges.

In **Settings → Poster ratings**, you can toggle IMDb, Kinopoisk and retrieval of missing ratings through CUB independently.

## Data sources

The plugin first reads ratings from the card. For visible CUB and TMDB cards on the active screen, it requests missing ratings through CUB. Duplicate cards share one request. Up to two requests run concurrently.

The current standalone plugin caches successful responses, including empty results, in IndexedDB for seven days. A temporary error allows another attempt after five minutes.

## Development

See the [layer guide](docs/architecture/guides/layers.md) and the [import checks and setup instructions](docs/architecture/guides/checks.md).
