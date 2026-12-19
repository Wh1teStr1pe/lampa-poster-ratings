<h1><img src="assets/brand/wordmark.svg" alt="Ratemify for Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

**EN** · [RU](docs/i18n/README.ru.md) · [UK](docs/i18n/README.uk.md) · [BE](docs/i18n/README.be.md) · [ZH](docs/i18n/README.zh.md) · [PT](docs/i18n/README.pt.md) · [BG](docs/i18n/README.bg.md) · [HE](docs/i18n/README.he.md) · [CS](docs/i18n/README.cs.md) · [RO](docs/i18n/README.ro.md) · [FR](docs/i18n/README.fr.md) · [PL](docs/i18n/README.pl.md) · [LT](docs/i18n/README.lt.md) · [ES](docs/i18n/README.es.md)

Lampa 3.x · Cardify

Compare IMDb, Kinopoisk and TMDB scores on posters, in your feed, on title pages and in the torrent sidebar.

## How to install

1. Open **Settings → Extensions** in Lampa.
2. Paste the **Stable URL**, add the extension and restart Lampa.
3. Choose your sources in **Settings → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Restart Lampa to update Ratemify on the Stable channel. If the extension still uses an old URL, replace it with the URL above before restarting. Your settings, cached ratings and custom name will stay the same.

[Install](https://wh1testr1pe.github.io/ratemify/?lang=en) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Changelog](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Try Preview</summary>

Preview includes tested changes from the main branch. Install only one channel.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

If GitHub Pages is unavailable, download ratemify.js from the latest Stable release.

</details>

## Ratemify in Lampa

| Highly rated films | Full catalog |
| --- | --- |
| ![Highly rated films](assets/screenshots/en/catalog.webp) | ![Full catalog](assets/screenshots/en/grid.webp) |

| Title page | Title page with Cardify |
| --- | --- |
| ![Title page](assets/screenshots/en/standard.webp) | ![Title page with Cardify](assets/screenshots/en/cardify.webp) |

| Feed | Settings |
| --- | --- |
| ![Feed](assets/screenshots/en/feed.webp) | ![Settings](assets/screenshots/en/settings.webp) |

## Settings

**Show IMDb · Show Kinopoisk**

Settings follow the Lampa language (14 supported). Toggle IMDb and Kinopoisk separately.

**Update ratings via CUB**

Fetch missing or outdated IMDb and KP scores. Turn this off to use only Lampa and the local cache.

**Clear cached ratings**

Remove ratings from memory and device storage. Visible titles may reload immediately.

## Troubleshooting

- Missing score? Check the source and CUB settings. A valid TMDB ID is required. CUB may return just one score. On a first visit, scores can appear as you scroll.
- Each view supplies its own TMDB average. Only IMDb and KP are shared across screens.
- If badges appear twice, disable other rating extensions and restart Lampa.
- Complete results refresh after seven days, partial or empty results after one day. After a network failure the plugin keeps known scores and waits five minutes before retrying.
- On Android, requests can reach CUB directly even with a custom TMDB proxy.

[Report a problem](https://github.com/Wh1teStr1pe/ratemify/issues)

## Development

Install Git and mise, then clone the repository.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Review mise.toml in the project root and install the tools and Git hooks.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Build the plugin before browser tests

```sh
bun run build
```

Check TypeScript types

```sh
bun run typecheck
```

Run the full suite including Chromium

```sh
bun run test
```

Run repository checks

```sh
prek run --all-files
```

[Diagnostic counters in the WebView console](docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Project documentation

- [Security policy and private reporting](SECURITY.md)
- [Releases and versioning](docs/delivery.md)
- [Contribution rules](AGENTS.md) · [Git hooks](docs/architecture/guides/tooling.md)
- [Architecture](ARCHITECTURE.md) · [Cache and request lifecycle](docs/architecture/guides/threading.md)
- [Testing on a TV](docs/architecture/guides/testing.md)

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
