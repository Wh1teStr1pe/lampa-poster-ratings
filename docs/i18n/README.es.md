<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify para Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · **ES**

Lampa 3.x · Cardify

Consulta las puntuaciones de IMDb, Kinopoisk y TMDB en los carteles, las novedades, las fichas y el panel de torrents.

## Cómo instalar

1. En Lampa, abre **Ajustes → Extensiones**.
2. Pega la **URL de Stable**, añade la extensión y reinicia Lampa.
3. Elige las fuentes en **Ajustes → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Para actualizar Ratemify en el canal Stable, reinicia Lampa. Si instalaste la extensión con un enlace antiguo, primero sustitúyelo por el enlace de arriba en la entrada existente. Se conservarán los ajustes, las puntuaciones en caché y el nombre personalizado.

[Cómo instalar](https://wh1testr1pe.github.io/ratemify/?lang=es) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Historial de cambios](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Probar Preview</summary>

Preview incluye los cambios probados en la rama main. Instala solo una versión.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Si GitHub Pages no está disponible, descarga ratemify.js de la última versión de Stable.

</details>

## Ratemify en Lampa

| Películas mejor valoradas | Cuadrícula del catálogo |
| --- | --- |
| ![Películas mejor valoradas](../../assets/screenshots/es/catalog.webp) | ![Cuadrícula del catálogo](../../assets/screenshots/es/grid.webp) |

| Ficha de la película | Ficha con Cardify |
| --- | --- |
| ![Ficha de la película](../../assets/screenshots/es/standard.webp) | ![Ficha con Cardify](../../assets/screenshots/es/cardify.webp) |

| Novedades | Ajustes |
| --- | --- |
| ![Novedades](../../assets/screenshots/es/feed.webp) | ![Ajustes](../../assets/screenshots/es/settings.webp) |

## Ajustes

**Mostrar IMDb · Mostrar Kinopoisk**

Los ajustes siguen el idioma de Lampa (14 idiomas). Puedes activar IMDb y Kinopoisk por separado.

**Actualizar puntuaciones con CUB**

Obtiene las puntuaciones de IMDb y KP que faltan o están desactualizadas. Desactiva esta opción para usar solo Lampa y la caché local.

**Borrar la caché de puntuaciones**

Borra las puntuaciones de la memoria y del almacenamiento. Las de los títulos visibles pueden volver a cargarse enseguida.

## Solución de problemas

- ¿Falta una puntuación? Revisa la fuente y la actualización mediante CUB. Hace falta un ID de TMDB válido. CUB puede devolver una sola puntuación. La primera vez pueden aparecer al desplazarte.
- Cada pantalla proporciona su propia media de TMDB. Solo se comparten las puntuaciones de IMDb y KP.
- Si las puntuaciones se duplican, desactiva otras extensiones de puntuación y reinicia Lampa.
- Los resultados completos se actualizan tras siete días y los parciales o vacíos tras un día. Si falla la red, se conservan las puntuaciones y se puede reintentar tras cinco minutos.
- En Android, las solicitudes pueden llegar directamente a CUB incluso con un proxy de TMDB.

[Informar de un problema](https://github.com/Wh1teStr1pe/ratemify/issues)

## Desarrollo

Instala Git y mise y clona el repositorio.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Revisa mise.toml en la raíz del proyecto e instala las herramientas y los hooks de Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Compilar antes de las pruebas en el navegador

```sh
bun run build
```

Comprobar los tipos de TypeScript

```sh
bun run typecheck
```

Ejecutar todas las pruebas, incluidas las de Chromium

```sh
bun run test
```

Comprobar el repositorio

```sh
prek run --all-files
```

[Contadores de diagnóstico en la consola de WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Documentación del proyecto

- [Seguridad e informes privados](../../SECURITY.md)
- [Lanzamientos y versiones](../../docs/delivery.md)
- [Cómo contribuir](../../AGENTS.md) · [Hooks de Git](../../docs/architecture/guides/tooling.md)
- [Arquitectura](../../ARCHITECTURE.md) · [Caché y ciclo de las solicitudes](../../docs/architecture/guides/threading.md)
- [Pruebas en TV](../../docs/architecture/guides/testing.md)

## Licencia

[MIT](../../LICENSE) · [Avisos de terceros](../../THIRD_PARTY_NOTICES.md)
