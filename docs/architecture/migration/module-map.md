# Module map

Why: ADRs [0013](../../adr/0013-documentation-ownership.md), [0015](../../adr/0015-application-structure.md), [0022](../../adr/0022-ports-by-kind.md).

Use this index to find the owner before changing code. Paths are relative to `src/`. The [layer guide](../guides/layers.md) defines permitted imports.

| Responsibility | Module |
|---|---|
| Composition root and host start | `bootstrap.ts` |
| Scores, sources, ratings, media keys, selection | `domain/value_objects/score.ts`, `rating_source.ts`, `ratings.ts`, `media_key.ts`, `source_selection.ts` |
| Card observations | `domain/value_objects/card_observation.ts` |
| Freshness, retry window and their durations | `domain/value_objects/lifetime.ts`, `ratings_policy.ts` |
| A title's ratings and their transitions | `domain/entities/rated_title.ts` |
| Ports by kind and their errors | `application/ports/external/ratings_source.ts`, `repositories/title_repository.ts`, `system/{clock,scheduler,diagnostics,cancel}.ts`, `errors/port_error.ts` |
| Memory, unreadable marks, write order, title store, request sharing, reset epoch, view delivery, cancellation, diagnostic events | `application/session/title_memory.ts`, `unreadable_titles.ts`, `persistence_order.ts`, `title_store.ts`, `refresh_queue.ts`, `cache_epoch.ts`, `listener_delivery.ts`, `interest.ts`, `diagnostic_events.ts` |
| Scenarios | `application/use_cases/ratings/show_poster_ratings.ts`, `observe_card.ts`, `refresh_title_ratings.ts`, `clear_ratings_cache.ts`, `track_poster_ratings.ts` |
| Shared request and response models | `application/dto/poster_query.ts`, `title_ratings.ts` |
| Public contract and its implementation | `application/contracts/poster_ratings.ts`, `application/facade/poster_ratings_service.ts`, `application/mappers/*` |
| Object graph | `application/composition/compose_poster_ratings.ts` |
| CUB query, transport and decoding | `infrastructure/external/cub/cub_detail_url.ts`, `cub_request.ts`, `cub_title_payload.ts`, `ratings_source.ts` |
| IndexedDB connection, eviction and stored record v1 | `infrastructure/repositories/indexeddb/indexeddb_connection.ts`, `stored_titles_limit.ts`, `indexeddb_title_repository.ts`, `schema/ratings_v1.ts` |
| Browser clock, timers and console | `infrastructure/system/*` |
| Lampa globals, readiness, CUB settings, catalogs, events, card payloads and visibility | `presentation/lampa/host/*` |
| Displayed sources and Lampa markup | `presentation/lampa/sources/displayed_sources.ts`, `presentation/lampa/markup/lampa_markup.ts` |
| Badge and detail view models, DOM drawing, styles, plugin markers | `presentation/lampa/presenters/*`, `presentation/lampa/views/*` |
| Settings screen | `presentation/lampa/settings/settings_screen.ts` |
| Binding cards to the service | `presentation/lampa/controllers/poster_controller.ts` |
| Executable specifications and shared fakes | `tests/unit/{domain,application,presentation,types,scripts}/`, `tests/integration/` (with `application/` for the composed graph and `scripts/` for the repository check commands), `tests/support/`, browser HTML in `tests/integration/fixtures/` |

The moves to this structure kept the database name, version, store, keys and fields, and the settings keys.
