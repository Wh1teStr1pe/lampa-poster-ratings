(() => {
  // src/application/mappers/displayed_ratings_mapper.ts
  function toDisplayedRatings(ratings) {
    return { imdb: ratings.imdb, kp: ratings.kp };
  }

  // src/domain/value_objects/media_key.ts
  function parseMediaKey(type, raw) {
    if (typeof raw !== "string" && typeof raw !== "number")
      return null;
    const id = String(raw);
    return /^[1-9]\d*$/.test(id) ? { type, id } : null;
  }
  function mediaKeyId(key) {
    return key.type + ":" + key.id;
  }

  // src/domain/services/catalog_identity.ts
  var tmdbCatalogs = ["cub", "tmdb"];
  function resolveMediaKey(identity) {
    const usesTmdbIds = !identity.catalog || tmdbCatalogs.includes(identity.catalog);
    const explicit = identity.tmdbId === null || identity.tmdbId === undefined ? null : identity.tmdbId;
    return parseMediaKey(identity.type, explicit ?? (usesTmdbIds ? identity.catalogId : null));
  }

  // src/domain/value_objects/rating_source.ts
  var ratingSources = ["imdb", "kp"];

  // src/domain/value_objects/ratings.ts
  var noRatings = { imdb: null, kp: null };
  function ratingsFrom(read) {
    return { imdb: read("imdb"), kp: read("kp") };
  }
  function isComplete(ratings) {
    return ratingSources.every((source) => ratings[source] !== null);
  }
  function isEmpty(ratings) {
    return ratingSources.every((source) => ratings[source] === null);
  }
  function hasSelected(ratings, selection) {
    return ratingSources.every((source) => !selection[source] || ratings[source] !== null);
  }
  function pick(ratings, selection) {
    return ratingsFrom((source) => selection[source] ? ratings[source] : null);
  }

  // src/domain/value_objects/score.ts
  function parseScore(raw) {
    if (typeof raw !== "number" && typeof raw !== "string")
      return null;
    const text = String(raw).trim().replace(",", ".");
    if (!/^\d+(?:\.\d+)?$/.test(text))
      return null;
    const value = Number(text);
    return value >= 1 && value <= 10 ? value.toFixed(1) : null;
  }

  // src/application/mappers/poster_query_mapper.ts
  function toPosterQuery(input, preferences) {
    return {
      media: input && resolveMediaKey({ type: input.type, tmdbId: input.tmdbId, catalogId: input.catalogId, catalog: input.catalog }),
      card: ratingsFrom((source) => parseScore(input?.[source])),
      selection: { imdb: preferences.imdb, kp: preferences.kp },
      enrich: preferences.enrich
    };
  }
  function querySignature(query) {
    return JSON.stringify([
      query.media && mediaKeyId(query.media),
      query.card.imdb,
      query.card.kp,
      query.selection.imdb,
      query.selection.kp,
      query.enrich
    ]);
  }

  // src/application/facade/poster_ratings_service.ts
  function createPosterRatingsService(track, clear) {
    return {
      prepare(input, preferences) {
        const query = toPosterQuery(input, preferences);
        const plan = track(query);
        return {
          signature: querySignature(query),
          refreshes: plan.refreshes,
          start: (output) => plan.start({
            show: (ratings) => output.show(toDisplayedRatings(ratings)),
            isCurrent: () => output.isCurrent()
          })
        };
      },
      clear
    };
  }

  // src/application/session/cache_epoch.ts
  function createCacheEpoch() {
    let epoch = 0;
    return {
      advance() {
        epoch++;
      },
      ticket() {
        const issued = epoch;
        return { valid: () => issued === epoch };
      }
    };
  }

  // src/application/session/listener_delivery.ts
  async function deliver(listener, value) {
    try {
      await listener(value);
    } catch {}
  }

  // src/application/session/refresh_queue.ts
  var concurrentLookups = 2;
  function createRefreshQueue(epoch) {
    const jobs = new Map;
    let active = 0;
    async function execute(id, job) {
      const ticket = epoch.ticket();
      let ratings;
      try {
        ratings = await job.run(() => job.listeners.size > 0);
      } catch {} finally {
        if (jobs.get(id) === job)
          jobs.delete(id);
        if (ratings) {
          for (const listener of job.listeners) {
            if (!ticket.valid())
              break;
            deliver(listener, ratings);
          }
        }
        job.listeners.clear();
        active--;
        pump();
      }
    }
    function pump() {
      for (const [id, job] of jobs) {
        if (active >= concurrentLookups)
          break;
        if (job.running)
          continue;
        job.running = true;
        active++;
        execute(id, job);
      }
    }
    return {
      subscribe(media, listener, run) {
        const id = mediaKeyId(media);
        const job = jobs.get(id) ?? { run, listeners: new Set, running: false };
        const registration = (ratings) => listener(ratings);
        job.listeners.add(registration);
        jobs.set(id, job);
        pump();
        return () => {
          job.listeners.delete(registration);
          if (!job.running && !job.listeners.size && jobs.get(id) === job)
            jobs.delete(id);
        };
      },
      clear() {
        for (const job of jobs.values())
          job.listeners.clear();
        jobs.clear();
      }
    };
  }

  // src/application/ports/title_repository.ts
  class RatingsStorageError extends Error {
    kind;
    reason;
    constructor(kind, reason) {
      super("Ratings storage failed: " + kind);
      this.kind = kind;
      this.reason = reason;
      this.name = "RatingsStorageError";
    }
    code() {
      return "ratings_storage." + this.kind;
    }
  }

  // src/application/session/title_store.ts
  var memoryCapacity = 1000;
  var unavailable = { status: "unavailable" };
  function failureCode(error) {
    return error instanceof RatingsStorageError ? error.code() : "ratings_storage.failed";
  }
  function createTitleStore(repository, epoch, diagnostics) {
    const memory = new Map;
    const reads = new Map;
    const writes = new Map;
    const unread = new Set;
    let mutations = Promise.resolve();
    let reset = mutations;
    function remember(id, title) {
      memory.delete(id);
      memory.set(id, title);
      const oldest = memory.keys().next();
      if (memory.size > memoryCapacity && !oldest.done) {
        memory.delete(oldest.value);
        unread.delete(oldest.value);
      }
    }
    function enqueue(action) {
      const result = mutations.then(action);
      mutations = result.catch(() => {});
      return result;
    }
    return {
      peek: (key) => memory.get(mediaKeyId(key)),
      load(key) {
        const id = mediaKeyId(key);
        const hit = memory.get(id);
        if (hit)
          return Promise.resolve(hit);
        const pending = reads.get(id);
        if (pending)
          return pending;
        const ticket = epoch.ticket();
        const result = (writes.get(id) ?? reset).then(() => repository.find(key)).catch(() => unavailable).then((found) => {
          if (!ticket.valid())
            return null;
          if (reads.get(id) !== result)
            return memory.get(id) ?? null;
          reads.delete(id);
          if (found.status === "unavailable") {
            if (!unread.has(id))
              diagnostics.report({ code: "ratings_storage.read_unavailable" });
            unread.add(id);
          } else
            unread.delete(id);
          if (found.status !== "found")
            return null;
          remember(id, found.title);
          return found.title;
        });
        reads.set(id, result);
        return result;
      },
      save(title) {
        const id = mediaKeyId(title.key);
        reads.delete(id);
        remember(id, title);
        if (unread.has(id))
          return;
        enqueue(() => repository.save(title)).catch((error) => diagnostics.report({ code: failureCode(error) }));
        const settled = mutations;
        writes.set(id, settled);
        settled.then(() => {
          if (writes.get(id) === settled)
            writes.delete(id);
        });
      },
      clear() {
        memory.clear();
        reads.clear();
        writes.clear();
        unread.clear();
        const result = enqueue(() => repository.clear());
        reset = mutations;
        return result;
      }
    };
  }

  // src/application/use_cases/clear_ratings_cache.ts
  function createClearRatingsCache(epoch, queue, store) {
    return () => {
      epoch.advance();
      queue.clear();
      return store.clear();
    };
  }

  // src/domain/value_objects/lifetime.ts
  var never = { expiresAt: 0 };
  function isFresh(freshness, now) {
    return freshness.expiresAt > now;
  }
  function blocks(window2, now) {
    return window2 !== null && window2.notBefore > now;
  }

  // src/domain/services/lifetime_policy.ts
  function lookupFreshness(policy, lookup, now) {
    return { expiresAt: now + (isComplete(lookup) ? policy.completeLookupMs : policy.incompleteLookupMs) };
  }
  function cardSeedFreshness(policy, now) {
    return { expiresAt: now + policy.cardSeedMs };
  }
  function failedLookupRetry(policy, now) {
    return { notBefore: now + policy.failedLookupBackoffMs };
  }

  // src/domain/services/ratings_merge.ts
  function hasNewCardScore(lastCard, card) {
    return ratingSources.some((source) => card[source] !== null && card[source] !== lastCard?.[source]);
  }
  function overlayCard(known, lastCard, card) {
    return ratingsFrom((source) => {
      const value = card[source];
      return value !== null && value !== lastCard?.[source] ? value : known[source];
    });
  }
  function rememberCard(lastCard, card) {
    return ratingsFrom((source) => card[source] ?? lastCard?.[source] ?? null);
  }
  function mergeLookup(merge) {
    return ratingsFrom((source) => {
      const hostValue = merge.latestCard?.[source] ?? null;
      if (hostValue !== null && (merge.fillingMissing || hostValue !== merge.baselineCard?.[source]))
        return merge.latest[source];
      return merge.lookup[source] ?? merge.latest[source] ?? hostValue;
    });
  }

  // src/domain/entities/rated_title.ts
  class RatedTitle {
    state;
    constructor(state) {
      this.state = state;
    }
    static unseen(key) {
      return new RatedTitle({ key, ratings: noRatings, freshness: never, retry: null, partialCard: false, lastCard: null });
    }
    static restore(state) {
      return new RatedTitle(state);
    }
    get key() {
      return this.state.key;
    }
    get ratings() {
      return this.state.ratings;
    }
    snapshot() {
      return this.state;
    }
    displayWith(card) {
      return overlayCard(this.state.ratings, this.state.lastCard, card);
    }
    hasNewCard(card) {
      return hasNewCardScore(this.state.lastCard, card);
    }
    lookupVerdict(now) {
      if (blocks(this.state.retry, now))
        return "backoff";
      return !this.state.partialCard && isFresh(this.state.freshness, now) ? "fresh" : "due";
    }
    satisfies(card, selection, now) {
      if (!isFresh(this.state.freshness, now) || this.hasNewCard(card))
        return false;
      return !this.state.partialCard || hasSelected(this.state.ratings, selection);
    }
    beginLookup() {
      return { card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
    }
    observeCard(card, now, policy) {
      if (!this.hasNewCard(card))
        return this;
      const ratings = this.displayWith(card);
      const firstScores = this.state.freshness.expiresAt === never.expiresAt && isEmpty(this.state.ratings);
      return new RatedTitle({
        ...this.state,
        ratings,
        lastCard: rememberCard(this.state.lastCard, card),
        freshness: firstScores ? cardSeedFreshness(policy, now) : this.state.freshness,
        partialCard: (firstScores || this.state.partialCard) && !isComplete(ratings)
      });
    }
    completeLookup(lookup, baseline, now, policy) {
      return new RatedTitle({
        key: this.state.key,
        ratings: mergeLookup({
          latest: this.state.ratings,
          latestCard: this.state.lastCard,
          baselineCard: baseline.card,
          fillingMissing: baseline.partialCard && isFresh(baseline.freshness, now),
          lookup
        }),
        freshness: lookupFreshness(policy, lookup, now),
        retry: null,
        partialCard: false,
        lastCard: this.state.lastCard
      });
    }
    failLookup(now, policy) {
      return new RatedTitle({ ...this.state, retry: failedLookupRetry(policy, now) });
    }
  }

  // src/application/use_cases/observe_card.ts
  function createObserveCard(store, epoch, clock, policy) {
    return async (media, card) => {
      const ticket = epoch.ticket();
      const stored = await store.load(media);
      if (!ticket.valid())
        return RatedTitle.unseen(media);
      const known = store.peek(media) ?? stored ?? RatedTitle.unseen(media);
      const observed = known.observeCard(card, clock.now(), policy);
      if (observed !== known)
        store.save(observed);
      return observed;
    };
  }

  // src/application/ports/ratings_source.ts
  class RatingsSourceError extends Error {
    kind;
    reason;
    constructor(kind, reason) {
      super("Ratings lookup failed: " + kind);
      this.kind = kind;
      this.reason = reason;
      this.name = "RatingsSourceError";
    }
    code() {
      return "ratings_source." + this.kind;
    }
  }

  // src/application/use_cases/refresh_title_ratings.ts
  function createRefreshTitleRatings(deps) {
    const { store, source, epoch, clock, policy, diagnostics } = deps;
    async function lookup(media, interested, observed) {
      const ticket = epoch.ticket();
      const sameTitle = observed && mediaKeyId(observed.key) === mediaKeyId(media) ? observed : undefined;
      const known = store.peek(media) ?? sameTitle ?? await store.load(media) ?? RatedTitle.unseen(media);
      const verdict = known.lookupVerdict(clock.now());
      if (verdict !== "due" || !interested())
        return known.ratings;
      const baseline = known.beginLookup();
      let scores;
      try {
        scores = await source.fetch(media);
      } catch (error) {
        diagnostics.report({ code: error instanceof RatingsSourceError ? error.code() : "ratings_source.failed" });
        const failed = (store.peek(media) ?? known).failLookup(clock.now(), policy);
        if (ticket.valid())
          store.save(failed);
        return failed.ratings;
      }
      let next;
      try {
        next = (store.peek(media) ?? known).completeLookup(scores, baseline, clock.now(), policy);
      } catch (error) {
        diagnostics.report({ code: "ratings_lookup.failed" });
        throw error;
      }
      if (ticket.valid())
        store.save(next);
      return next.ratings;
    }
    return (media, listener, observed) => deps.queue.subscribe(media, listener, (interested) => lookup(media, interested, observed));
  }

  // src/application/use_cases/show_poster_ratings.ts
  function createShowPosterRatings(store) {
    return (query, previous) => {
      const title = query.media && store.peek(query.media);
      const ratings = title ? title.displayWith(query.card) : query.media ? previous ?? query.card : query.card;
      return pick(ratings, query.selection);
    };
  }

  // src/domain/value_objects/source_selection.ts
  function selectsAny(selection) {
    return selection.imdb || selection.kp;
  }

  // src/application/use_cases/track_poster_ratings.ts
  var visibilityDelayMs = 300;
  function createTrackPosterRatings(deps) {
    const { store, epoch, clock, scheduler } = deps;
    return (query) => {
      const { media, card, selection } = query;
      const settled = media === null || !selectsAny(selection) || store.peek(media)?.satisfies(card, selection, clock.now()) === true;
      const refreshes = !settled && query.enrich;
      const ticket = epoch.ticket();
      return {
        refreshes,
        start(view) {
          let previous = null;
          let pending = refreshes;
          let cancelDelay;
          let cancelRefresh;
          const draw = (ratings) => {
            previous = ratings;
            return view.show(ratings);
          };
          const drawIfCurrent = (ratings) => view.isCurrent() ? draw(ratings) : undefined;
          const tracking = {
            get pending() {
              return pending;
            },
            redraw() {
              deliver(draw, deps.show(query, previous));
            },
            dispose() {
              cancelDelay?.();
              cancelRefresh?.();
            }
          };
          tracking.redraw();
          if (settled || media === null)
            return tracking;
          let observed;
          const read = () => observed ??= deps.observe(media, card);
          if (ticket.valid()) {
            read().then((title) => {
              if (ticket.valid())
                return deliver(drawIfCurrent, pick(title.ratings, selection));
            });
          }
          if (!refreshes)
            return tracking;
          const refreshed = (ratings) => {
            pending = false;
            return drawIfCurrent(ratings);
          };
          cancelDelay = scheduler.after(visibilityDelayMs, () => {
            if (!view.isCurrent() || !ticket.valid())
              return;
            let interested = true;
            let unsubscribe;
            cancelRefresh = () => {
              interested = false;
              unsubscribe?.();
            };
            read().then((title) => {
              if (!interested || !ticket.valid())
                return;
              const known = store.peek(media);
              if (known?.satisfies(card, selection, clock.now()))
                deliver(refreshed, pick(known.ratings, selection));
              else
                unsubscribe = deps.refresh(media, (ratings) => refreshed(pick(ratings, selection)), title);
            });
          });
          return tracking;
        }
      };
    };
  }

  // src/domain/value_objects/ratings_policy.ts
  var day = 86400000;
  var defaultRatingsPolicy = {
    completeLookupMs: 7 * day,
    incompleteLookupMs: day,
    cardSeedMs: 7 * day,
    failedLookupBackoffMs: 300000
  };

  // src/infrastructure/cub/cub_title_payload.ts
  function decodeCubTitle(raw, expected) {
    if (!raw || typeof raw !== "object" || !("id" in raw))
      return "malformed";
    if (parseMediaKey(expected.type, raw.id)?.id !== expected.id)
      return "mismatch";
    const fields = { ...raw };
    return ratingsFrom((source) => parseScore(fields[source + "_rating"]));
  }

  // src/infrastructure/cub/ratings_source.ts
  var hostTimeoutMs = 5000;
  var deadlineMs = 6000;
  var details = "append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images";
  function detailQuery(language) {
    const tmdbLanguage = typeof language === "string" && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(language) ? language : "en";
    const imageLanguages = [tmdbLanguage.split(/[-_]/)[0], "en", "null"].filter((value, index, list) => list.indexOf(value) === index);
    return details + "&include_image_language=" + imageLanguages.join(",") + "&language=" + tmdbLanguage;
  }
  function cubRatings(domain, apiKey, language, createRequest) {
    return {
      async fetch(media) {
        let host;
        let key;
        try {
          host = domain();
          key = apiKey();
        } catch (error) {
          throw new RatingsSourceError("not_configured", error);
        }
        if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host) || !key)
          throw new RatingsSourceError("not_configured");
        let url;
        let request;
        try {
          url = "https://tmdb." + host + "/3/" + media.type + "/" + media.id + "?api_key=" + encodeURIComponent(key) + "&" + detailQuery(language());
          request = createRequest();
        } catch (error) {
          throw new RatingsSourceError("transport", error);
        }
        return new Promise((resolve, reject) => {
          const fail = (error) => {
            clearTimeout(timer);
            reject(error);
          };
          const timer = setTimeout(async () => {
            fail(new RatingsSourceError("timeout"));
            try {
              await request.clear?.();
            } catch {}
          }, deadlineMs);
          try {
            request.timeout?.(hostTimeoutMs);
            request.native(url, (raw) => {
              clearTimeout(timer);
              const decoded = decodeCubTitle(raw, media);
              if (typeof decoded === "string")
                return fail(new RatingsSourceError(decoded));
              resolve(decoded);
            }, () => fail(new RatingsSourceError("transport")), null, { dataType: "json" });
          } catch (error) {
            fail(new RatingsSourceError("transport", error));
          }
        });
      }
    };
  }

  // src/infrastructure/repositories/indexeddb/schema/ratings_v1.ts
  var databaseName = "lampa-poster-ratings";
  var databaseVersion = 1;
  var ratingsStore = "ratings";
  function createVersionOne(db) {
    db.createObjectStore(ratingsStore).createIndex("expires", "expires");
  }
  function storageKey(key) {
    return key.type + ":" + key.id;
  }
  function finite(value) {
    return typeof value === "number" && Number.isFinite(value);
  }
  function decodeScores(raw) {
    const fields = { ...raw };
    return ratingsFrom((source) => parseScore(fields[source]));
  }
  function encodeTitle(title) {
    const stored = { imdb: title.ratings.imdb, kp: title.ratings.kp, expires: title.freshness.expiresAt };
    if (title.retry)
      stored.retryAfter = title.retry.notBefore;
    if (title.partialCard)
      stored.partialCard = true;
    if (title.lastCard)
      stored.lastCard = { imdb: title.lastCard.imdb, kp: title.lastCard.kp };
    return stored;
  }
  function decodeTitle(raw, key) {
    if (!raw || typeof raw !== "object" || !("expires" in raw) || !finite(raw.expires))
      return null;
    const card = "lastCard" in raw && raw.lastCard;
    return {
      key,
      ratings: decodeScores(raw),
      freshness: { expiresAt: raw.expires },
      retry: "retryAfter" in raw && finite(raw.retryAfter) ? { notBefore: raw.retryAfter } : null,
      partialCard: "partialCard" in raw && raw.partialCard === true,
      lastCard: card && typeof card === "object" && "imdb" in card && "kp" in card ? decodeScores(card) : null
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_title_repository.ts
  var maxStoredTitles = 1e4;
  var storageBudgetMs = 500;
  function indexedDbTitleRepository(factory) {
    let connection;
    function open() {
      if (!factory)
        return Promise.reject(new RatingsStorageError("unavailable"));
      if (connection)
        return connection;
      const request = factory.open(databaseName, databaseVersion);
      connection = new Promise((resolve, reject) => {
        const stalled = () => reject(new RatingsStorageError("timeout"));
        const timer = setTimeout(stalled, storageBudgetMs);
        request.onupgradeneeded = () => createVersionOne(request.result);
        request.onerror = () => {
          clearTimeout(timer);
          connection = undefined;
          reject(new RatingsStorageError("unavailable", request.error));
        };
        request.onblocked = stalled;
        request.onsuccess = () => {
          clearTimeout(timer);
          const db = request.result;
          const ready = Promise.resolve(db);
          connection = ready;
          const forget = () => {
            if (connection === ready)
              connection = undefined;
          };
          db.onclose = forget;
          db.onversionchange = () => {
            db.close();
            forget();
          };
          resolve(db);
        };
      });
      return connection;
    }
    async function transact(mode, start) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(ratingsStore, mode);
        const request = start(tx.objectStore(ratingsStore));
        const timer = setTimeout(() => {
          try {
            tx.abort();
          } catch {
            return;
          }
          reject(new RatingsStorageError("timeout"));
        }, storageBudgetMs);
        tx.oncomplete = () => {
          clearTimeout(timer);
          resolve(request.result);
        };
        tx.onabort = () => {
          clearTimeout(timer);
          reject(new RatingsStorageError("aborted", tx.error));
        };
      });
    }
    return {
      async find(key) {
        let raw;
        try {
          raw = await transact("readonly", (store) => store.get(storageKey(key)));
        } catch {
          return { status: "unavailable" };
        }
        const state = decodeTitle(raw, key);
        return state ? { status: "found", title: RatedTitle.restore(state) } : { status: "absent" };
      },
      async save(title) {
        const key = storageKey(title.key);
        await transact("readwrite", (store) => {
          const put = store.put(encodeTitle(title.snapshot()), key);
          const count = store.count();
          count.onsuccess = () => {
            const excess = count.result - maxStoredTitles;
            if (excess <= 0)
              return;
            const oldest = store.index("expires").getAllKeys(undefined, excess + 1);
            oldest.onsuccess = () => {
              const victims = oldest.result.filter((id) => id !== key).slice(0, excess);
              for (const victim of victims)
                store.delete(victim);
              const remaining = excess - victims.length;
              if (remaining > 0) {
                const unindexed = store.getAllKeys(undefined, remaining + 1);
                unindexed.onsuccess = () => {
                  for (const victim of unindexed.result.filter((id) => id !== key).slice(0, remaining))
                    store.delete(victim);
                };
              }
            };
          };
          return put;
        });
      },
      async clear() {
        await transact("readwrite", (store) => store.clear());
      }
    };
  }

  // src/infrastructure/system/browser_scheduler.ts
  var browserScheduler = {
    after(ms, run) {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    }
  };

  // src/infrastructure/system/console_diagnostics.ts
  var consoleDiagnostics = {
    report(event) {
      console.debug("[poster-ratings] " + event.code + (event.detail ? ": " + event.detail : ""));
    }
  };

  // src/infrastructure/system/system_clock.ts
  var systemClock = { now: () => Date.now() };

  // src/presentation/lampa/host/host_event.ts
  function isLampaEvent(value) {
    return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
  }
  function readDetailEvent(value) {
    if (!isLampaEvent(value) || value.type !== "complite")
      return null;
    const { data, body } = value;
    if (!data || typeof data !== "object" || !("movie" in data) || !data.movie || typeof data.movie !== "object")
      return null;
    let element = body;
    if (!(element instanceof HTMLElement) && element && typeof element === "object" && "0" in element) {
      element = element[0];
    }
    if (!(element instanceof HTMLElement))
      return null;
    return { element, movie: data.movie };
  }
  function followDetailPages(host, onDetail) {
    host.Listener.follow("full", (event) => {
      const detail = readDetailEvent(event);
      if (detail)
        onDetail(detail.element, detail.movie);
    });
  }
  function followScreenChanges(host, onChange) {
    host.Listener.follow("activity", (event) => {
      if (isLampaEvent(event) && (event.type === "start" || event.type === "archive"))
        requestAnimationFrame(onChange);
    });
  }

  // src/presentation/lampa/host/lampa_views.ts
  function ratingsViewSelector(detail) {
    return detail ? ".full-start-new__rate-line" : ".card__view";
  }
  function activeRatingsView(card, detail) {
    const activity = card.closest(".activity");
    if (!card.isConnected || activity && !activity.classList.contains("activity--active"))
      return null;
    return card.querySelector(ratingsViewSelector(detail));
  }
  function isCollection(card) {
    return card.matches(".card--collection");
  }
  function detailHeader(body) {
    return body.matches(".full-start-new") ? body : body.querySelector(".full-start-new");
  }

  // src/presentation/lampa/host/observe_cards.ts
  var owners = ".card, .full-start-new";
  var addedElements = owners + ", .card__view, .full-start-new__rate-line, .full-start__pg, .full-start__status";
  function observeCards(update, detach, isKnownDetail, ownedSelector) {
    const visible = new Set;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const card = entry.target;
        if (entry.isIntersecting && card.isConnected) {
          visible.add(card);
          update(card);
        } else {
          visible.delete(card);
          detach(card);
        }
      }
    });
    function track(node, match, action) {
      if (!(node instanceof HTMLElement))
        return;
      if (node.matches(match))
        action(node);
      node.querySelectorAll(match).forEach(action);
    }
    const observe = (card) => observer.observe(card);
    function added(element) {
      if (element.matches(".card") || isKnownDetail(element)) {
        observe(element);
        return;
      }
      const owner = element.closest(owners);
      if (owner && visible.has(owner))
        update(owner);
    }
    function removed(card) {
      if (card.isConnected)
        return;
      observer.unobserve(card);
      visible.delete(card);
      detach(card);
    }
    new MutationObserver((mutations) => {
      const redraw = new Set;
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => track(node, addedElements, added));
        mutation.removedNodes.forEach((node) => track(node, owners, removed));
        const target = mutation.target;
        if (target instanceof HTMLElement && target.matches(".card__view, .full-start-new__rate-line") && Array.from(mutation.removedNodes).some((node) => node instanceof HTMLElement && node.matches(ownedSelector))) {
          const owner = target.closest(owners);
          if (owner && visible.has(owner))
            redraw.add(owner);
        }
      }
      redraw.forEach(update);
    }).observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll(".card").forEach(observe);
    for (const event of ["visible", "update"])
      document.addEventListener(event, ({ target }) => {
        if (target instanceof HTMLElement && target.matches(".card")) {
          observe(target);
          if (visible.has(target))
            queueMicrotask(() => update(target));
        }
      }, true);
    return { visible, observe };
  }

  // src/presentation/lampa/host/read_card.ts
  function scalar(value) {
    return typeof value === "number" || typeof value === "string" ? value : null;
  }
  function readCard(raw) {
    if (!raw || typeof raw !== "object")
      return null;
    const data = raw;
    if (!data.media_type && "profile_path" in data || data.profile_path || data.known_for_department || data.episode_number != null || data.season_number != null || data.media_type && data.media_type !== "movie" && data.media_type !== "tv")
      return null;
    const type = data.media_type === "tv" || !data.media_type && (data.original_name || data.first_air_date || data.name) ? "tv" : "movie";
    return {
      type,
      tmdbId: scalar(data.tmdb_id),
      catalogId: scalar(data.id),
      catalog: data.source ? String(data.source) : null,
      imdb: scalar(data.imdb_rating),
      kp: scalar(data.kp_rating)
    };
  }

  // src/presentation/lampa/presenters/rating_labels.ts
  var sourceLabels = { imdb: "IMDb", kp: "KP" };
  function scoreLabel(source, value) {
    return sourceLabels[source] + " " + value;
  }

  // src/presentation/lampa/presenters/detail_ratings_presenter.ts
  function presentDetailRatings(ratings) {
    const order = ["kp", "imdb"];
    return {
      scores: order.map((source) => {
        const value = ratings[source];
        return { source, label: value ? scoreLabel(source, value) : null };
      }),
      replacesNative: Boolean(ratings.imdb || ratings.kp)
    };
  }

  // src/presentation/lampa/presenters/poster_badge_presenter.ts
  function presentPosterBadge(ratings) {
    const parts = [ratings.imdb && scoreLabel("imdb", ratings.imdb), ratings.kp && scoreLabel("kp", ratings.kp)].filter(Boolean);
    return { label: parts.length ? parts.join(" · ") : null };
  }

  // src/presentation/lampa/settings/settings_screen.ts
  var component = "poster_ratings";
  function registerSettings(host, change, clear) {
    host.SettingsApi.addComponent({
      component,
      name: "Poster ratings",
      icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>'
    });
    for (const [key, name] of [
      ["imdb", "Show IMDb"],
      ["kp", "Show Kinopoisk"],
      ["enrich", "Fetch and refresh ratings through CUB"]
    ]) {
      host.SettingsApi.addParam({
        component,
        param: { name: component + "_" + key, type: "trigger", default: true },
        field: { name },
        onChange: () => setTimeout(change, 0)
      });
    }
    host.SettingsApi.addParam({
      component,
      param: { name: component + "_clear", type: "button" },
      field: { name: "Clear cached ratings" },
      onChange: () => {
        clear().catch(() => {
          const message = "Could not clear cached ratings.";
          if (host.Noty)
            host.Noty.show(message);
          else
            console.warn(message);
        });
      }
    });
    const enabled = (key) => {
      const value = host.Storage.field(component + "_" + key);
      return value !== false && value !== "false";
    };
    return () => ({ imdb: enabled("imdb"), kp: enabled("kp"), enrich: enabled("enrich") });
  }

  // src/presentation/lampa/views/badge_view.ts
  function drawBadge(view, model) {
    let badge = view.querySelector(":scope > .lampa-poster-ratings");
    if (!model.label) {
      badge?.remove();
      if (view.classList.contains("has-poster-ratings"))
        view.classList.remove("has-poster-ratings");
      return;
    }
    if (!badge) {
      badge = view.ownerDocument.createElement("span");
      badge.className = "lampa-poster-ratings";
      view.appendChild(badge);
    }
    if (badge.textContent !== model.label)
      badge.textContent = model.label;
    if (!view.classList.contains("has-poster-ratings"))
      view.classList.add("has-poster-ratings");
  }

  // src/presentation/lampa/views/detail_ratings_view.ts
  function drawDetailRatings(row, model) {
    let next = row.querySelector(":scope > .full-start__pg, :scope > .full-start__status");
    for (const { source, label } of model.scores) {
      let badge = row.querySelector(':scope > [data-lpr-source="' + source + '"]');
      if (!label) {
        badge?.remove();
        continue;
      }
      if (!badge) {
        badge = row.ownerDocument.createElement("div");
        badge.className = "lpr-detail-score";
        badge.dataset.lprSource = source;
      }
      if (!badge.parentNode || next && badge.nextElementSibling !== next)
        row.insertBefore(badge, next);
      if (badge.textContent !== label)
        badge.textContent = label;
      next = badge;
    }
    row.classList.toggle("lpr-detail-active", model.replacesNative);
  }

  // src/presentation/lampa/views/styles.ts
  var badgeStyle = ".has-poster-ratings > .card__vote{display:none!important}" + ".lampa-poster-ratings{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;" + "background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}";
  var detailStyle = ".lpr-detail-active > .rate--tmdb,.lpr-detail-active > .rate--imdb," + ".lpr-detail-active > .rate--kp{display:none!important}" + ".lpr-detail-score{display:inline-flex;align-items:center;flex:none;white-space:nowrap;" + "padding:.15em .4em;border-radius:.25em;background:rgba(0,0,0,.45);color:#fff}";
  var ownedSelector = ".lampa-poster-ratings, [data-lpr-source]";

  // src/presentation/lampa/controllers/poster_controller.ts
  function present(host, service) {
    const detailMovies = new WeakMap;
    const bindings = new WeakMap;
    const style = document.createElement("style");
    style.textContent = badgeStyle + detailStyle;
    document.head.appendChild(style);
    const readPreferences = registerSettings(host, refresh, async () => {
      try {
        await service.clear();
      } finally {
        for (const card of visible)
          detach(card);
        refresh();
      }
    });
    function detach(card) {
      bindings.get(card)?.tracking?.dispose();
      bindings.delete(card);
    }
    function update(card) {
      const detail = detailMovies.has(card);
      const activeView = () => activeRatingsView(card, detail);
      const view = activeView();
      if (!view) {
        detach(card);
        return;
      }
      const prepare = () => {
        const data = detail ? detailMovies.get(card) : card.card_data;
        const input = !detail && isCollection(card) ? null : readCard(data);
        return service.prepare(input, readPreferences());
      };
      const plan = prepare();
      const old = bindings.get(card);
      if (old?.tracking && old.signature === plan.signature && old.view === view && (old.tracking.pending || !plan.refreshes)) {
        old.tracking.redraw();
        return;
      }
      detach(card);
      const binding = { signature: plan.signature, view, tracking: null };
      bindings.set(card, binding);
      binding.tracking = plan.start({
        show: (ratings) => {
          if (detail)
            drawDetailRatings(view, presentDetailRatings(ratings));
          else
            drawBadge(view, presentPosterBadge(ratings));
        },
        isCurrent: () => {
          if (bindings.get(card) !== binding)
            return false;
          if (activeView() === view && prepare().signature === binding.signature)
            return true;
          update(card);
          return false;
        }
      });
    }
    function refresh() {
      for (const card of visible)
        update(card);
    }
    const { visible, observe } = observeCards(update, detach, (card) => detailMovies.has(card), ownedSelector);
    followDetailPages(host, (element, movie) => {
      const header = detailHeader(element);
      if (!header)
        return;
      detailMovies.set(header, movie);
      observe(header);
      if (visible.has(header))
        update(header);
    });
    followScreenChanges(host, refresh);
  }

  // src/bootstrap.ts
  function bootstrap(host) {
    if (window.lampaPosterRatingsLoaded)
      return;
    window.lampaPosterRatingsLoaded = true;
    let factory;
    try {
      factory = window.indexedDB;
    } catch {}
    const source = cubRatings(() => host.Manifest?.cub_domain ?? "", () => host.TMDB?.key?.() ?? "", () => host.Storage.field("tmdb_lang"), () => new host.Reguest);
    const policy = defaultRatingsPolicy;
    const epoch = createCacheEpoch();
    const store = createTitleStore(indexedDbTitleRepository(factory), epoch, consoleDiagnostics);
    const queue = createRefreshQueue(epoch);
    const observe = createObserveCard(store, epoch, systemClock, policy);
    const refresh = createRefreshTitleRatings({
      store,
      queue,
      source,
      epoch,
      clock: systemClock,
      policy,
      diagnostics: consoleDiagnostics
    });
    const track = createTrackPosterRatings({
      store,
      epoch,
      clock: systemClock,
      scheduler: browserScheduler,
      show: createShowPosterRatings(store),
      observe,
      refresh
    });
    present(host, createPosterRatingsService(track, createClearRatingsCache(epoch, queue, store)));
  }
  var host = window.Lampa;
  if (host) {
    if (window.appready)
      bootstrap(host);
    else
      host.Listener.follow("app", (event) => {
        if (isLampaEvent(event) && event.type === "ready")
          bootstrap(host);
      });
  }
})();
