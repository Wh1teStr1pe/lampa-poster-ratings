# Domain model

The domain describes what the plugin knows about the ratings of TMDB titles. It has no I/O, no clock and no storage format.

## Values

| Value | Meaning |
|---|---|
| `Score` | A rating from 1 through 10 with one decimal. Only `parseScore` creates one; invalid input becomes null |
| `RatingSource` | `imdb` or `kp`, in display order |
| `Ratings` | One score or null per source. Null means unknown |
| `MediaKey` | A media type and a positive decimal TMDB ID. Film 42 and series 42 differ |
| `SourceSelection` | The sources a viewer has enabled |
| `Freshness`, `RetryWindow` | Until when known scores are current, and the earliest next lookup after a failure |
| `RatingsPolicy` | Seven days for a complete lookup or a card seed, one day for an incomplete lookup, five minutes after a failure |

## Services

- **Ratings merge.** A card score that differs from the last card score is new and replaces the known score. When a lookup completes, a card score observed while the lookup was in flight wins. A score the lookup omits keeps the known score.
- **Lifetime policy.** Computes freshness and retry windows from `RatingsPolicy`.
- **Catalog identity.** A card's explicit TMDB ID always counts. Its catalog's own ID counts only for CUB, TMDB and unlabelled catalogs.

## The rated title

`RatedTitle` is the only entity. Its identity is the media key, and every change returns a new title.

| Transition | Effect |
|---|---|
| `observeCard` | Records new card scores. The first scores of an unseen title start a seven-day freshness; a card lacking a source marks a partial card. A later card never postpones a scheduled lookup |
| `completeLookup` | Merges lookup scores, sets freshness by completeness and clears the retry window and the partial mark |
| `failLookup` | Keeps scores and freshness and opens a five-minute retry window |

| Question | Answer |
|---|---|
| `lookupVerdict(now)` | `backoff` inside a retry window, `fresh` for current scores from a complete source, otherwise `due` |
| `satisfies(card, selection, now)` | A view can skip loading and refreshing: scores are current, the card shows nothing new, and a partial card has a score for every enabled source |

Each rated title is its own aggregate. There is no invariant across titles, so no larger aggregate exists. See ADR [0014](../../adr/0014-rated-title-entity.md).

## Boundaries

Decode external data where it enters. The CUB adapter turns a payload for another title into a `mismatch` failure and a payload without scores, including plain TMDB, into ratings with no scores. The IndexedDB schema decodes a record into a title state and treats an undecodable record as absent. The Lampa host maps card fields to the contract; the application maps the contract to domain values.
