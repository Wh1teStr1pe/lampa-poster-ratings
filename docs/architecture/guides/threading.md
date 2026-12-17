# Event loop, request sharing and cache consistency

Why: ADRs [0004](../../adr/0004-cache-reset.md), [0009](../../adr/0009-request-lifecycle.md), [0018](../../adr/0018-clock-scheduler-lifecycle.md), [0023](../../adr/0023-failure-reporting-and-check-scope.md).

The browser event loop owns host callbacks and the DOM. One plugin instance shares one title store, one refresh queue and one cache epoch across poster and detail views. [Bootstrap](../../../src/bootstrap.ts) wires them.

| Stage | Owner | Lifetime |
|---|---|---|
| Visibility, active screen, view replacement | [Poster controller](../../../src/presentation/lampa/controllers/poster_controller.ts) | Detaching a view disposes its tracking. Before an asynchronous draw the view checks its binding, connection, active screen, element and signature, and rebinds a recycled card |
| Immediate scores | [Show](../../../src/application/use_cases/ratings/show_poster_ratings.ts) | Card and in-memory scores, synchronously |
| Stored title | [Observe](../../../src/application/use_cases/ratings/observe_card.ts) and the [title store](../../../src/application/session/title_store.ts) | Pending reads are coalesced by key. A title absent from storage is remembered, so it is read once. A write supersedes an older pending read for its key. A read waits for pending writes to its key and for resets; other keys read concurrently |
| Delayed refresh | [Track](../../../src/application/use_cases/ratings/track_poster_ratings.ts) | Starts 300 ms after tracking starts, through the `Scheduler` port, if the view is still current |
| Feed preload | `preload_ratings.ts` and `list_preload.ts` | Once Lampa mounts the feed, schedule the response by media key through a bounded, adaptive window. Mounted entries draw before scrolling. Replacing the list, changing preferences, leaving the feed or clearing the cache cancels the batch's interest |
| Lookup | [Refresh](../../../src/application/use_cases/ratings/refresh_title_ratings.ts) and the [refresh queue](../../../src/application/session/refresh_queue.ts) | The queue merges listeners by media key and runs two lookups at once. A lookup checks the retry window, freshness and remaining interest before calling CUB |
| Reset | [Clear](../../../src/application/use_cases/ratings/clear_ratings_cache.ts) and the [cache epoch](../../../src/application/session/cache_epoch.ts) | Advances the epoch, drops queued listeners and memory, and clears storage after earlier writes. The caller sees a storage failure |

The feed is a finite list supplied by the host. Preloading merges complementary scores of duplicate entries and joins the same queue as individual views. Each batch has one preferences snapshot. Its reads respect selection, freshness and the reset epoch. A disabled CUB setting permits local observations only. The batch cannot cancel another view's subscription to the same lookup.

Every asynchronous step takes an epoch ticket when it starts and checks it before writing or delivering. A reset therefore invalidates in-flight reads, lookups, queued deliveries and pending view updates through one mechanism.

Memory keeps up to 1,000 titles plus any excess held by views. An IndexedDB write evicts the earliest-expiring titles above 10,000 in the same transaction. Opening the database and each transaction have a 500 ms budget; a timed-out transaction is aborted so its late result cannot overwrite fresher ratings.

A failed read leaves a provisional title in memory. A weak reference to the instance protects it against blind writes even if the bounded diagnostic set forgets its key. A subsequent observation retries storage, including a host update with CUB disabled. Simultaneous reads share one request. A successful read merges provisional changes into the stored title. The observer applies the current card before the store publishes and persists the result. A recovery without changes only publishes the stored scores. A reset invalidates pending work.

Every attached view holds its title in memory and subscribes to changes for its media key. After a save or recovery each view applies its own source selection. A redraw retains the latest shared scores. Disposing a view releases its hold and subscription.

