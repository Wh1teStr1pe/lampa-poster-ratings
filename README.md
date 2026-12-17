# Lampa Poster Ratings

This Lampa 3.x plugin shows IMDb, Kinopoisk (KP) and TMDB scores on posters, in the feed, on title pages and in the torrent sidebar. It supports the default layout and Cardify.

## Install

1. Open **Settings → Extensions** in Lampa.
2. Add the **Stable** URL below and restart Lampa.

```text
https://wh1testr1pe.github.io/lampa-poster-ratings/poster-ratings.js
```

Keep the Stable URL installed. After a new stable release is published, restart Lampa to load the update. The ratings cache can stay in place. The default Stable name in Extensions follows the interface language on startup. A custom name stays as entered.

Check a movie or series poster. A badge at the top shows the available scores, for example **IMDb 7.5 · KP 7.8 · TMDB 8.2**.

[Installation page](https://wh1testr1pe.github.io/lampa-poster-ratings/) · [Releases](https://github.com/Wh1teStr1pe/lampa-poster-ratings/releases) · [Changelog](https://wh1testr1pe.github.io/lampa-poster-ratings/CHANGELOG.md)

<details>
<summary>Preview and backup URLs</summary>

Install only one URL. **Preview** tracks the latest tested build on `main`.

```text
https://wh1testr1pe.github.io/lampa-poster-ratings/preview/poster-ratings.js
```

If GitHub Pages is unavailable, this **jsDelivr mirror** stays on v1.0.0. The previous jsDelivr URL with `@main` tracks development builds.

```text
https://cdn.jsdelivr.net/gh/Wh1teStr1pe/lampa-poster-ratings@v1.0.0/poster-ratings.js
```

</details>

## Settings

Open **Settings → Ratings**. The menu matches your interface language in all 14 languages supported by Lampa 3.5.3.

| Setting | What it does |
| --- | --- |
| **Show IMDb** | Shows or hides the IMDb score. |
| **Show Kinopoisk** | Shows or hides the KP score. |
| **Update ratings via CUB** | Fetches missing or outdated IMDb and KP scores. Turn this off to use only scores from Lampa and the local cache. |
| **Clear cached ratings** | Removes saved ratings from memory and device storage. Visible titles can load again immediately. |

## Troubleshooting

**A score is missing.** Check the source toggle and **Update ratings via CUB**. Lookups require a valid TMDB ID. Some catalogs omit it, and CUB may return only one score. On a first visit, scores can appear as you scroll.

**The TMDB score differs between screens.** The plugin reads the average supplied by each Lampa view. Only IMDb and KP scores are shared across screens.

**Two badges appear.** Disable other rating extensions such as krajcik Interface Ratings, then restart Lampa.

**Scores look outdated.** The plugin refreshes complete CUB results after seven days and partial or empty results after one day. After a network failure, it keeps known scores and waits five minutes before trying again. To refresh sooner, clear the cache with CUB updates enabled.

**You use a custom TMDB proxy.** The plugin hands requests to Lampa. On Android, Lampa may still contact CUB directly.

## Development

Install Git and [mise](https://mise.jdx.dev/). The project pins its tools, including [prek](https://prek.j178.dev/), in [mise.toml](mise.toml).

### Set up a checkout

```sh
git clone https://github.com/Wh1teStr1pe/lampa-poster-ratings.git
cd lampa-poster-ratings
```

From the repository root, review `mise.toml`, then install the tools, dependencies, Chromium and Git hooks.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

### Build and test

Build `poster-ratings.js` in the repository root before running browser tests.

```sh
bun run build
```

Check TypeScript types.

```sh
bun run typecheck
```

Run the full test suite, including Chromium.

```sh
bun run test
```

Run the repository checks before committing.

```sh
prek run --all-files
```

### Inspect a running plugin

In the WebView DevTools console, read the current page’s [diagnostic counters](docs/architecture/guides/testing.md#local-diagnostics).

```js
window.lampaPosterRatingsMetrics()
```

## Project documentation

- [Security policy and private reporting](SECURITY.md)
- [Release workflow and versioning](docs/delivery.md)
- [Contribution rules](AGENTS.md) and [Git hooks](docs/architecture/guides/tooling.md)
- [Architecture](ARCHITECTURE.md) and [cache and request lifecycle](docs/architecture/guides/threading.md)
- [Testing on a TV](docs/architecture/guides/testing.md)

## License

Lampa Poster Ratings is licensed under the [MIT License](LICENSE). The distributed script includes the license and [third-party notices](THIRD_PARTY_NOTICES.md).
