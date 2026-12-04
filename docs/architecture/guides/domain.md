# Domain, DTOs and schemas

A media key consists of the media kind and a positive decimal TMDB ID. Film 42 and series 42 produce distinct keys. Lampa and CUB have their own field names. A foreign catalog card can use its explicit TMDB ID; its catalog-local ID is insufficient for enrichment. The host mapper excludes people, seasons and individual episodes.

[Domain values](../../../src/domain/value_objects/ratings.ts) normalize a score from 1 through 10 to a one-decimal string. Missing or invalid input becomes null. IMDb and Kinopoisk have independent values. An absent score carries no numeric meaning. For each enabled source a changed card score takes precedence. Repeated host values retain the latest cached observation. Two missing scores restore the host's native presentation.

## Type placement

| If a change is triggered by… | Owner and example |
|---|---|
| A rating invariant or media identity | [Domain value objects](../../../src/domain/value_objects/ratings.ts) |
| The caller of one use case | Co-locate request and response DTOs with the use-case contract. [CardRatingsInput and DisplayedRatings](../../../src/application/use_cases/display_poster_ratings.ts) are scalar UI boundary types. |
| Two distinct use cases sharing an identical application payload | Extract the shared contract into `src/application/dto/` when the second consumer exists. Two themes calling one use case count as one consumer. Keep the registered public display contract self-contained; map any shared internal shape to its local scalar DTO. |
| An operation exposed by a port | Keep its input and result beside that port. [CacheEntry](../../../src/application/ports/ratings_repository.ts) is the cache contract shared with storage. |
| The browser's on-disk format | Keep versioned record types, codecs, object-store creation and upgrade steps inside the owning adapter's [schema/](../../../src/infrastructure/repositories/indexeddb/schema/ratings_v1.ts). |
| A remote API field or a host event | Decode CUB in the [CUB adapter](../../../src/infrastructure/cub/ratings_response.ts). Map Lampa's card payload in [presentation](../../../src/presentation/lampa/read_card.ts). |

For example, changing an IndexedDB field starts at the schema and the compatibility test. A new Lampa field starts at the host mapper. Adding a second caller for an unchanged use case requires neither a new shared DTO nor a database upgrade.

## State and operations

Film identity belongs to the catalog. The plugin owns cached observations, expiry and UI preferences. Introduce a domain entity when there is a persistent identity with domain behavior. Its methods change its own state. An entity-oriented use case loads it through a repository port and invokes its behavior. A domain service coordinates behavior involving multiple entities. Cache expiry and score selection are application policies.

The CUB adapter sends the TMDB detail query that Lampa sends for the same title, in the user's TMDB language. CUB adds IMDb and Kinopoisk scores only to that query shape and redirects other queries and unknown titles to plain TMDB. A valid response for the requested ID with both scores absent, including plain TMDB, is a successful empty lookup. An absent score is unknown: it never erases a known score. A mismatched ID or transport error is a failure. The lookup applies the appropriate retry time; the adapter supplies neither cache policy nor UI messages. A user-requested storage reset reports failure through the settings adapter.
