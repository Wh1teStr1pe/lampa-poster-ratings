<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify pro Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · **CS** · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Porovnejte hodnocení IMDb, Kinopoisk a TMDB na plakátech, v kanálu, v detailech titulů a na panelu torrentů.

## Postup instalace

1. V aplikaci Lampa otevřete **Nastavení → Rozšíření**.
2. Vložte **adresu Stable**, přidejte rozšíření a restartujte aplikaci Lampa.
3. Zdroje vyberte v **Nastavení → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Chcete-li aktualizovat Ratemify na kanálu Stable, restartujte aplikaci Lampa. Pokud jste rozšíření nainstalovali pomocí starého odkazu, nejprve ho ve stávající položce nahraďte odkazem výše. Nastavení, mezipaměť hodnocení i vlastní název zůstanou zachovány.

[Postup instalace](https://wh1testr1pe.github.io/ratemify/?lang=cs) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Přehled změn](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Vyzkoušet Preview</summary>

Preview obsahuje otestované změny z větve main. Nainstalujte jen jeden kanál.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Pokud GitHub Pages není dostupný, stáhněte ratemify.js z posledního vydání Stable.

</details>

## Ratemify v aplikaci Lampa

| Vysoce hodnocené filmy | Mřížka katalogu |
| --- | --- |
| ![Vysoce hodnocené filmy](../../assets/screenshots/cs/catalog.webp) | ![Mřížka katalogu](../../assets/screenshots/cs/grid.webp) |

| Detail filmu | Detail s Cardify |
| --- | --- |
| ![Detail filmu](../../assets/screenshots/cs/standard.webp) | ![Detail s Cardify](../../assets/screenshots/cs/cardify.webp) |

| Kanál | Nastavení |
| --- | --- |
| ![Kanál](../../assets/screenshots/cs/feed.webp) | ![Nastavení](../../assets/screenshots/cs/settings.webp) |

## Nastavení

**Zobrazit IMDb · Zobrazit Kinopoisk**

Nastavení používá jazyk aplikace Lampa (14 jazyků). IMDb a Kinopoisk lze zapnout samostatně.

**Aktualizovat hodnocení přes CUB**

Načte chybějící či zastaralá hodnocení IMDb a KP. Po vypnutí se použijí jen data aplikace a místní mezipaměť.

**Vymazat mezipaměť hodnocení**

Odstraní hodnocení z paměti i úložiště. Viditelné tituly je mohou ihned načíst znovu.

## Řešení problémů

- Chybí hodnocení? Zkontrolujte zdroj a aktualizaci přes CUB. Je nutné platné ID TMDB. CUB může vrátit jen jedno hodnocení. Poprvé se mohou hodnocení objevovat při posouvání.
- Každá obrazovka poskytuje vlastní průměr TMDB. Sdílí se jen IMDb a KP.
- Při zdvojení vypněte ostatní rozšíření pro hodnocení a restartujte aplikaci.
- Úplná data se obnoví po sedmi dnech, částečná či prázdná po dni. Při chybě sítě se hodnocení zachovají a další pokus je možný za pět minut.
- Na Androidu mohou požadavky mířit přímo na CUB i s proxy TMDB.

[Nahlásit problém](https://github.com/Wh1teStr1pe/ratemify/issues)

## Vývoj

Nainstalujte Git a mise a naklonujte repozitář.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

V kořenové složce zkontrolujte mise.toml a nainstalujte nástroje a hooky Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Sestavení před testy v prohlížeči

```sh
bun run build
```

Kontrola typů TypeScript

```sh
bun run typecheck
```

Všechny testy včetně Chromia

```sh
bun run test
```

Kontroly repozitáře

```sh
prek run --all-files
```

[Diagnostická počítadla v konzoli WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Dokumentace projektu

- [Bezpečnost a soukromá hlášení](../../SECURITY.md)
- [Vydání a verze](../../docs/delivery.md)
- [Jak přispět](../../AGENTS.md) · [Hooky v Gitu](../../docs/architecture/guides/tooling.md)
- [Architektura](../../ARCHITECTURE.md) · [Mezipaměť a životní cyklus požadavků](../../docs/architecture/guides/threading.md)
- [Testy na TV](../../docs/architecture/guides/testing.md)

## Licence

[MIT](../../LICENSE) · [Oznámení třetích stran](../../THIRD_PARTY_NOTICES.md)