Deliver a shared result independently to each view. A view that throws or rejects cannot block other views or later lookups. Lookup failures, unreadable records and failed background writes are reported once through the `Diagnostics` port where they are handled. A view may return a promise from drawing; it is awaited and its rejection is isolated too. A defect after a lookup returned also opens a retry window, so it cannot repeat on every view.

For regressions, test two visible views of one key, leaving a view before the delay, revisiting a cached card and resetting while a lookup is pending. Run timing-sensitive UI checks in the target WebView.

## Catalog preloading

On insertion, a catalog card previews its own scores and the current memory entry synchronously. Nearby cards use normal tracking with a 300 ms delay before network enrichment. The vertical scroll container supplies the observation root because the host clips its translated contents. The expanded area reaches 1.5 viewport heights below and 0.75 above, plus one container width on either side. It covers upcoming posters in themed rows and in the grid behind More.

The focused horizontal row can supply its complete list up to More through Lampa's line event. Its batch shares the queue with individual posters, including entries without a DOM node yet. Switching lists or leaving the activity drops the batch's interest. The regular viewport observer still controls priorities. Each list owner retains the last observed inputs in a weak map. A preference change or a new focus event compares normalized scores by media key. Repeated inputs cannot overwrite a more recent score from another row, and changes made while both settings were off are observed when re-enabled.

## CUB scheduling and cancellation

[ADR 0043](../../adr/0043-cub-transport-and-priority.md) describes the transport policy. The two slots belong to jobs shared by media key. Each queued job takes the highest priority of its remaining subscribers. Detail pages precede visible cards and background preload. The host tracks feed visibility separately from mounting. Equal priorities preserve queue order. After six overtakes the oldest queued job gets a turn. An open detail can displace an interruptible, exclusively background job once. It cannot interrupt work needed by another visible view. The displaced title keeps its subscribers and resumes after physical cancellation completes.

An active view holds interest in its media key while the visibility timer runs, so a concurrent preload can leave without aborting work the view needs. Preload joins a running lookup synchronously before observing card scores. Replaced views and old holds cannot cross a cache reset. Retrying an unavailable read on redraw preserves the original visibility delay and uses no new card data. On a rebind, the facade compares the previous and current input for the same media key. Only changed or previously unknown scores enter a new observation, so changing a local average cannot replay stale data from another row.

A direct request registers an interrupt until its body settles. Dropping the last subscription schedules cancellation after synchronous rebinding. Reset interrupts immediately. An aborted lookup cannot fall back, persist a result or set a retry window. Native requests retain their slots and allow another view to join. Their successful results can warm the cache. A failed request with no remaining interest reports diagnostics without delaying the next visit.

Browser support and the active custom proxy setting determine direct eligibility. A connection failure opens the direct circuit for 30 seconds. A single eligible request probes the route after the pause. Repeated failures double the delay up to five minutes. The six-second deadline covers both attempts together. The native timeout is at most five seconds. HTTP errors, malformed replies, aborts and timeouts never trigger another transport. Abort unread HTTP error bodies before releasing the slot. Report proxy setting failures once per outage and omit network error messages from diagnostics because a host error can contain the API key.

## Session ownership and recovery

[ADR 0044](../../adr/0044-browser-adapters.md) defines the current policy. Robot3 executes separate state graphs for each view and each shared attempt. An attempt key combines the typed media identity with its sequence number. A new attempt cannot accidentally inherit the previous promise while that promise is completing. A title mailbox serializes nested publications. Signals notify observers of the revision and drain only events received during their subscription. An inactive screen releases its view interests. A list has an independent scope, cancelled on exit and reset.

Query Core keeps live title identity with structural sharing and automatic retries disabled. The memory index tracks eviction order and holds only. Reads and lookups use separate short-lived entries, removed on settlement or cancellation. The repository still owns IndexedDB v1. A saved title cancels a stale read of that key.

