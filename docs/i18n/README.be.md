<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify для Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · **BE** · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Ацэнкі IMDb, Кінапошука і TMDB на постарах, у стужцы, у картках фільмаў і серыялаў і на экране торэнтаў.

## Як усталяваць

1. У Lampa выберыце **Налады → Пашырэння**.
2. Устаўце **спасылку Stable**, дадайце пашырэнне і перазапусціце Lampa.
3. Выберыце крыніцы ў раздзеле **Налады → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Каб абнавіць Ratemify на канале Stable, перазапусціце Lampa. Калі пашырэнне ўсталявана па старой спасылцы, спачатку замяніце яе ў наяўным запісе на спасылку вышэй. Налады, кэш ацэнак і выбраная вамі назва захаваюцца.

[Як усталяваць](https://wh1testr1pe.github.io/ratemify/?lang=be) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Гісторыя змен](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Паспрабаваць Preview</summary>

Preview змяшчае правераныя змены з main. Усталюйце толькі адзін канал.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Калі GitHub Pages недаступны, спампуйце ratemify.js з апошняга выпуску Stable.

</details>

## Ratemify у Lampa

| З высокім рэйтынгам | Сетка каталога |
| --- | --- |
| ![З высокім рэйтынгам](../../assets/screenshots/be/catalog.webp) | ![Сетка каталога](../../assets/screenshots/be/grid.webp) |

| Картка фільма | Картка з Cardify |
| --- | --- |
| ![Картка фільма](../../assets/screenshots/be/standard.webp) | ![Картка з Cardify](../../assets/screenshots/be/cardify.webp) |

| Стужка | Налады |
| --- | --- |
| ![Стужка](../../assets/screenshots/be/feed.webp) | ![Налады](../../assets/screenshots/be/settings.webp) |

## Налады

**Паказваць IMDb · Паказваць Кінапошук**

Налады паказваюцца на мове Lampa (14 моў). Ацэнкі IMDb і Кінапошука можна ўключаць асобна.

**Абнаўляць рэйтынгі праз CUB**

Загружае адсутныя ці састарэлыя ацэнкі IMDb і KP. Адключыце, каб выкарыстоўваць толькі даныя Lampa і лакальны кэш.

**Ачысціць кэш рэйтынгаў**

Выдаляе ацэнкі з памяці і сховішча. Для бачных картак яны могуць загрузіцца адразу.

## Вырашэнне праблем

- Няма ацэнкі? Праверце крыніцу і абнаўленне праз CUB. Патрэбны ідэнтыфікатар TMDB. CUB можа вярнуць адну ацэнку. Спачатку ацэнкі могуць з’яўляцца падчас пракруткі.
- Кожны экран перадае сваё сярэдняе значэнне TMDB. Агульныя толькі ацэнкі IMDb і KP.
- Калі ацэнкі паўтараюцца, адключыце іншыя пашырэнні рэйтынгаў і перазапусціце Lampa.
- Поўныя даныя абнаўляюцца праз сем дзён, частковыя ці пустыя — праз суткі. Пасля сеткавай памылкі ацэнкі захоўваюцца, паўторны запыт магчымы праз пяць хвілін.
- На Android запыты могуць ісці наўпрост у CUB нават з проксі TMDB.

[Паведаміць пра праблему](https://github.com/Wh1teStr1pe/ratemify/issues)

## Распрацоўка

Усталюйце Git і mise, затым клануйце рэпазіторый.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Праверце mise.toml у корані праекта і ўсталюйце інструменты ды хукі Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Зборка перад тэстамі ў браўзеры

```sh
bun run build
```

Праверка тыпаў TypeScript

```sh
bun run typecheck
```

Усе тэсты, у тым ліку Chromium

```sh
bun run test
```

Праверкі рэпазіторыя

```sh
prek run --all-files
```

[Дыягнастычныя лічыльнікі ў кансолі WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Дакументацыя праекта

- [Бяспека і прыватныя паведамленні](../../SECURITY.md)
- [Выпускі і версіі](../../docs/delivery.md)
- [Правілы ўдзелу](../../AGENTS.md) · [Хукі Git](../../docs/architecture/guides/tooling.md)
- [Архітэктура](../../ARCHITECTURE.md) · [Кэш і жыццёвы цыкл запытаў](../../docs/architecture/guides/threading.md)
- [Праверка на тэлевізары](../../docs/architecture/guides/testing.md)

## Ліцэнзія

[MIT](../../LICENSE) · [Староннія кампаненты](../../THIRD_PARTY_NOTICES.md)
