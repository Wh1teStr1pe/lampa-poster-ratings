<h1><img src="../../assets/brand/wordmark.svg" alt="„Ratemify“ programai „Lampa“" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · **LT** · [ES](README.es.md)

Lampa 3.x · Cardify

IMDb, „Kinopoisk“ ir TMDB įvertinimai plakatuose, sraute, filmų bei serialų puslapiuose ir torentų skydelyje.

## Kaip įdiegti

1. Programoje „Lampa“ atverkite **Nustatymai → Plėtiniai**.
2. Įklijuokite **Stable adresą**, pridėkite plėtinį ir paleiskite „Lampa“ iš naujo.
3. Šaltinius pasirinkite skiltyje **Nustatymai → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Norėdami atnaujinti „Ratemify“ kanale „Stable“, paleiskite „Lampa“ iš naujo. Jei plėtinio įraše liko sena nuoroda, prieš paleisdami programą iš naujo pakeiskite ją aukščiau pateikta nuoroda. Nustatymai, podėlyje saugomi įvertinimai ir pasirinktas pavadinimas išliks.

[Kaip įdiegti](https://wh1testr1pe.github.io/ratemify/?lang=lt) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Pakeitimų istorija](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Išbandyti Preview</summary>

Preview pateikiami išbandyti main šakos pakeitimai. Įdiekite tik vieną kanalą.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Jei „GitHub Pages“ nepasiekiama, atsisiųskite ratemify.js iš naujausios Stable laidos.

</details>

## „Ratemify“ programoje „Lampa“

| Gerai įvertinti filmai | Katalogo tinklelis |
| --- | --- |
| ![Gerai įvertinti filmai](../../assets/screenshots/lt/catalog.webp) | ![Katalogo tinklelis](../../assets/screenshots/lt/grid.webp) |

| Filmo puslapis | Puslapis su „Cardify“ |
| --- | --- |
| ![Filmo puslapis](../../assets/screenshots/lt/standard.webp) | ![Puslapis su „Cardify“](../../assets/screenshots/lt/cardify.webp) |

| Srautas | Nustatymai |
| --- | --- |
| ![Srautas](../../assets/screenshots/lt/feed.webp) | ![Nustatymai](../../assets/screenshots/lt/settings.webp) |

## Nustatymai

**Rodyti IMDb · Rodyti Kinopoisk**

Nustatymų kalba atitinka „Lampa“ kalbą (14 kalbų). IMDb ir „Kinopoisk“ galima įjungti atskirai.

**Atnaujinti įvertinimus per CUB**

Gauna trūkstamus ar pasenusius IMDb ir KP įvertinimus. Išjungus naudojami tik „Lampa“ ir vietinio podėlio duomenys.

**Išvalyti įvertinimų podėlį**

Pašalina įvertinimus iš atminties ir saugyklos. Matomų filmų duomenys gali būti įkelti iš karto.

## Trikčių šalinimas

- Trūksta įvertinimo? Patikrinkite šaltinį ir atnaujinimą per CUB. Būtinas galiojantis TMDB ID. CUB gali grąžinti tik vieną įvertinimą. Pirmą kartą įvertinimai gali atsirasti slenkant.
- Kiekvienas ekranas pateikia savo TMDB vidurkį. Bendri tik IMDb ir KP įvertinimai.
- Jei įvertinimai kartojasi, išjunkite kitus įvertinimų plėtinius ir paleiskite „Lampa“ iš naujo.
- Išsamūs rezultatai atnaujinami po septynių dienų, daliniai ir tušti – po vienos dienos. Sutrikus tinklui įvertinimai išlieka, o po penkių minučių galima bandyti dar kartą.
- „Android“ užklausos gali pasiekti CUB tiesiogiai net naudojant TMDB tarpinį serverį.

[Pranešti apie problemą](https://github.com/Wh1teStr1pe/ratemify/issues)

## Kūrimas

Įdiekite Git ir mise, tada klonuokite saugyklą.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Projekto šakniniame aplanke patikrinkite mise.toml ir įdiekite įrankius bei „Git“ įvykių scenarijus.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Papildinio kūrimas prieš naršyklės testus

```sh
bun run build
```

TypeScript tipų patikra

```sh
bun run typecheck
```

Visi testai, įskaitant Chromium

```sh
bun run test
```

Saugyklos patikros

```sh
prek run --all-files
```

[Diagnostikos skaitikliai WebView konsolėje](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Projekto dokumentacija

- [Sauga ir privatūs pranešimai](../../SECURITY.md)
- [Laidos ir versijos](../../docs/delivery.md)
- [Kaip prisidėti](../../AGENTS.md) · [„Git“ įvykių scenarijai](../../docs/architecture/guides/tooling.md)
- [Architektūra](../../ARCHITECTURE.md) · [Podėlis ir užklausų gyvavimo ciklas](../../docs/architecture/guides/threading.md)
- [Bandymai televizoriuje](../../docs/architecture/guides/testing.md)

## Licencija

[MIT](../../LICENSE) · [Trečiųjų šalių pranešimai](../../THIRD_PARTY_NOTICES.md)
