# Domain model

Why: ADRs [0003](../../adr/0003-domain-values.md) (superseded by 0014), [0007](../../adr/0007-schemas-and-dtos.md), [0014](../../adr/0014-rated-title-entity.md), [0020](../../adr/0020-strict-ddd-roles.md), [0024](../../adr/0024-source-coverage-in-stored-titles.md).

The domain describes what the plugin knows about the ratings of TMDB titles. It has no I/O, no clock and no storage format.

## Values

| Value | Meaning and rules |
|---|---|
| `Score` | A rating from 1 through 10 with one decimal. Only `parseScore` creates one; invalid input becomes null |
| `RatingSource` | `imdb` or `kp`, in display order |
| `Ratings` | One score or null per source. Null means unknown |
| `RatingChanges` | A provisional title's live card transitions, lookup candidates and timing. A null lookup means no successful lookup. An empty lookup still establishes freshness. These changes stay in memory and leave the v1 record format unchanged |
| `CardObservation` | The last score a card showed per source. A differing card score is new and replaces the known one; a repeated one keeps it |
| `MediaKey` | A media type and a positive decimal TMDB ID. Film 42 and series 42 differ. `mediaKeyFromCatalog` takes a card's explicit TMDB ID, or the catalog's own ID only for catalogs known to use TMDB IDs |
| `SourceSelection` | The sources a viewer has enabled |
| `Freshness`, `RetryWindow` | Until when known scores are current, and the earliest next lookup after a failure |
| `RatingsPolicy` | Which sources make a lookup complete (those the provider supplies), seven days for a complete lookup or a card seed, one day otherwise, five minutes after a failure |

## The rated title

`RatedTitle` is the only entity and its own aggregate. Besides its scores it keeps their freshness, a retry window, the last card observation and the coverage: the sources its freshness was established for ([ADR 0024](../../adr/0024-source-coverage-in-stored-titles.md)). Its identity is the media key. Each transition changes the title itself by replacing its whole state at once, so a snapshot taken earlier never changes.

| Transition | Effect |
|---|---|
| `observeCard` | Records new card scores and reports whether anything changed. The first scores of an unseen title start a seven-day freshness; a card lacking a source the provider supplies marks a partial card. A later card never postpones a scheduled lookup |
| `completeLookup` | Merges lookup scores: a card score observed during the lookup wins, an omitted score keeps the known one. Sets freshness by completeness and clears the retry window and the partial mark |
| `reconcile` | Applies provisional changes to a recovered title. Per-source transition identity distinguishes a repeated card, a change back to an earlier score and restored history. A candidate from a lookup stays available until recovered history establishes which scores actually changed. Card observations alone preserve the existing refresh deadline and retry window |
| `failLookup` | Keeps scores and freshness and opens a five-minute retry window |

| Question | Answer |
|---|---|
| `lookupVerdict(now, policy)` | `backoff` inside a retry window, `fresh` while scores are fresh, cover every source the policy expects and do not come from a partial card, otherwise `due` |
| `satisfies(card, selection, now, policy)` | A view can skip loading and refreshing: scores are fresh and cover the policy's sources, the card shows nothing new, and a partial card has a score for every enabled source |

There is no invariant across titles, so there are no domain services and no larger aggregate. See ADRs [0014](../../adr/0014-rated-title-entity.md) and [0020](../../adr/0020-strict-ddd-roles.md).

## Boundaries

Decode external data where it enters. The CUB adapter turns a payload for another title into a `mismatch` failure and a payload without scores, including plain TMDB, into ratings with no scores. The IndexedDB schema decodes a record into a title state and treats an undecodable record as absent. The Lampa host maps card fields to the contract; the application maps the contract to domain values and returns `TitleRatings` response models.
