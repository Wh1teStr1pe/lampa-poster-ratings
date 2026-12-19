<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify para Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · **PT** · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Veja as notas do IMDb, Kinopoisk e TMDB nos pôsteres, no feed, nas fichas e no painel de torrents.

## Como instalar

1. No Lampa, abra **Configurações → Extensões**.
2. Cole a **URL Stable**, adicione a extensão e reinicie o Lampa.
3. Escolha as fontes em **Configurações → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Para atualizar o Ratemify no canal Stable, reinicie o Lampa. Se você instalou a extensão com um link antigo, primeiro substitua esse link pelo indicado acima na entrada existente. Suas configurações, o cache de avaliações e o nome personalizado serão mantidos.

[Como instalar](https://wh1testr1pe.github.io/ratemify/?lang=pt) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Histórico](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Testar Preview</summary>

O Preview inclui as alterações testadas na branch main. Instale apenas um canal.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Se o GitHub Pages estiver indisponível, baixe ratemify.js da versão Stable mais recente.

</details>

## Ratemify no Lampa

| Filmes bem avaliados | Grade do catálogo |
| --- | --- |
| ![Filmes bem avaliados](../../assets/screenshots/pt/catalog.webp) | ![Grade do catálogo](../../assets/screenshots/pt/grid.webp) |

| Ficha do filme | Ficha com Cardify |
| --- | --- |
| ![Ficha do filme](../../assets/screenshots/pt/standard.webp) | ![Ficha com Cardify](../../assets/screenshots/pt/cardify.webp) |

| Feed | Configurações |
| --- | --- |
| ![Feed](../../assets/screenshots/pt/feed.webp) | ![Configurações](../../assets/screenshots/pt/settings.webp) |

## Configurações

**Mostrar IMDb · Mostrar Kinopoisk**

As configurações seguem o idioma do Lampa (14 idiomas). Ative IMDb e Kinopoisk separadamente.

**Atualizar avaliações pelo CUB**

Busca notas ausentes ou desatualizadas do IMDb e KP. Desative para usar apenas o Lampa e o cache local.

**Limpar o cache de avaliações**

Remove as notas da memória e do armazenamento. Os títulos visíveis podem recarregar as notas imediatamente.

## Solução de problemas

- Falta uma nota? Verifique a fonte e as atualizações via CUB. É preciso um ID TMDB válido. O CUB pode retornar uma única nota. Na primeira visita, as notas podem aparecer durante a rolagem.
- Cada tela fornece sua própria média do TMDB. Só as notas do IMDb e KP são compartilhadas.
- Se as notas aparecerem em dobro, desative outras extensões de notas e reinicie o Lampa.
- Resultados completos são atualizados após sete dias e parciais ou vazios após um dia. Em caso de falha de rede, as notas são mantidas e uma nova tentativa é possível após cinco minutos.
- No Android, as solicitações podem ir direto ao CUB mesmo com um proxy TMDB.

[Relatar um problema](https://github.com/Wh1teStr1pe/ratemify/issues)

## Desenvolvimento

Instale Git e mise e clone o repositório.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Revise mise.toml na raiz do projeto e instale as ferramentas e os hooks do Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Compile o plugin antes dos testes no navegador

```sh
bun run build
```

Confira os tipos do TypeScript

```sh
bun run typecheck
```

Execute todos os testes, incluindo Chromium

```sh
bun run test
```

Verifique o repositório

```sh
prek run --all-files
```

[Contadores de diagnóstico no console do WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Documentação do projeto

- [Segurança e comunicação privada](../../SECURITY.md)
- [Lançamentos e versões](../../docs/delivery.md)
- [Como contribuir](../../AGENTS.md) · [Hooks do Git](../../docs/architecture/guides/tooling.md)
- [Arquitetura](../../ARCHITECTURE.md) · [Cache e ciclo das solicitações](../../docs/architecture/guides/threading.md)
- [Testes na TV](../../docs/architecture/guides/testing.md)

## Licença

[MIT](../../LICENSE) · [Avisos de terceiros](../../THIRD_PARTY_NOTICES.md)