The p-queue adapter allows two simultaneous lookups. A token bucket smooths physical starts across both routes. It starts with twelve attempts for two six-column rows, refills one attempt per 20 ms of monotonic time and never accumulates more than twelve. This is a local policy. The upstream quota is unknown. A 429 pauses the source until the advertised date or delay, with bounded exponential jitter when no usable header is exposed. Only one probe may resume first. Waiting consumes no token until admission. The transport deadline starts at dispatch and includes the time spent handing off.

Each speculative list runs at most four workers. Eight consecutive fresh results without a changed selected rating enable sampling every fourth distant item, including the tail. Inline observations, visible cards and details bypass sampling. A useful probe brings skipped entries back. An entering view rechecks its binding so a skipped key becomes eligible.

## Completion and cancellation contracts

The active owner needs a terminal signal even when the operation produces no ratings. Withdrawal transfers that responsibility to the owner cancelling its interest. Every replacement or reset must invalidate the previous owner's right to deliver results. The following rules apply independently of a successful render.

Both waiting roles require a refusal callback at compile time. ViewRefresh exposes the visibility hold. ListRefresh exposes joining a running request during replacement. Fire-and-forget observers can omit the handler because no worker or view waits on them. The type checks in `refresh_completion.test.ts` guard these restrictions. Runtime tests still have to establish that a callback is actually called once.

| Resource | Owner and terminal behavior | Failure injection |
|---|---|---|
| Host listeners and observers | One registration per page. Removing a card releases its observers and binding. A replacement keeps only the current owner. The next frame reconciles layout. Revoking enrichment also acts before that frame, including on an unchanged row. | Suspended rendering, recycled DOM, settings changes, late artwork |
| Visibility timer and view | The tracking handle owns the timer, title subscription and temporary lookup hold. A refused timer or refresh sends REFUSED and allows a later rebind. A disposed view ignores delivery. | Timer refusal, late update, throwing or rejecting view |
| List and worker | A worker advances on success or refusal. Closing a batch ends its outstanding waits and removes its interest in shared work. A result from a closed list cannot change sampling. | Five failed pulls, lost join, reset during read, immediate row replacement |
| Attempt and physical slot | A rejected dispatch wakes the waiter. A rejected request before work starts releases the reservation. After work starts, only its finally block releases the slot. Every settled or withdrawn subscriber follows the same close path. | Rejection before work, failed registration, refused second subscriber, last subscriber leaving, native timeout |
| Query, publication and reset | Reads and attempts have different keys. The epoch guards publication and storage. Each subscriber has an independent delivery queue. | Nested notifications, duplicate keys, delayed reply after reset |
| Source waits and network | A delay owns its timer and cancellation registration. A synchronous stop releases even a late detach handle. A native handoff checks interest after waiting. Native work that already started keeps its slot until reply or deadline. | Token wait, 429, reset during handoff, broken detach, malformed thenable, stalled host |
| IndexedDB | Concurrent callers share the current open. A silent timeout allows a second open with at most two unresolved requests. A late redundant connection closes. An explicit blocked event waits for the other tab without queuing more opens. Setup failure aborts partial writes. A finished transaction can receive its final event for one extra budget after an InvalidStateError. | Missing or late open, transaction setup exception, failed abort, quota error, failed reset |
| Diagnostics | Only aggregate counts live for the page. Display attribution lives in the active batch. A broken debug console cannot throw into recovery. | Throwing console, independent probes, repeated redraw, list exit |

When the interval between consecutive lists is shorter than the last measured time to first useful background result, start with two workers. This includes queue time and storage latency. The first useful result restores four workers. A reset forgets the sample. This heuristic never changes the two network slots, service cooldown or visible priority.

See the [DOM cancellation contract](https://dom.spec.whatwg.org/#using-abortcontroller-and-abortsignal-objects-in-apis), [IndexedDB transaction lifecycle](https://www.w3.org/TR/IndexedDB-3/#transaction-lifecycle) and [HTTP Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3).
