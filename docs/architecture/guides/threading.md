# Event loop, request sharing and cache consistency

The browser event loop owns host callbacks and the DOM. One plugin instance shares one lookup use case across poster and detail surfaces. The [bootstrap](../../../src/bootstrap.ts) injects the clock, CUB transport and IndexedDB repository.

| Stage | Owner | Lifetime |
|---|---|---|
| Intersection, active screen, view replacement | Lampa presenter | Detaching a view clears its timer and unsubscribes its listener. A pending result checks the current binding before drawing. |
| Immediate score | Display use case | Select direct card and in-memory scores synchronously. |
| Persistent lookup | Ratings cache | Coalesce pending reads by key. Reuse the observed result when enrichment starts. A write supersedes an older pending read for that key. Disk reads wait for pending writes to their own key and for cache resets. Other keys can be read concurrently. |
| Remote enrichment | Presenter and shared request queue | Presentation schedules refresh after 300 ms. The queue merges listeners by media key and runs up to two jobs at once. A job checks interest and freshness before calling CUB. |
| Reset | Lookup use case and repository | Clear listeners and memory, invalidate older work by generation and enqueue the persistent clear after earlier writes. The caller can observe failure. |

On activity start or archive, the presenter schedules a visibility refresh on the next animation frame. Before subscribing or drawing an asynchronous result, the presenter checks the binding, connection, active screen, view element and input signature. If Lampa has recycled the card, the presenter binds its current input. Navigation can precede that next-frame reevaluation.

Unsubscribing drops interest in the result. An issued HTTP request can still complete. The CUB adapter requests a five-second native timeout and also starts its own six-second deadline. At the deadline the lookup fails and frees the queue slot even if the host cannot cancel the request. Successful complete results are fresh for seven days; successful partial or empty results for one day. Failure preserves scores and their original expiry. A separate optional retry deadline blocks network attempts for five minutes across card updates and restarts. A successful CUB lookup clears the deadline. Memory holds up to 1,000 entries. An IndexedDB write evicts other entries in earliest-expiry order above 10,000 titles in the same transaction. Legacy v1 records remain readable.

A direct score is shared by media key across rows and app restarts. The cache remembers the last host value for each source separately from its displayed value. A repeated card cannot roll back a refreshed CUB score or extend its deadline. A changed host field updates only that field. New card data starts with a seven-day deadline. A partial card can request a missing enabled field immediately. During that first lookup its supplied field is retained. Once the deadline passes, CUB can replace either score. Revalidation runs on visibility when enrichment is enabled. Expired entries can still supply a score during refresh. See [request sharing](../../../src/application/use_cases/shared_rating_requests.ts) and [cache ordering](../../../src/application/use_cases/ratings_cache.ts).

For regressions, test two visible instances of one key, leaving a view before refresh, revisiting a cached card and resetting while a request is pending. Run timing-sensitive UI checks in the target WebView.

Deliver the shared result independently to each subscribed view. A throw or rejected promise from one renderer must leave the other subscribers and queued jobs able to complete. When IndexedDB signals an unexpected close, discard that connection. Concurrent operations after the close share a new open request. Opening the database and completing an individual transaction each have a 500 ms budget. While an open is blocked, operations can fall back to memory and later calls reuse the connection once it succeeds. A timed-out transaction is aborted, so its late result cannot overwrite fresher ratings. An explicit cache reset reports a storage failure to the user.
