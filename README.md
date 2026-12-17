# Lampa Poster Ratings

A Lampa 3.x plugin that shows IMDb, Kinopoisk and TMDB ratings in one badge on movie and series posters.

The poster badge uses the card's TMDB average when available. Ratings stay centered at the top, with Lampa's playback icons and TV label below. Reaction counts remain visible.

Movie and series details use Lampa's own score layout, with separate TMDB, IMDB and KP values. In Cardify they appear to the right of the fire reaction, before the age classification and status. Feed entries show the same three score blocks after the timeline icon and before the category label. The original title, year and countries stay in their usual locations. All views share the IMDb and Kinopoisk cache and settings. The TMDB average comes from each view and may differ between the catalog and details. Inline scores next to the year in a feed entry are display-only fallbacks.

## Installation

Host `poster-ratings.js` over HTTPS and add its direct URL in **Settings → Extensions**. Restart Lampa. If you previously used krajcik Interface Ratings, disable it to avoid duplicate badges.

In **Settings → Ratings**, you can toggle **Show IMDb**, **Show Kinopoisk** and **Update ratings via CUB** independently. The menu and cache error message follow all 14 interface languages in Lampa 3.5.3, with English as the fallback.

## Data sources

The plugin first reads ratings from the card. On the active screen, it can retrieve missing scores through CUB using a valid TMDB ID. The request matches the detail query that Lampa sends in your TMDB language, because CUB adds IMDb and Kinopoisk scores only to that query. If CUB omits a score, the plugin keeps the score it already knows. A foreign catalog must supply an explicit `tmdb_id`; CUB, TMDB and unlabelled cards can use their own ID. Duplicate cards share one request. Up to two lookups run concurrently. The queue gives priority to the open title and visible posters while reserving turns for background work.

On compatible devices the plugin uses cancellable browser requests. An active custom TMDB API proxy, missing browser support or a blocked direct route selects Lampa's native transport automatically. A connection failure switches to Lampa temporarily. After 30 seconds the next eligible request tests the direct route. Repeated failures increase the pause up to five minutes. The plugin does not repeat HTTP errors, timeouts or cancellations through another route. A custom TMDB proxy selects the host transport. Lampa on Android may still send CUB traffic directly. The plugin never forwards the CUB API key to the configured proxy itself.

Ratings from cards with a valid media key are shared across rows and restarts. The cache holds about 1,000 titles in memory, plus those visible on screen, and up to 10,000 in IndexedDB. Reopening a poster preserves its existing refresh deadline. If storage is temporarily unreadable, scores stay in memory until a later observation can merge them with the stored record. Visible copies of a title share updates.

Complete results stay fresh for seven days. Missing or partial results become eligible for refresh after one day. Ordinary failures preserve known scores and their original freshness deadline, and delay another attempt for five minutes. A rate limit pauses CUB across titles. The plugin respects an accessible Retry-After header and uses a bounded delay with jitter otherwise. A waiting poster can recover once without being reopened. Catalog rows and grids draw scores from the card and memory on insertion. Nearby posters start background lookups after 300 ms. The focused row also preloads titles to the right up to More. Cached scores remain available while the plugin refreshes them. Settings include a cache reset.

Opening the feed starts adaptive background loading across the response, including later pages. After eight consecutive unproductive results, the plugin samples distant titles and resumes skipped work when a probe adds a requested score. When lists change faster than the first useful answer arrives, the next list starts with two background workers. The first useful result restores the normal four. Visible posters and open details remain eligible. The feed can be used immediately. Mounted entries draw their ratings before scrolling. Missing scores may still arrive after the initial render on a cold cache. Leaving the feed drops its subscriptions. Direct requests stop when the last subscriber leaves. Native requests may continue until completion or timeout.

## Local diagnostics

In WebView DevTools, call `window.lampaPosterRatingsMetrics()` for a read-only snapshot of this page. Missing counters are zero. Divide `firstScoreMs` or `queueMs` by the corresponding sample count to obtain the mean in milliseconds. The first score measures delivery of an IMDb or Kinopoisk value to the view. Queue time ends when the lookup starts. Physical transport counters include native handoffs. No metrics leave the device.

Use `sourceProbes` for retries after throttling, `routeProbes` for direct route recovery and `prefetchProbes` for sampled distant titles. These replace the old combined `probes` counter. `backgroundUseful` counts fresh results that change a selected score. `backgroundViewed` counts the first subsequent foreground display per such key in the same live list. Divide the latter by the former only when the denominator is positive. This measures subsequent display opportunities within the batch, not viewing time or displays after leaving the list.

## Development

Bun is pinned to 1.3.10 and Gitleaks to 8.30.1. With mise, run `mise trust` and `mise install`. Install dependencies with `bun install --frozen-lockfile`, the test browser with `bunx playwright-core install chromium`, and the Git hooks with `prek install`. Run `bun run typecheck`, `bun run build`, then `bun run test`. The browser tests load the built `poster-ratings.js`. See the [toolchain guide](docs/architecture/guides/tooling.md) for what each hook checks.

Gitleaks scans staged changes before a commit and the history of HEAD, local branches and tags before a push. Findings include the file and rule with the secret redacted. See the [secret checks](docs/architecture/guides/tooling.md#secret-checks) for manual commands.

Start with the [architecture map](ARCHITECTURE.md). The [architecture index](docs/architecture/README.md) links to the implementation guides, migration references and decision log.
