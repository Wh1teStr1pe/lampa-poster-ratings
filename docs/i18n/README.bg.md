<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify за Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · **BG** · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Оценки от IMDb, Кинопоиск и TMDB на плакатите, в лентата, в страниците на филмите и сериалите и в панела за торенти.

## Как да инсталирате

1. В Lampa отворете **Настройки → Разширения**.
2. Поставете **адреса на Stable**, добавете разширението и рестартирайте Lampa.
3. Изберете източници в **Настройки → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

За да обновите Ratemify в канала Stable, рестартирайте Lampa. Ако сте инсталирали разширението чрез стара връзка, първо я заменете в съществуващия запис с връзката по-горе. Настройките, кешът с оценки и избраното от вас име ще се запазят.

[Как да инсталирате](https://wh1testr1pe.github.io/ratemify/?lang=bg) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Промени](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Изпробвайте Preview</summary>

Preview съдържа тестваните промени от main. Инсталирайте само един канал.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Ако GitHub Pages не е достъпен, изтеглете ratemify.js от последната версия Stable.

</details>

## Ratemify в Lampa

| Филми с висок рейтинг | Решетка на каталога |
| --- | --- |
| ![Филми с висок рейтинг](../../assets/screenshots/bg/catalog.webp) | ![Решетка на каталога](../../assets/screenshots/bg/grid.webp) |

| Страница на филма | Страница с Cardify |
| --- | --- |
| ![Страница на филма](../../assets/screenshots/bg/standard.webp) | ![Страница с Cardify](../../assets/screenshots/bg/cardify.webp) |

| Лента | Настройки |
| --- | --- |
| ![Лента](../../assets/screenshots/bg/feed.webp) | ![Настройки](../../assets/screenshots/bg/settings.webp) |

## Настройки

**Показвай IMDb · Показвай Кинопоиск**

Настройките следват езика на Lampa (14 езика). Включвайте IMDb и Кинопоиск поотделно.

**Обновяване на оценките чрез CUB**

Зарежда липсващи или остарели оценки от IMDb и KP. Изключете опцията, за да използвате само данните от Lampa и локалния кеш.

**Изчистване на кеша с оценки**

Премахва оценките от паметта и хранилището. За видимите заглавия те може да се заредят веднага.

## Отстраняване на проблеми

- Липсва оценка? Проверете източника и обновяването чрез CUB. Нужен е валиден TMDB ID. CUB може да върне само една оценка. При първо посещение оценките може да се появят при превъртане.
- Всеки екран подава своя средна оценка от TMDB. Споделят се само IMDb и KP.
- При дублиране изключете другите разширения за оценки и рестартирайте Lampa.
- Пълните данни се обновяват след седем дни, частичните и празните след ден. При мрежова грешка данните се запазват и може да се опита пак след пет минути.
- При Android заявките може да стигнат директно до CUB дори с прокси за TMDB.

[Съобщете за проблем](https://github.com/Wh1teStr1pe/ratemify/issues)

## Разработка

Инсталирайте Git и mise и клонирайте хранилището.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Проверете mise.toml в корена на проекта и инсталирайте инструментите и Git куките.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Компилиране преди тестове в браузър

```sh
bun run build
```

Проверка на типовете в TypeScript

```sh
bun run typecheck
```

Всички тестове, включително Chromium

```sh
bun run test
```

Проверки на хранилището

```sh
prek run --all-files
```

[Диагностични броячи в конзолата на WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Документация

- [Сигурност и поверителни сигнали](../../SECURITY.md)
- [Издания и версии](../../docs/delivery.md)
- [Правила за участие](../../AGENTS.md) · [Куки на Git](../../docs/architecture/guides/tooling.md)
- [Архитектура](../../ARCHITECTURE.md) · [Кеш и жизнен цикъл на заявките](../../docs/architecture/guides/threading.md)
- [Тестове на телевизор](../../docs/architecture/guides/testing.md)

## Лиценз

[MIT](../../LICENSE) · [Компоненти на трети страни](../../THIRD_PARTY_NOTICES.md)
