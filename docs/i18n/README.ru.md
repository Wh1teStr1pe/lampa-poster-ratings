<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify для Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · **RU** · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Сравнивайте оценки IMDb, Кинопоиска и TMDB на постерах, в ленте, в карточке фильма или сериала и на экране «Торренты».

## Как установить

1. Откройте в Lampa **Настройки → Расширения**.
2. Вставьте **ссылку Stable**, добавьте расширение и перезапустите Lampa.
3. Выберите источники в разделе **Настройки → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Чтобы обновить Ratemify на канале Stable, перезапустите Lampa. Если в настройках расширения указана старая ссылка, сначала замените её на ссылку выше. Настройки, кеш оценок и заданное вами имя сохранятся.

[Как установить](https://wh1testr1pe.github.io/ratemify/?lang=ru) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Изменения](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Попробовать Preview</summary>

В Preview попадают проверенные изменения из main. Установите только один канал.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Если GitHub Pages недоступен, скачайте ratemify.js из последнего выпуска Stable.

</details>

## Ratemify в Lampa

| Подборка «С высоким рейтингом» | Весь раздел по кнопке «Ещё» |
| --- | --- |
| ![Подборка «С высоким рейтингом»](../../assets/screenshots/ru/catalog.webp) | ![Весь раздел по кнопке «Ещё»](../../assets/screenshots/ru/grid.webp) |

| Карточка фильма | Карточка с Cardify |
| --- | --- |
| ![Карточка фильма](../../assets/screenshots/ru/standard.webp) | ![Карточка с Cardify](../../assets/screenshots/ru/cardify.webp) |

| Лента | Настройки |
| --- | --- |
| ![Лента](../../assets/screenshots/ru/feed.webp) | ![Настройки](../../assets/screenshots/ru/settings.webp) |

## Настройки

**Показывать IMDb · Показывать Кинопоиск**

Оценки IMDb и Кинопоиска можно включать по отдельности. Меню доступно на 14 языках и использует язык интерфейса Lampa.

**Обновлять рейтинги через CUB**

Плагин запрашивает у CUB недостающие и устаревшие оценки IMDb и Кинопоиска. Если выключить обновление, останутся данные Lampa и локального кеша.

**Очистить кеш рейтингов**

Плагин удалит сохранённые оценки из памяти и хранилища устройства. Для видимых карточек они могут загрузиться снова сразу после очистки.

## Решение проблем

- Нет оценки? Проверьте источник и обновление через CUB. Для запроса нужен идентификатор TMDB. Иногда CUB возвращает только одну оценку. При первом просмотре оценки могут появляться по мере прокрутки.
- Lampa передаёт среднюю оценку TMDB отдельно для каждого экрана. Между экранами переносятся только оценки IMDb и Кинопоиска (KP).
- Если оценки дублируются, отключите другие плагины рейтингов и перезапустите Lampa.
- Полные данные обновляются через семь дней, частичные и пустые — через сутки. При сбое сети известные оценки сохраняются, повторный запрос возможен через пять минут.
- На Android запросы могут идти напрямую в CUB даже при настроенном прокси TMDB.

[Сообщить о проблеме](https://github.com/Wh1teStr1pe/ratemify/issues)

## Разработка

Установите Git и mise, затем клонируйте репозиторий.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

В корне проекта проверьте mise.toml и установите инструменты и хуки Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Сборка плагина перед браузерными тестами

```sh
bun run build
```

Проверка типов TypeScript

```sh
bun run typecheck
```

Все тесты, включая Chromium

```sh
bun run test
```

Проверки репозитория

```sh
prek run --all-files
```

[Диагностические счётчики в консоли WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Документация проекта

- [Безопасность и сообщения об уязвимостях](../../SECURITY.md)
- [Выпуски и версии](../../docs/delivery.md)
- [Правила участия](../../AGENTS.md) · [Хуки Git](../../docs/architecture/guides/tooling.md)
- [Архитектура](../../ARCHITECTURE.md) · [Кеш и жизненный цикл запросов](../../docs/architecture/guides/threading.md)
- [Тестирование на телевизоре](../../docs/architecture/guides/testing.md)

## Лицензия

[MIT](../../LICENSE) · [Сторонние компоненты](../../THIRD_PARTY_NOTICES.md)
