<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify pentru Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · **RO** · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Vezi notele IMDb, Kinopoisk și TMDB pe afișe, în flux, pe paginile filmelor și serialelor și în panoul de torrente.

## Cum se instalează

1. În Lampa, deschide **Setări → Extensii**.
2. Inserează **linkul Stable**, adaugă extensia și repornește Lampa.
3. Alege sursele din **Setări → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Pentru a actualiza Ratemify pe canalul Stable, repornește Lampa. Dacă ai instalat extensia folosind un link vechi, înlocuiește-l mai întâi în înregistrarea existentă cu linkul de mai sus. Setările, evaluările din cache și numele personalizat se păstrează.

[Cum se instalează](https://wh1testr1pe.github.io/ratemify/?lang=ro) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Istoric](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Încearcă Preview</summary>

Preview include modificările testate din ramura main. Instalează un singur canal.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Dacă GitHub Pages nu este disponibil, descarcă ratemify.js din cea mai recentă versiune Stable.

</details>

## Ratemify în Lampa

| Filme apreciate | Grila catalogului |
| --- | --- |
| ![Filme apreciate](../../assets/screenshots/ro/catalog.webp) | ![Grila catalogului](../../assets/screenshots/ro/grid.webp) |

| Pagina filmului | Pagina cu Cardify |
| --- | --- |
| ![Pagina filmului](../../assets/screenshots/ro/standard.webp) | ![Pagina cu Cardify](../../assets/screenshots/ro/cardify.webp) |

| Flux | Setări |
| --- | --- |
| ![Flux](../../assets/screenshots/ro/feed.webp) | ![Setări](../../assets/screenshots/ro/settings.webp) |

## Setări

**Afișează IMDb · Afișează Kinopoisk**

Setările folosesc limba interfeței Lampa (14 limbi). Activează separat IMDb și Kinopoisk.

**Actualizează notele prin CUB**

Obține notele IMDb și KP lipsă sau vechi. Dezactivează pentru a folosi doar datele din Lampa și memoria cache locală.

**Golește memoria cache a notelor**

Șterge notele din memorie și de pe dispozitiv. Titlurile vizibile pot reîncărca notele imediat.

## Depanare

- Lipsește o notă? Verifică sursa și actualizarea prin CUB. Ai nevoie de un ID TMDB valid. CUB poate furniza o singură notă. La prima vizită, notele pot apărea în timpul derulării.
- Fiecare ecran furnizează propria medie TMDB. Numai IMDb și KP sunt comune.
- Dacă notele apar de două ori, dezactivează celelalte extensii de evaluare și repornește Lampa.
- Datele complete se actualizează după șapte zile, cele parțiale sau goale după o zi. La erori de rețea, notele se păstrează și se poate reîncerca după cinci minute.
- Pe Android, cererile pot ajunge direct la CUB chiar și cu un proxy TMDB.

[Raportează o problemă](https://github.com/Wh1teStr1pe/ratemify/issues)

## Dezvoltare

Instalează Git și mise, apoi clonează depozitul.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Verifică mise.toml în directorul rădăcină și instalează instrumentele și hook-urile Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Compilare înainte de testele în browser

```sh
bun run build
```

Verificarea tipurilor TypeScript

```sh
bun run typecheck
```

Toate testele, inclusiv Chromium

```sh
bun run test
```

Verificări ale depozitului

```sh
prek run --all-files
```

[Contoare de diagnostic în consola WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Documentația proiectului

- [Securitate și raportare privată](../../SECURITY.md)
- [Lansări și versiuni](../../docs/delivery.md)
- [Contribuții](../../AGENTS.md) · [Hook-uri Git](../../docs/architecture/guides/tooling.md)
- [Arhitectură](../../ARCHITECTURE.md) · [Cache și ciclul cererilor](../../docs/architecture/guides/threading.md)
- [Testare pe televizor](../../docs/architecture/guides/testing.md)

## Licență

[MIT](../../LICENSE) · [Notificări de la terți](../../THIRD_PARTY_NOTICES.md)
