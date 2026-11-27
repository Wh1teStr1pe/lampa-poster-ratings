# Testing

Use TDD. Reproduce the observed error at the narrowest entry point that still exercises the failing contract. Observe the failure, implement the fix and run the full suite after rebuilding the distributed script.

| Boundary | Evidence |
|---|---|
| Host card to input DTO; input to displayed scores | [Card mapping](../../../src/tests/unit/read_card.test.ts) and [display policy](../../../src/tests/unit/display_poster_ratings.test.ts) |
| Lookup expiry, retry and reset | [Use-case tests](../../../src/tests/unit/refresh_ratings.test.ts) with controlled time and ports |
| Request sharing and later reads | [Lookup integration](../../../src/tests/integration/poster_ratings.test.ts) |
| Remote payload and stored format | [CUB response](../../../src/tests/integration/cub_response.test.ts) and [IndexedDB](../../../src/tests/integration/indexeddb.test.ts). The latter builds an old database independently of the production codec. |
| DOM ownership and native fallback | [Poster tests](../../../src/tests/integration/badge.test.ts), [detail tests](../../../src/tests/integration/detail_ratings.test.ts) |
| Distributed browser script | [Chromium tests](../../../src/tests/integration/detail_layout.test.ts) load the shipped bundle on an offline host fixture. They check both themes, reactions, recycled views and reset failure. |
| Imports and adapter isolation | [Import fixtures](../../../src/tests/integration/import_boundaries.test.ts) run dependency-cruiser against allowed and rejected examples. |

For full host acceptance, install the exact bundle on Lampa, visit at least two catalog sections, scroll away and back, then open the same title in details. Try both themes, both single-source preferences and a card with no scores. Activate a reaction in each theme, navigate away during the 300 ms delay and inspect request counts for repeated keys. The Chromium detail fixtures exercise inline scores with enrichment disabled. Record the Lampa version, theme, WebView and cold or warm cache before reporting performance. Browser fixture tests do not establish on-device frame times.
