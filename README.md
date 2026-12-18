<h1><img src="assets/brand/wordmark.svg" alt="Ratemify for Lampa" width="290"></h1>

This Lampa 3.x plugin shows IMDb, Kinopoisk (KP) and TMDB scores on posters, in the feed, on title pages and in the torrent sidebar. It supports the default layout and Cardify.

## Install

1. Open **Settings → Extensions** in Lampa.
2. Add the **Stable** URL below. If you already use Lampa Poster Ratings, edit its URL instead of installing a second copy.
3. Restart Lampa. Your settings and cached scores stay on the device.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Look for **Ratemify** in Extensions. Custom names stay unchanged. Restart Lampa to pick up future Stable releases.

Check a movie or series poster. A badge at the top shows the available scores, for example **IMDb 7.5 · KP 7.8 · TMDB 8.2**.

[Installation page](https://wh1testr1pe.github.io/ratemify/) · [Latest Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Changelog](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Preview and backup download</summary>

Install only one channel. **Ratemify Preview** tracks the latest tested build on `main`.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

If GitHub Pages is unavailable, download `ratemify.js` from the [latest Stable release](https://github.com/Wh1teStr1pe/ratemify/releases/latest).

</details>

## Settings

Open **Settings → Ratemify**. Controls and notifications follow your Lampa interface language (14 supported).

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
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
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

Build `ratemify.js` in the repository root before running browser tests.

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
window.ratemifyMetrics()
```

## Project documentation

- [Security policy and private reporting](SECURITY.md)
- [Release workflow and versioning](docs/delivery.md)
- [Contribution rules](AGENTS.md) and [Git hooks](docs/architecture/guides/tooling.md)
- [Architecture](ARCHITECTURE.md) and [cache and request lifecycle](docs/architecture/guides/threading.md)
- [Testing on a TV](docs/architecture/guides/testing.md)

## License

Ratemify is licensed under the [MIT License](LICENSE). The distributed script includes the license and [third-party notices](THIRD_PARTY_NOTICES.md).
