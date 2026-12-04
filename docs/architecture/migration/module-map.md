# Module map

Use this index to find the owner before changing code. Paths are relative to `src/`. The [layer guide](../guides/layers.md) defines permitted imports.

| Responsibility | Module |
|---|---|
| Composition root and host start | `bootstrap.ts` |
| Scores, sources, ratings, media keys, selection | `domain/value_objects/score.ts`, `rating_source.ts`, `ratings.ts`, `media_key.ts`, `source_selection.ts` |
| Freshness, retry window and their durations | `domain/value_objects/lifetime.ts`, `ratings_policy.ts`, `domain/services/lifetime_policy.ts` |
| Merging card and lookup scores | `domain/services/ratings_merge.ts` |
| Which card ID is a TMDB ID | `domain/services/catalog_identity.ts` |
| A title's ratings and their transitions | `domain/entities/rated_title.ts` |
| Ports and their errors | `application/ports/ratings_source.ts`, `title_repository.ts`, `clock.ts`, `scheduler.ts`, `diagnostics.ts` |
| Memory, ordered storage, request sharing, reset epoch, view delivery | `application/session/title_store.ts`, `refresh_queue.ts`, `cache_epoch.ts`, `listener_delivery.ts` |
| Scenarios | `application/use_cases/show_poster_ratings.ts`, `observe_card.ts`, `refresh_title_ratings.ts`, `clear_ratings_cache.ts`, `track_poster_ratings.ts` |
| Shared query | `application/dto/poster_query.ts` |
| Public contract and its implementation | `application/contracts/poster_ratings.ts`, `application/facade/poster_ratings_service.ts`, `application/mappers/*` |
| CUB transport and decoding | `infrastructure/cub/ratings_source.ts`, `cub_title_payload.ts` |
| IndexedDB transactions and stored record v1 | `infrastructure/repositories/indexeddb/indexeddb_title_repository.ts`, `schema/ratings_v1.ts` |
| Browser clock, timers and console | `infrastructure/system/*` |
| Lampa globals, events, card payloads, view locations and visibility | `presentation/lampa/host/*` |
| Badge and detail view models, DOM drawing, styles | `presentation/lampa/presenters/*`, `presentation/lampa/views/*` |
| Settings screen | `presentation/lampa/settings/settings_screen.ts` |
| Binding cards to the service | `presentation/lampa/controllers/poster_controller.ts` |
| Executable specifications and shared fakes | `tests/unit/`, `tests/integration/`, `tests/support/`, browser HTML in `tests/integration/fixtures/` |

The move to this structure kept the database name, version, store, keys and fields, and the settings keys.
