<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify dla Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · **PL** · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Porównuj oceny IMDb, Kinopoisk i TMDB na plakatach, w kanale, na stronach filmów i seriali oraz w panelu torrentów.

## Jak zainstalować

1. W aplikacji Lampa otwórz **Ustawienia → Rozszerzenia**.
2. Wklej **adres Stable**, dodaj rozszerzenie i ponownie uruchom aplikację Lampa.
3. Wybierz źródła w **Ustawienia → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Aby zaktualizować Ratemify na kanale Stable, uruchom ponownie aplikację Lampa. Jeśli rozszerzenie zainstalowano za pomocą starego linku, najpierw zastąp go w istniejącym wpisie linkiem podanym wyżej. Ustawienia, oceny w pamięci podręcznej i własna nazwa zostaną zachowane.

[Jak zainstalować](https://wh1testr1pe.github.io/ratemify/?lang=pl) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Historia zmian](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Wypróbuj Preview</summary>

Preview zawiera przetestowane zmiany z gałęzi main. Zainstaluj tylko jeden kanał.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Jeśli GitHub Pages jest niedostępny, pobierz ratemify.js z najnowszego wydania Stable.

</details>

## Ratemify w aplikacji Lampa

| Wysoko oceniane filmy | Siatka katalogu |
| --- | --- |
| ![Wysoko oceniane filmy](../../assets/screenshots/pl/catalog.webp) | ![Siatka katalogu](../../assets/screenshots/pl/grid.webp) |

| Strona filmu | Strona z Cardify |
| --- | --- |
| ![Strona filmu](../../assets/screenshots/pl/standard.webp) | ![Strona z Cardify](../../assets/screenshots/pl/cardify.webp) |

| Kanał | Ustawienia |
| --- | --- |
| ![Kanał](../../assets/screenshots/pl/feed.webp) | ![Ustawienia](../../assets/screenshots/pl/settings.webp) |

## Ustawienia

**Pokaż IMDb · Pokaż Kinopoisk**

Ustawienia korzystają z języka aplikacji Lampa (14 języków). IMDb i Kinopoisk można włączać oddzielnie.

**Aktualizuj oceny przez CUB**

Pobiera brakujące lub nieaktualne oceny IMDb i KP. Wyłącz, aby używać tylko danych aplikacji i pamięci podręcznej.

**Wyczyść pamięć podręczną ocen**

Usuwa oceny z pamięci i urządzenia. Widoczne tytuły mogą je od razu pobrać ponownie.

## Rozwiązywanie problemów

- Brakuje oceny? Sprawdź źródło i aktualizacje przez CUB. Potrzebny jest poprawny identyfikator TMDB. CUB może zwrócić tylko jedną ocenę. Początkowo oceny mogą pojawiać się przy przewijaniu.
- Każdy ekran dostarcza własną średnią TMDB. Wspólne są tylko oceny IMDb i KP.
- Jeżeli oceny się powtarzają, wyłącz inne rozszerzenia ocen i uruchom ponownie aplikację.
- Pełne wyniki są odświeżane po siedmiu dniach, częściowe lub puste po jednym dniu. Po błędzie sieci oceny pozostają, a kolejną próbę można podjąć po pięciu minutach.
- Na Androidzie żądania mogą trafiać bezpośrednio do CUB nawet przy ustawionym proxy TMDB.

[Zgłoś problem](https://github.com/Wh1teStr1pe/ratemify/issues)

## Programowanie

Zainstaluj Git i mise, następnie sklonuj repozytorium.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Sprawdź mise.toml w katalogu głównym i zainstaluj narzędzia oraz hooki Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Kompilacja przed testami w przeglądarce

```sh
bun run build
```

Sprawdzanie typów TypeScript

```sh
bun run typecheck
```

Wszystkie testy, w tym Chromium

```sh
bun run test
```

Kontrole repozytorium

```sh
prek run --all-files
```

[Liczniki diagnostyczne w konsoli WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Dokumentacja projektu

- [Bezpieczeństwo i prywatne zgłoszenia](../../SECURITY.md)
- [Wydania i wersje](../../docs/delivery.md)
- [Zasady współpracy](../../AGENTS.md) · [Hooki Git](../../docs/architecture/guides/tooling.md)
- [Architektura](../../ARCHITECTURE.md) · [Pamięć podręczna i cykl życia żądań](../../docs/architecture/guides/threading.md)
- [Testy na telewizorze](../../docs/architecture/guides/testing.md)

## Licencja

[MIT](../../LICENSE) · [Informacje o składnikach zewnętrznych](../../THIRD_PARTY_NOTICES.md)
