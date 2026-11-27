# Module map

Use this index to find the owner before moving code. Paths are relative to `src/`. The [layer guide](../guides/layers.md) defines permitted imports.

| Responsibility | Module |
|---|---|
| Assembly and host start | `bootstrap.ts` |
| Media identity, score range and formatting | `domain/value_objects/ratings.ts` |
| Driven contracts | `application/ports/ratings_source.ts`, `ratings_repository.ts` in the same directory |
| UI request and response; selection of enabled scores | `application/use_cases/display_poster_ratings.ts` (contract), `create_display_poster_ratings.ts` (implementation) |
| Lookup policy; memory and ordered storage; subscriptions | `application/use_cases/poster_ratings.ts`, `ratings_cache.ts`, `shared_rating_requests.ts` |
| Remote transport and decoding | `infrastructure/cub/ratings_source.ts`, `ratings_response.ts` |
| IndexedDB transactions and stored record v1 | `infrastructure/repositories/indexeddb/indexeddb_ratings.ts`, `schema/ratings_v1.ts` inside the same adapter |
| Host data and lifecycle | `presentation/lampa/host_event.ts`, `read_card.ts`, `observe_cards.ts`, `posters.ts` |
| Poster badges, detail layout, native fallback and preferences | `presentation/lampa/badge.ts`, `detail_ratings.ts`, `settings.ts` |
| Executable specifications | `tests/unit/`, `tests/integration/`, browser HTML in `tests/integration/fixtures/` |

Earlier revisions placed score selection in `domain/services/select_ratings.ts` and the v1 schema in `infrastructure/repositories/schema/`. The current owners are the display use case and the IndexedDB adapter respectively. Neither relocation changes the stored keys or scores.
