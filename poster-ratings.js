(() => {
  // src/domain/value_objects/lifetime.ts
  function freshUntil(expiresAt) {
    return Number.isFinite(expiresAt) ? Object.freeze({ expiresAt }) : null;
  }
  var never = Object.freeze({ expiresAt: 0 });
  function retryNotBefore(notBefore) {
    return Number.isFinite(notBefore) ? Object.freeze({ notBefore }) : null;
  }
  function isNever(freshness) {
    return freshness.expiresAt === never.expiresAt;
  }
  function isFresh(freshness, now) {
    return freshness.expiresAt > now;
  }
  function blocks(retry, now) {
    return retry !== null && retry.notBefore > now;
  }

  // src/domain/value_objects/rating_source.ts
  var ratingSources = Object.freeze(["imdb", "kp"]);

  // src/domain/value_objects/ratings.ts
  function ratingsFrom(read) {
    return perSource(read);
  }
  function perSource(read) {
    return Object.freeze(Object.fromEntries(ratingSources.map((source) => [source, read(source)])));
  }
  var noRatings = ratingsFrom(() => null);
  function hasAllOf(ratings, sources) {
    return sources.every((source) => ratings[source] !== null);
  }
  function isEmpty(ratings) {
    return ratingSources.every((source) => ratings[source] === null);
  }
  function hasSelected(ratings, selection) {
    return hasAllOf(ratings, ratingSources.filter((source) => selection[source]));
  }
  function pick(values, selection) {
    return perSource((source) => selection[source] ? values[source] : null);
  }

  // src/domain/value_objects/ratings_policy.ts
  var day = 86400000;
  var defaultRatingsPolicy = Object.freeze({
    completeWith: ratingSources,
    completeLookupMs: 7 * day,
    incompleteLookupMs: day,
    cardSeedMs: 7 * day,
    failedLookupBackoffMs: 300000
  });
  function policyFor(completeWith) {
    return Object.freeze({ ...defaultRatingsPolicy, completeWith: Object.freeze([...completeWith]) });
  }
  function covers(policy, sources) {
    return policy.completeWith.every((source) => sources.includes(source));
  }
  function isCompleteFor(policy, ratings) {
    return hasAllOf(ratings, policy.completeWith);
  }
  function lookupFreshness(policy, lookup, now) {
    return freshUntil(now + (isCompleteFor(policy, lookup) ? policy.completeLookupMs : policy.incompleteLookupMs)) ?? never;
  }
  function cardSeedFreshness(policy, now) {
    return freshUntil(now + policy.cardSeedMs) ?? never;
  }
  function failedLookupRetry(policy, now) {
    return retryNotBefore(now + policy.failedLookupBackoffMs);
  }

  // src/application/mappers/contract_sources.ts
  var contractSources = Object.freeze(["imdb", "kp"]);

  // src/application/mappers/displayed_ratings_mapper.ts
  function toDisplayedRatings(ratings) {
    return Object.fromEntries(contractSources.map((source) => [source, ratings[source]]));
  }

  // src/domain/value_objects/media_key.ts
  function parseMediaKey(type, raw) {
    if (typeof raw !== "string" && typeof raw !== "number")
      return null;
    const id = String(raw);
    return /^[1-9]\d*$/.test(id) ? Object.freeze({ type, id }) : null;
  }
  function mediaKeyId(key) {
    return key.type + ":" + key.id;
  }
  function mediaKeyFromCatalog(identity, tmdbCatalogs) {
    const usesTmdbIds = !identity.catalog || typeof identity.catalog === "string" && tmdbCatalogs.includes(identity.catalog);
    const explicit = identity.tmdbId === null || identity.tmdbId === undefined ? null : identity.tmdbId;
    return parseMediaKey(identity.type, explicit ?? (usesTmdbIds ? identity.catalogId : null));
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
  function toPosterQuery(input, preferences, tmdbCatalogs) {
    return {
      media: input && mediaKeyFromCatalog({ type: input.type, tmdbId: input.tmdbId, catalogId: input.catalogId, catalog: input.catalog }, tmdbCatalogs),
      card: ratingsFrom((source) => parseScore(input?.[source])),
      selection: { imdb: preferences.imdb, kp: preferences.kp },
      enrich: preferences.enrich
    };
  }
  function querySignature(query) {
    return JSON.stringify([
      query.media && mediaKeyId(query.media),
      ...ratingSources.map((source) => [query.card[source], query.selection[source]]),
      query.enrich
    ]);
  }

  // src/application/facade/poster_ratings_service.ts
  function toPosterTracking(tracking) {
    return {
      get pending() {
        return tracking.pending;
      },
      redraw: () => tracking.redraw(),
      dispose: () => tracking.dispose()
    };
  }
  function createPosterRatingsService(track, clear, options) {
    return {
      prepare(input, preferences) {
        const query = toPosterQuery(input, preferences, options.tmdbCatalogs);
        const plan = track(query);
        return {
          signature: querySignature(query),
          refreshes: plan.refreshes,
          keeps: (tracking) => plan.keeps(tracking),
          start: (output) => toPosterTracking(plan.start({
            show: (ratings) => output.show(toDisplayedRatings(ratings)),
            isCurrent: () => output.isCurrent()
          }))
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

  // src/application/session/persistence_order.ts
  function createPersistenceOrder() {
    const writes = new Map;
    let mutations = Promise.resolve();
    let resetDone = mutations;
    function enqueue(action) {
      const result = mutations.then(action);
      mutations = result.catch(() => {});
      return result;
    }
    return {
      readable: (id) => writes.get(id) ?? resetDone,
      write(id, action) {
        const result = enqueue(action);
        const settled = mutations;
        writes.set(id, settled);
        settled.then(() => {
          if (writes.get(id) === settled)
            writes.delete(id);
        });
        return result;
      },
      reset(action) {
        writes.clear();
        const result = enqueue(action);
        resetDone = mutations;
        return result;
      }
    };
  }

  // src/application/session/listener_delivery.ts
  async function deliver(listener, value, diagnostics) {
    try {
      await listener(value);
    } catch {
      diagnostics.report({ code: "view.failed" });
    }
  }

  // src/application/session/refresh_queue.ts
  var concurrentLookups = 2;
  function createRefreshQueue(epoch, diagnostics) {
    const jobs = new Map;
    let active = 0;
    async function execute(id, job) {
      const ticket = epoch.ticket();
      let delivered = false;
      let value;
      try {
        value = await job.run(() => job.listeners.size > 0);
        delivered = true;
      } catch {
        diagnostics.report({ code: "ratings_lookup.failed" });
      } finally {
        if (jobs.get(id) === job)
          jobs.delete(id);
        if (delivered) {
          for (const listener of job.listeners) {
            if (!ticket.valid())
              break;
            deliver(listener, value, diagnostics);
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
        const registration = (value) => listener(value);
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

  // src/application/session/title_memory.ts
  var memoryCapacity = 1000;
  function createTitleMemory(capacity = memoryCapacity) {
    const titles = new Map;
    const holds = new Map;
    function evict(keep) {
      for (const id of titles.keys()) {
        if (titles.size <= capacity)
          return;
        if (id !== keep && !holds.has(id))
          titles.delete(id);
      }
    }
    return {
      get: (id) => titles.get(id),
      put(id, title) {
        titles.delete(id);
        titles.set(id, title);
        evict(id);
      },
      hold(id) {
        holds.set(id, (holds.get(id) ?? 0) + 1);
        let held = true;
        return () => {
          if (!held)
            return;
          held = false;
          const count = (holds.get(id) ?? 1) - 1;
          if (count > 0)
            holds.set(id, count);
          else
            holds.delete(id);
          evict();
        };
      },
      clear() {
        titles.clear();
      }
    };
  }

  // src/domain/value_objects/card_observation.ts
  function hasNewScore(last, card) {
    return ratingSources.some((source) => card[source] !== null && card[source] !== last?.[source]);
  }
  function overlay(known, last, card) {
    return ratingsFrom((source) => {
      const value = card[source];
      return value !== null && value !== last?.[source] ? value : known[source];
    });
  }
  function remember(last, card) {
    return ratingsFrom((source) => card[source] ?? last?.[source] ?? null);
  }

  // src/domain/entities/rated_title.ts
  class RatedTitle {
    state;
    constructor(state) {
      this.state = state;
    }
    static unseen(key) {
      return new RatedTitle({ key, ratings: noRatings, freshness: never, retry: null, partialCard: false, lastCard: null, coverage: [] });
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
    withCard(card) {
      return overlay(this.state.ratings, this.state.lastCard, card);
    }
    isCurrent(now, policy) {
      return isFresh(this.state.freshness, now) && covers(policy, this.state.coverage);
    }
    lookupVerdict(now, policy) {
      if (blocks(this.state.retry, now))
        return "backoff";
      return !this.state.partialCard && this.isCurrent(now, policy) ? "fresh" : "due";
    }
    satisfies(card, selection, now, policy) {
      if (!this.isCurrent(now, policy) || hasNewScore(this.state.lastCard, card))
        return false;
      return !this.state.partialCard || hasSelected(this.state.ratings, selection);
    }
    beginLookup() {
      return { card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
    }
    observeCard(card, now, policy) {
      if (!hasNewScore(this.state.lastCard, card))
        return false;
      const ratings = this.withCard(card);
      const firstScores = isNever(this.state.freshness) && isEmpty(this.state.ratings);
      this.state = {
        ...this.state,
        ratings,
        lastCard: remember(this.state.lastCard, card),
        freshness: firstScores ? cardSeedFreshness(policy, now) : this.state.freshness,
        coverage: firstScores ? policy.completeWith : this.state.coverage,
        partialCard: (firstScores || this.state.partialCard) && !isCompleteFor(policy, ratings)
      };
      return true;
    }
    completeLookup(lookup, baseline, now, policy) {
      const fillingMissing = baseline.partialCard && isFresh(baseline.freshness, now);
      const { ratings: latest, lastCard } = this.state;
      this.state = {
        key: this.state.key,
        ratings: ratingsFrom((source) => {
          const hostValue = lastCard?.[source] ?? null;
          if (hostValue !== null && (fillingMissing || hostValue !== baseline.card?.[source]))
            return latest[source];
          return lookup[source] ?? latest[source] ?? hostValue;
        }),
        freshness: lookupFreshness(policy, lookup, now),
        retry: null,
        partialCard: false,
        lastCard,
        coverage: policy.completeWith
      };
    }
    failLookup(now, policy) {
      this.state = { ...this.state, retry: failedLookupRetry(policy, now) };
    }
  }

  // src/application/ports/errors/port_error.ts
  class PortError extends Error {
    kind;
    reason;
    constructor(kind, reason) {
      super(kind);
      this.kind = kind;
      this.reason = reason;
    }
    code() {
      return this.port + "." + this.kind;
    }
  }

  // src/application/session/diagnostic_events.ts
  function diagnosticFor(error, fallbackCode) {
    if (!(error instanceof PortError))
      return { code: fallbackCode };
    const cause = error.reason instanceof Error ? error.reason.message : undefined;
    return cause ? { code: error.code(), detail: cause } : { code: error.code() };
  }

  // src/application/session/title_store.ts
  var unavailable = Object.freeze({ status: "unavailable" });
  function createTitleStore(parts) {
    const { repository, epoch, memory, unreadable, order, diagnostics } = parts;
    const reads = new Map;
    function recordRead(id, found) {
      if (found.status !== "unavailable")
        unreadable.readable(id);
      else if (unreadable.mark(id))
        diagnostics.report({ code: "ratings_storage.read_unavailable" });
    }
    return {
      peek: (key) => memory.get(mediaKeyId(key)),
      current: (key) => memory.get(mediaKeyId(key)),
      hold: (key) => memory.hold(mediaKeyId(key)),
      load(key) {
        const id = mediaKeyId(key);
        const hit = memory.get(id);
        if (hit)
          return Promise.resolve(hit);
        const pending = reads.get(id);
        if (pending)
          return pending;
        const ticket = epoch.ticket();
        const result = order.readable(id).then(() => repository.find(key)).catch(() => unavailable).then((found) => {
          if (!ticket.valid())
            return null;
          if (reads.get(id) !== result)
            return memory.get(id) ?? null;
          reads.delete(id);
          recordRead(id, found);
          if (found.status === "unavailable")
            return null;
          const title = found.status === "found" ? found.title : RatedTitle.unseen(key);
          memory.put(id, title);
          return title;
        });
        reads.set(id, result);
        return result;
      },
      save(title) {
        const id = mediaKeyId(title.key);
        reads.delete(id);
        memory.put(id, title);
        if (unreadable.has(id))
          return;
        order.write(id, () => repository.save(title)).catch((error) => diagnostics.report(diagnosticFor(error, "ratings_storage.failed")));
      },
      clear() {
        memory.clear();
        reads.clear();
        unreadable.clear();
        return order.reset(() => repository.clear());
      }
    };
  }

  // src/application/session/unreadable_titles.ts
  var unreadableCapacity = 1000;
  function createUnreadableTitles(capacity = unreadableCapacity) {
    const marks = new Set;
    return {
      mark(id) {
        if (marks.has(id))
          return false;
        marks.add(id);
        const oldest = marks.values().next();
        if (marks.size > capacity && !oldest.done)
          marks.delete(oldest.value);
        return true;
      },
      readable(id) {
        marks.delete(id);
      },
      has: (id) => marks.has(id),
      clear() {
        marks.clear();
      }
    };
  }

  // src/application/use_cases/ratings/clear_ratings_cache.ts
  function createClearRatingsCache(epoch, queue, titles) {
    return () => {
      epoch.advance();
      queue.clear();
      return titles.clear();
    };
  }

  // src/application/dto/title_ratings.ts
  function titleRatingsOf(ratings) {
    return perSource((source) => ratings[source]);
  }
  function selectSources(ratings, selection) {
    return pick(ratings, selection);
  }

  // src/application/use_cases/ratings/observe_card.ts
  function createObserveCard(titles, epoch, clock, policy) {
    return async (media, card) => {
      const ticket = epoch.ticket();
      const stored = await titles.load(media);
      if (!ticket.valid())
        return titleRatingsOf(noRatings);
      const title = titles.current(media) ?? stored ?? RatedTitle.unseen(media);
      if (title.observeCard(card, clock.now(), policy))
        titles.save(title);
      return titleRatingsOf(title.ratings);
    };
  }

  // src/application/use_cases/ratings/refresh_title_ratings.ts
  function createRefreshTitleRatings(deps) {
    const { titles, source, epoch, clock, policy, diagnostics } = deps;
    function fail(title, code, error) {
      diagnostics.report(diagnosticFor(error, code));
      title.failLookup(clock.now(), policy);
      titles.save(title);
      return titleRatingsOf(title.ratings);
    }
    async function lookup(media, interested) {
      const ticket = epoch.ticket();
      const known = titles.current(media) ?? await titles.load(media) ?? RatedTitle.unseen(media);
      if (known.lookupVerdict(clock.now(), policy) !== "due" || !interested())
        return titleRatingsOf(known.ratings);
      const baseline = known.beginLookup();
      let fetched;
      try {
        fetched = { scores: await source.fetch(media) };
      } catch (error) {
        fetched = { error };
      }
      if (!ticket.valid())
        return titleRatingsOf(known.ratings);
      const title = titles.current(media) ?? known;
      if ("error" in fetched)
        return fail(title, "ratings_source.failed", fetched.error);
      try {
        title.completeLookup(fetched.scores, baseline, clock.now(), policy);
      } catch (error) {
        return fail(title, "ratings_lookup.failed", error);
      }
      titles.save(title);
      return titleRatingsOf(title.ratings);
    }
    return (media, output) => deps.queue.subscribe(media, output, (interested) => lookup(media, interested));
  }

  // src/application/use_cases/ratings/show_poster_ratings.ts
  function createShowPosterRatings(titles) {
    return (query) => {
      const title = query.media && titles.peek(query.media);
      return titleRatingsOf(pick(title ? title.withCard(query.card) : query.card, query.selection));
    };
  }

  // src/domain/value_objects/source_selection.ts
  function selectsAny(selection) {
    return ratingSources.some((source) => selection[source]);
  }

  // src/application/dto/poster_query.ts
  function wantsRatings(query) {
    return query.media !== null && selectsAny(query.selection);
  }

  // src/application/session/interest.ts
  function createInterest() {
    const stops = [];
    let active = true;
    return {
      get active() {
        return active;
      },
      add(stop) {
        if (active)
          stops.push(stop);
        else
          stop();
      },
      cancel() {
        active = false;
        stops.splice(0).forEach((stop) => stop());
      }
    };
  }

  // src/application/use_cases/ratings/track_poster_ratings.ts
  var visibilityDelayMs = 300;
  function createTrackPosterRatings(deps) {
    const { titles, epoch, clock, scheduler, diagnostics } = deps;
    function settled(query) {
      return titles.peek(query.media)?.satisfies(query.card, query.selection, clock.now(), deps.policy) === true;
    }
    return (query) => {
      const active = wantsRatings(query) && !settled(query) ? query : null;
      const refreshes = active !== null && query.enrich;
      const ticket = epoch.ticket();
      return {
        refreshes,
        keeps: (tracking) => tracking.pending || !refreshes,
        start(view) {
          let pending = refreshes;
          const interest = createInterest();
          const report = (listener, value) => deliver(listener, value, diagnostics);
          const drawIfCurrent = (ratings) => view.isCurrent() ? view.show(ratings) : undefined;
          const tracking = {
            get pending() {
              return pending;
            },
            redraw() {
              report((ratings) => view.show(ratings), deps.show(query));
            },
            dispose() {
              interest.cancel();
            }
          };
          if (query.media)
            interest.add(titles.hold(query.media));
          tracking.redraw();
          if (!active || !ticket.valid())
            return tracking;
          const { media, card, selection } = active;
          let observed;
          const read = () => observed ??= deps.observe(media, card);
          read().then((ratings) => ticket.valid() ? report(drawIfCurrent, selectSources(ratings, selection)) : undefined);
          if (!refreshes)
            return tracking;
          const refreshed = (ratings) => {
            pending = false;
            return drawIfCurrent(selectSources(ratings, selection));
          };
          interest.add(scheduler.after(visibilityDelayMs, () => {
            if (!view.isCurrent())
              return;
            read().then(() => {
              if (!interest.active || !ticket.valid())
                return;
              if (settled(active))
                report(refreshed, deps.show({ ...query, card: noRatings }));
              else
                interest.add(deps.refresh(media, refreshed));
            });
          }));
          return tracking;
        }
      };
    };
  }

  // src/application/composition/compose_poster_ratings.ts
  function composePosterRatingsParts(ports) {
    const { repository, source, clock, scheduler, diagnostics } = ports;
    const policy = policyFor(source.provides);
    const epoch = createCacheEpoch();
    const titles = createTitleStore({
      repository,
      epoch,
      diagnostics,
      memory: createTitleMemory(),
      unreadable: createUnreadableTitles(),
      order: createPersistenceOrder()
    });
    const queue = createRefreshQueue(epoch, diagnostics);
    const observe = createObserveCard(titles, epoch, clock, policy);
    const refresh = createRefreshTitleRatings({ titles, queue, source, epoch, clock, policy, diagnostics });
    const show = createShowPosterRatings(titles);
    const track = createTrackPosterRatings({ titles, epoch, clock, policy, scheduler, diagnostics, show, observe, refresh });
    const clear = createClearRatingsCache(epoch, queue, titles);
    const service = createPosterRatingsService(track, clear, { tmdbCatalogs: ports.tmdbCatalogs });
    return { service, titles, observe, refresh, show, clear };
  }
  function composePosterRatings(ports) {
    return composePosterRatingsParts(ports).service;
  }

  // src/application/ports/external/ratings_source.ts
  class RatingsSourceError extends PortError {
    port = "ratings_source";
    name = "RatingsSourceError";
  }

  // src/infrastructure/external/cub/cub_detail_url.ts
  var details = "append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images";
  function tmdbLanguage(language) {
    return typeof language === "string" && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(language) ? language : "en";
  }
  function isCubHost(host) {
    return /^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host);
  }
  function cubDetailUrl(host, apiKey, media, language) {
    const imageLanguages = [language.split(/[-_]/)[0], "en", "null"].filter((value, index, list) => list.indexOf(value) === index);
    return "https://tmdb." + host + "/3/" + media.type + "/" + media.id + "?api_key=" + encodeURIComponent(apiKey) + "&" + details + "&include_image_language=" + imageLanguages.join(",") + "&language=" + language;
  }

  // src/infrastructure/external/cub/cub_request.ts
  var hostTimeoutMs = 5000;
  var deadlineMs = 6000;
  function requestJson(request, url) {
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
          resolve(raw);
        }, () => fail(new RatingsSourceError("transport")), null, { dataType: "json" });
      } catch (error) {
        fail(new RatingsSourceError("transport", error));
      }
    });
  }

  // src/infrastructure/external/cub/cub_title_payload.ts
  var cubFields = Object.freeze({ imdb: "imdb_rating", kp: "kp_rating" });
  var cubSources = Object.freeze(Object.keys(cubFields));
  function decodeCubTitle(raw, expected) {
    if (!raw || typeof raw !== "object" || !("id" in raw))
      return "malformed";
    if (parseMediaKey(expected.type, raw.id)?.id !== expected.id)
      return "mismatch";
    const fields = { ...raw };
    return ratingsFrom((source) => (source in cubFields) ? parseScore(fields[cubFields[source]]) : null);
  }

  // src/infrastructure/external/cub/ratings_source.ts
  function cubRatings(connection) {
    return {
      provides: cubSources,
      async fetch(media) {
        let host, key, language;
        try {
          host = connection.domain();
          key = connection.apiKey();
          language = connection.language();
        } catch (error) {
          throw new RatingsSourceError("not_configured", error);
        }
        if (!isCubHost(host) || !key)
          throw new RatingsSourceError("not_configured");
        let url;
        try {
          url = cubDetailUrl(host, key, media, tmdbLanguage(language));
        } catch (error) {
          if (error instanceof URIError)
            throw new RatingsSourceError("not_configured", error);
          throw error;
        }
        let request;
        try {
          request = connection.createRequest();
        } catch (error) {
          throw new RatingsSourceError("transport", error);
        }
        const decoded = decodeCubTitle(await requestJson(request, url), media);
        if (typeof decoded === "string")
          throw new RatingsSourceError(decoded);
        return decoded;
      }
    };
  }

  // src/application/ports/repositories/title_repository.ts
  class RatingsStorageError extends PortError {
    port = "ratings_storage";
    name = "RatingsStorageError";
  }

  // src/infrastructure/repositories/indexeddb/schema/ratings_v1.ts
  var databaseName = "lampa-poster-ratings";
  var ratingsStore = "ratings";
  var expiresIndex = "expires";
  function createVersionOne(db) {
    db.createObjectStore(ratingsStore).createIndex(expiresIndex, "expires");
  }
  var upgrades = Object.freeze([createVersionOne]);
  var databaseVersionAfterUpgrades = upgrades.length;
  function storageKey(key) {
    return key.type + ":" + key.id;
  }
  var v1Fields = Object.freeze({ imdb: "imdb", kp: "kp" });
  var legacyCoverage = Object.freeze(["imdb", "kp"]);
  function encodeScores(ratings) {
    return { [v1Fields.imdb]: ratings.imdb, [v1Fields.kp]: ratings.kp };
  }
  function decodeScores(raw) {
    const fields = { ...raw };
    return ratingsFrom((source) => parseScore(fields[v1Fields[source]]));
  }
  function decodeCoverage(raw) {
    if (!Array.isArray(raw))
      return legacyCoverage;
    return ratingSources.filter((source) => raw.includes(source));
  }
  function encodeTitle(title) {
    const stored = { ...encodeScores(title.ratings), expires: title.freshness.expiresAt };
    if (title.retry)
      stored.retryAfter = title.retry.notBefore;
    if (title.partialCard)
      stored.partialCard = true;
    if (title.lastCard)
      stored.lastCard = encodeScores(title.lastCard);
    if (title.coverage.join() !== legacyCoverage.join())
      stored.sources = [...title.coverage];
    return stored;
  }
  function decodeTitle(raw, key) {
    const freshness = raw && typeof raw === "object" && "expires" in raw && typeof raw.expires === "number" ? freshUntil(raw.expires) : null;
    if (!raw || typeof raw !== "object" || !freshness)
      return null;
    const card = "lastCard" in raw && raw.lastCard;
    return {
      key,
      ratings: decodeScores(raw),
      freshness,
      retry: "retryAfter" in raw && typeof raw.retryAfter === "number" ? retryNotBefore(raw.retryAfter) : null,
      partialCard: "partialCard" in raw && raw.partialCard === true,
      lastCard: card && typeof card === "object" && "imdb" in card && "kp" in card ? decodeScores(card) : null,
      coverage: decodeCoverage("sources" in raw ? raw.sources : undefined)
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_connection.ts
  var storageBudgetMs = 500;
  function indexedDbConnection(factory) {
    let connection;
    function open() {
      if (!factory)
        return Promise.reject(new RatingsStorageError("unavailable"));
      if (connection)
        return connection;
      let request;
      try {
        request = factory.open(databaseName, databaseVersionAfterUpgrades);
      } catch (error) {
        return Promise.reject(new RatingsStorageError("unavailable", error));
      }
      connection = new Promise((resolve, reject) => {
        const stalled = () => reject(new RatingsStorageError("timeout"));
        const timer = setTimeout(stalled, storageBudgetMs);
        request.onupgradeneeded = (event) => {
          for (const step of upgrades.slice(event.oldVersion))
            step(request.result);
        };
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
        let tx;
        let request;
        try {
          tx = db.transaction(ratingsStore, mode);
          request = start(tx.objectStore(ratingsStore));
        } catch (error) {
          return reject(new RatingsStorageError("unavailable", error));
        }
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
    return { transact };
  }

  // src/infrastructure/repositories/indexeddb/stored_titles_limit.ts
  var maxStoredTitles = 1e4;
  function evictExcess(store, keep, limit = maxStoredTitles) {
    const count = store.count();
    count.onsuccess = () => {
      const excess = count.result - limit;
      if (excess <= 0)
        return;
      const oldest = store.index(expiresIndex).getAllKeys(undefined, excess + 1);
      oldest.onsuccess = () => {
        const victims = oldest.result.filter((id) => id !== keep).slice(0, excess);
        for (const victim of victims)
          store.delete(victim);
        const remaining = excess - victims.length;
        if (remaining <= 0)
          return;
        const unindexed = store.getAllKeys(undefined, remaining + 1);
        unindexed.onsuccess = () => {
          for (const victim of unindexed.result.filter((id) => id !== keep).slice(0, remaining))
            store.delete(victim);
        };
      };
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_title_repository.ts
  function indexedDbTitleRepository(factory) {
    const { transact } = indexedDbConnection(factory);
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
        const record = encodeTitle(title.snapshot());
        await transact("readwrite", (store) => {
          const put = store.put(record, key);
          evictExcess(store, key);
          return put;
        });
      },
      async clear() {
        await transact("readwrite", (store) => store.clear());
      }
    };
  }

  // src/infrastructure/system/browser_scheduler.ts
  var browserScheduler = Object.freeze({
    after(ms, run) {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    }
  });

  // src/infrastructure/system/console_diagnostics.ts
  var consoleDiagnostics = Object.freeze({
    report(event) {
      console.debug("[poster-ratings] " + event.code + (event.detail ? ": " + event.detail : ""));
    }
  });

  // src/infrastructure/system/system_clock.ts
  var systemClock = Object.freeze({ now: () => Date.now() });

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
  function isAppReady(event) {
    return isLampaEvent(event) && event.type === "ready";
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

  // src/presentation/lampa/markup/lampa_markup.ts
  var lampaMarkup = Object.freeze({
    poster: ".card",
    detailHeader: ".full-start-new",
    posterRatings: ".card__view",
    posterNativeVote: ".card__vote",
    detailRatings: ".full-start-new__rate-line",
    detailLabels: ".full-start__pg, .full-start__status",
    detailNativeScores: Object.freeze(["rate--tmdb"]),
    collection: ".card--collection",
    activity: ".activity",
    activeActivity: "activity--active"
  });

  // src/presentation/lampa/host/lampa_views.ts
  function activeRatingsView(card, detail) {
    const activity = card.closest(lampaMarkup.activity);
    if (!card.isConnected || activity && !activity.classList.contains(lampaMarkup.activeActivity))
      return null;
    return card.querySelector(detail ? lampaMarkup.detailRatings : lampaMarkup.posterRatings);
  }
  function cardPayload(card, detailMovie, detail) {
    if (detail)
      return detailMovie;
    return card.matches(lampaMarkup.collection) ? null : card.card_data;
  }
  function detailHeader(body) {
    return body.matches(lampaMarkup.detailHeader) ? body : body.querySelector(lampaMarkup.detailHeader);
  }

  // src/presentation/lampa/host/observe_cards.ts
  var owners = lampaMarkup.poster + ", " + lampaMarkup.detailHeader;
  var addedElements = [owners, lampaMarkup.posterRatings, lampaMarkup.detailRatings, lampaMarkup.detailLabels].join(", ");
  var ratingViews = lampaMarkup.posterRatings + ", " + lampaMarkup.detailRatings;
  function observeCards(document2, update, detach, isKnownDetail, ownedSelector) {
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
      if (element.matches(lampaMarkup.poster) || isKnownDetail(element)) {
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
        if (target instanceof HTMLElement && target.matches(ratingViews) && Array.from(mutation.removedNodes).some((node) => node instanceof HTMLElement && node.matches(ownedSelector))) {
          const owner = target.closest(owners);
          if (owner && visible.has(owner))
            redraw.add(owner);
        }
      }
      redraw.forEach(update);
    }).observe(document2.body, { childList: true, subtree: true });
    document2.querySelectorAll(lampaMarkup.poster).forEach(observe);
    for (const event of ["visible", "update"])
      document2.addEventListener(event, ({ target }) => {
        if (target instanceof HTMLElement && target.matches(lampaMarkup.poster)) {
          observe(target);
          if (visible.has(target))
            queueMicrotask(() => update(target));
        }
      }, true);
    const shown = visible;
    return { visible: shown, observe };
  }

  // src/presentation/lampa/sources/displayed_sources.ts
  var displayedSources = Object.freeze({
    imdb: Object.freeze({ label: "IMDb", setting: "Show IMDb", cardField: "imdb_rating", nativeScore: "rate--imdb" }),
    kp: Object.freeze({ label: "KP", setting: "Show Kinopoisk", cardField: "kp_rating", nativeScore: "rate--kp" })
  });
  var displayOrder = Object.freeze(Object.keys(displayedSources));
  function perDisplayedSource(read) {
    return Object.fromEntries(displayOrder.map((source) => [source, read(source)]));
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
      ...perDisplayedSource((source) => scalar(data[displayedSources[source].cardField]))
    };
  }

  // src/presentation/lampa/presenters/detail_ratings_presenter.ts
  function presentDetailRatings(ratings) {
    return {
      scores: displayOrder.map((source) => {
        const value = ratings[source];
        return { source, label: value ? displayedSources[source].label + " " + value : null };
      }),
      replacesNative: displayOrder.some((source) => ratings[source] !== null)
    };
  }

  // src/presentation/lampa/presenters/poster_badge_presenter.ts
  function presentPosterBadge(ratings) {
    const parts = displayOrder.flatMap((source) => {
      const value = ratings[source];
      return value ? [displayedSources[source].label + " " + value] : [];
    });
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
    const toggles = [
      ...displayOrder.map((source) => [source, displayedSources[source].setting]),
      ["enrich", "Fetch and refresh ratings through CUB"]
    ];
    for (const [key, name] of toggles) {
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
    return () => ({ ...perDisplayedSource((source) => enabled(source)), enrich: enabled("enrich") });
  }

  // src/presentation/lampa/views/plugin_markers.ts
  var pluginMarkers = Object.freeze({
    posterBadge: "lampa-poster-ratings",
    posterHasRatings: "has-poster-ratings",
    detailScore: "lpr-detail-score",
    detailActive: "lpr-detail-active",
    detailSourceAttribute: "data-lpr-source"
  });
  var ownedSelector = "." + pluginMarkers.posterBadge + ", [" + pluginMarkers.detailSourceAttribute + "]";

  // src/presentation/lampa/views/badge_view.ts
  function drawBadge(view, model) {
    let badge = view.querySelector(":scope > ." + pluginMarkers.posterBadge);
    if (!model.label) {
      badge?.remove();
      if (view.classList.contains(pluginMarkers.posterHasRatings))
        view.classList.remove(pluginMarkers.posterHasRatings);
      return;
    }
    if (!badge) {
      badge = view.ownerDocument.createElement("span");
      badge.className = pluginMarkers.posterBadge;
      view.appendChild(badge);
    }
    if (badge.textContent !== model.label)
      badge.textContent = model.label;
    if (!view.classList.contains(pluginMarkers.posterHasRatings))
      view.classList.add(pluginMarkers.posterHasRatings);
  }

  // src/presentation/lampa/views/detail_ratings_view.ts
  function drawDetailRatings(row, model) {
    let next = row.querySelector(lampaMarkup.detailLabels.split(", ").map((label) => ":scope > " + label).join(", "));
    for (const { source, label } of [...model.scores].reverse()) {
      let badge = row.querySelector(":scope > [" + pluginMarkers.detailSourceAttribute + '="' + source + '"]');
      if (!label) {
        badge?.remove();
        continue;
      }
      if (!badge) {
        badge = row.ownerDocument.createElement("div");
        badge.className = pluginMarkers.detailScore;
        badge.setAttribute(pluginMarkers.detailSourceAttribute, source);
      }
      if (!badge.parentNode || next && badge.nextElementSibling !== next)
        row.insertBefore(badge, next);
      if (badge.textContent !== label)
        badge.textContent = label;
      next = badge;
    }
    row.classList.toggle(pluginMarkers.detailActive, model.replacesNative);
  }

  // src/presentation/lampa/views/styles.ts
  var badgeStyle = "." + pluginMarkers.posterHasRatings + " > " + lampaMarkup.posterNativeVote + "{display:none!important}" + "." + pluginMarkers.posterBadge + "{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;" + "background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}";
  var nativeScores = Object.freeze([...lampaMarkup.detailNativeScores, ...displayOrder.map((source) => displayedSources[source].nativeScore)]);
  var detailStyle = nativeScores.map((native) => "." + pluginMarkers.detailActive + " > ." + native).join(",") + "{display:none!important}" + "." + pluginMarkers.detailScore + "{display:inline-flex;align-items:center;flex:none;white-space:nowrap;" + "padding:.15em .4em;border-radius:.25em;background:rgba(0,0,0,.45);color:#fff}";
  function installStyles(document2) {
    const style = document2.createElement("style");
    style.textContent = badgeStyle + detailStyle;
    document2.head.appendChild(style);
  }

  // src/presentation/lampa/controllers/poster_controller.ts
  function present(host, service, document2) {
    const detailMovies = new WeakMap;
    const bindings = new WeakMap;
    installStyles(document2);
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
        return service.prepare(readCard(cardPayload(card, detailMovies.get(card), detail)), readPreferences());
      };
      const plan = prepare();
      const old = bindings.get(card);
      if (old?.tracking && old.signature === plan.signature && old.view === view && plan.keeps(old.tracking)) {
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
    const { visible, observe } = observeCards(document2, update, detach, (card) => detailMovies.has(card), ownedSelector);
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

  // src/presentation/lampa/host/lampa_catalogs.ts
  var lampaTmdbCatalogs = Object.freeze(["cub", "tmdb"]);

  // src/presentation/lampa/host/lampa_cub_connection.ts
  var text = (value) => typeof value === "string" ? value : "";
  function lampaCubConnection(host) {
    return {
      domain: () => text(host.Manifest?.cub_domain),
      apiKey: () => text(host.TMDB?.key?.()),
      language: () => host.Storage.field("tmdb_lang"),
      createRequest: () => new host.Reguest
    };
  }

  // src/presentation/lampa/host/lampa_ready.ts
  function whenLampaReady(start, isReady) {
    const host = window.Lampa;
    if (!host)
      return;
    const once = () => {
      if (window.lampaPosterRatingsLoaded)
        return;
      window.lampaPosterRatingsLoaded = true;
      start(host);
    };
    if (window.appready)
      once();
    else
      host.Listener.follow("app", (event) => {
        if (isReady(event))
          once();
      });
  }

  // src/bootstrap.ts
  whenLampaReady((host) => {
    let factory;
    try {
      factory = window.indexedDB;
    } catch {}
    const service = composePosterRatings({
      repository: indexedDbTitleRepository(factory),
      source: cubRatings(lampaCubConnection(host)),
      clock: systemClock,
      scheduler: browserScheduler,
      diagnostics: consoleDiagnostics,
      tmdbCatalogs: lampaTmdbCatalogs
    });
    present(host, service, document);
  }, isAppReady);
})();
