# Event loop, request sharing and cache consistency

Why: ADRs [0004](../../adr/0004-cache-reset.md), [0009](../../adr/0009-request-lifecycle.md), [0018](../../adr/0018-clock-scheduler-lifecycle.md), [0023](../../adr/0023-failure-reporting-and-check-scope.md).

The browser event loop owns host callbacks and the DOM. One plugin instance shares one title store, one refresh queue and one cache epoch across poster and detail views. [Bootstrap](../../../src/bootstrap.ts) wires them.

| Stage | Owner | Lifetime |
|---|---|---|
| Visibility, active screen, view replacement | [Poster controller](../../../src/presentation/lampa/controllers/poster_controller.ts) | Detaching a view disposes its tracking. Before an asynchronous draw the view checks its binding, connection, active screen, element and signature, and rebinds a recycled card |
| Immediate scores | [Show](../../../src/application/use_cases/ratings/show_poster_ratings.ts) | Card and in-memory scores, synchronously |
| Stored title | [Observe](../../../src/application/use_cases/ratings/observe_card.ts) and the [title store](../../../src/application/session/title_store.ts) | Pending reads are coalesced by key. A title absent from storage is remembered, so it is read once. A write supersedes an older pending read for its key. A read waits for pending writes to its key and for resets; other keys read concurrently |
| Delayed refresh | [Track](../../../src/application/use_cases/ratings/track_poster_ratings.ts) | Starts 300 ms after a view appears, through the `Scheduler` port, if the view is still current |
| Lookup | [Refresh](../../../src/application/use_cases/ratings/refresh_title_ratings.ts) and the [refresh queue](../../../src/application/session/refresh_queue.ts) | The queue merges listeners by media key and runs two lookups at once. A lookup checks the retry window, freshness and remaining interest before calling CUB |
| Reset | [Clear](../../../src/application/use_cases/ratings/clear_ratings_cache.ts) and the [cache epoch](../../../src/application/session/cache_epoch.ts) | Advances the epoch, drops queued listeners and memory, and clears storage after earlier writes. The caller sees a storage failure |

Every asynchronous step takes an epoch ticket when it starts and checks it before writing or delivering. A reset therefore invalidates in-flight reads, lookups, queued deliveries and pending view updates through one mechanism.

Unsubscribing drops interest in a result, but an issued HTTP request can still complete. The CUB adapter asks the host for a five-second timeout and enforces its own six-second deadline, so a stuck request frees its queue slot. Memory holds up to 1,000 titles. An IndexedDB write evicts the earliest-expiring titles above 10,000 in the same transaction. Opening the database and each transaction have a 500 ms budget; a timed-out transaction is aborted so its late result cannot overwrite fresher ratings. When a stored record cannot be read, the title's writes are held back until a later read succeeds or the cache is reset, so a lookup finishing after eviction cannot overwrite that record. The marks are bounded. A visible view holds its title in memory, and memory never evicts the title it has just stored.

Deliver a shared result independently to each view. A view that throws or rejects cannot block other views or later lookups. Lookup failures, unreadable records and failed background writes are reported once through the `Diagnostics` port where they are handled. A view may return a promise from drawing; it is awaited and its rejection is isolated too. A defect after a lookup returned also opens a retry window, so it cannot repeat on every view.

For regressions, test two visible views of one key, leaving a view before the delay, revisiting a cached card and resetting while a lookup is pending. Run timing-sensitive UI checks in the target WebView.
