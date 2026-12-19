<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify для Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · **UK** · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Оцінки IMDb, Кінопошуку й TMDB на постерах, у стрічці, у картках фільмів і серіалів та на екрані торентів.

## Як установити

1. Відкрийте в Lampa **Налаштування → Розширення**.
2. Вставте **посилання Stable**, додайте розширення й перезапустіть Lampa.
3. Виберіть джерела в розділі **Налаштування → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Щоб оновити Ratemify на каналі Stable, перезапустіть Lampa. Якщо розширення встановлено за старим посиланням, спочатку замініть його в наявному записі на посилання вище. Налаштування, кеш оцінок і вибрана вами назва збережуться.

[Як установити](https://wh1testr1pe.github.io/ratemify/?lang=uk) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Історія змін](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Спробувати Preview</summary>

Preview містить перевірені зміни з main. Установіть лише один канал.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Якщо GitHub Pages недоступний, завантажте ratemify.js з останнього випуску Stable.

</details>

## Ratemify у Lampa

| З високим рейтингом | Сітка каталогу |
| --- | --- |
| ![З високим рейтингом](../../assets/screenshots/uk/catalog.webp) | ![Сітка каталогу](../../assets/screenshots/uk/grid.webp) |

| Картка фільму | Картка з Cardify |
| --- | --- |
| ![Картка фільму](../../assets/screenshots/uk/standard.webp) | ![Картка з Cardify](../../assets/screenshots/uk/cardify.webp) |

| Стрічка | Налаштування |
| --- | --- |
| ![Стрічка](../../assets/screenshots/uk/feed.webp) | ![Налаштування](../../assets/screenshots/uk/settings.webp) |

## Налаштування

**Показувати IMDb · Показувати Кінопошук**

Налаштування доступні 14 мовами й відповідають мові Lampa. Оцінки IMDb і Кінопошуку можна вмикати окремо.

**Оновлювати рейтинги через CUB**

Завантажує відсутні або застарілі оцінки IMDb і KP. Вимкніть, щоб використовувати лише дані Lampa та локальний кеш.

**Очистити кеш рейтингів**

Видаляє оцінки з пам’яті та сховища. Для видимих карток вони можуть одразу завантажитися знову.

## Вирішення проблем

- Немає оцінки? Перевірте джерело та оновлення через CUB. Потрібен ідентифікатор TMDB. CUB може повернути лише одну оцінку. Спочатку оцінки можуть з’являтися під час прокручування.
- Кожен екран передає власне середнє значення TMDB. Спільними є лише оцінки IMDb і KP.
- Якщо оцінки дублюються, вимкніть інші плагіни рейтингів і перезапустіть Lampa.
- Повні дані оновлюються через сім днів, часткові й порожні — через добу. Після збою мережі оцінки зберігаються, повторний запит можливий через п’ять хвилин.
- На Android запити можуть надходити до CUB напряму навіть із проксі TMDB.

[Повідомити про проблему](https://github.com/Wh1teStr1pe/ratemify/issues)

## Розробка

Встановіть Git і mise та клонуйте репозиторій.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Перевірте mise.toml у корені проєкту та встановіть інструменти й хуки Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Збірка плагіна перед тестами в браузері

```sh
bun run build
```

Перевірка типів TypeScript

```sh
bun run typecheck
```

Усі тести, включно з Chromium

```sh
bun run test
```

Перевірки репозиторію

```sh
prek run --all-files
```

[Діагностичні лічильники в консолі WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Документація проєкту

- [Безпека та приватні повідомлення](../../SECURITY.md)
- [Випуски й версії](../../docs/delivery.md)
- [Правила участі](../../AGENTS.md) · [Хуки Git](../../docs/architecture/guides/tooling.md)
- [Архітектура](../../ARCHITECTURE.md) · [Кеш і життєвий цикл запитів](../../docs/architecture/guides/threading.md)
- [Перевірка на телевізорі](../../docs/architecture/guides/testing.md)

## Ліцензія

[MIT](../../LICENSE) · [Сторонні компоненти](../../THIRD_PARTY_NOTICES.md)
