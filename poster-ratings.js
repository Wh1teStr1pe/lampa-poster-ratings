(() => {
  // src/domain/value_objects/ratings.ts
  var emptyRatings = { imdb: null, kp: null };
  function score(raw) {
    if (typeof raw !== "number" && typeof raw !== "string")
      return null;
    const text = String(raw).trim().replace(",", ".");
    if (!/^\d+(?:\.\d+)?$/.test(text))
      return null;
    const value = Number(text);
    return value >= 1 && value <= 10 ? value.toFixed(1) : null;
  }
  function mediaKey(type, raw) {
    if (typeof raw !== "string" && typeof raw !== "number")
      return null;
    const id = String(raw);
    return /^[1-9]\d*$/.test(id) ? { type, id } : null;
  }
  function cacheKey(media) {
    return media.type + ":" + media.id;
  }

  // src/application/use_cases/shared_rating_requests.ts
  async function notifyRatings(listener, ratings) {
    try {
      await listener(ratings);
    } catch {}
  }
  function shareRatingRequests() {
    const jobs = new Map;
    let active = 0;
    let generation = 0;
    async function run(key, job) {
      const version = generation;
      let ratings;
      try {
        ratings = await job.load(() => job.listeners.size > 0);
      } finally {
        if (jobs.get(key) === job)
          jobs.delete(key);
        if (ratings) {
          for (const update of job.listeners) {
            if (version !== generation)
              break;
            notifyRatings(update, ratings);
          }
        }
        job.listeners.clear();
        active--;
        pump();
      }
    }
    function pump() {
      for (const [key, job] of jobs) {
        if (active >= 2)
          break;
        if (job.running)
          continue;
        job.running = true;
        active++;
        run(key, job);
      }
    }
    return {
      subscribe(media, update, load) {
        const key = cacheKey(media);
        const job = jobs.get(key) ?? { load, listeners: new Set, running: false };
        const listener = (ratings) => update(ratings);
        job.listeners.add(listener);
        jobs.set(key, job);
        pump();
        return () => {
          job.listeners.delete(listener);
          if (!job.running && !job.listeners.size && jobs.get(key) === job)
            jobs.delete(key);
        };
      },
      clear() {
        generation++;
        for (const job of jobs.values())
          job.listeners.clear();
        jobs.clear();
      }
    };
  }

  // src/application/use_cases/create_display_poster_ratings.ts
  function createDisplayPosterRatings(lookup) {
    let generation = 0;
    return {
      clear() {
        generation++;
        return lookup.clear();
      },
      prepare(input, options) {
        const media = input && mediaKey(input.type, input.id);
        const imdb = score(input?.imdb);
        const kp = score(input?.kp);
        const direct = { imdb, kp };
        const select = (cached) => ({
          imdb: options.imdb ? cached.imdb : null,
          kp: options.kp ? cached.kp : null
        });
        const request = {
          signature: JSON.stringify([media && cacheKey(media), imdb, kp, options.imdb, options.kp, options.enrich]),
          current: (previous) => select(media ? lookup.peek(media, direct, previous) : direct)
        };
        if (media && (options.imdb || options.kp) && !lookup.fresh(media, direct, options)) {
          const version = generation;
          let pending;
          const read = () => pending ??= lookup.cached(media, direct);
          request.cached = async () => version === generation ? select(await read()) : select(direct);
          if (options.enrich)
            request.refresh = (draw) => {
              if (version !== generation)
                return () => {};
              let interested = true;
              let cancel;
              read().then((observed) => {
                if (!interested || version !== generation)
                  return;
                if (lookup.fresh(media, direct, options))
                  notifyRatings(draw, select(lookup.peek(media)));
                else
                  cancel = lookup.refresh(media, (ratings) => draw(select(ratings)), observed);
              });
              return () => {
                interested = false;
                cancel?.();
              };
            };
        }
        return request;
      }
    };
  }

  // src/application/use_cases/ratings_cache.ts
  function createRatingsCache(repository) {
    const memory = new Map;
    const reads = new Map;
    let mutations = Promise.resolve();
    const writes = new Map;
    const unread = new Set;
    let reset = mutations;
    let generation = 0;
    function remember(key, entry) {
      memory.delete(key);
      memory.set(key, entry);
      const oldest = memory.keys().next();
      if (memory.size > 1000 && !oldest.done)
        memory.delete(oldest.value);
    }
    function enqueue(action) {
      const result = mutations.then(action);
      mutations = result.catch(() => {});
      return result;
    }
    function read(key) {
      const hit = memory.get(key);
      if (hit)
        return Promise.resolve(hit);
      const pending = reads.get(key);
      if (pending)
        return pending;
      const version = generation;
      const result = (writes.get(key) ?? reset).then(() => repository.read(key)).then((entry) => ({ entry, readable: true }), () => ({ entry: null, readable: false })).then(({ entry, readable }) => {
        if (version !== generation)
          return null;
        if (reads.get(key) !== result)
          return memory.get(key) ?? null;
        if (readable)
          unread.delete(key);
        else
          unread.add(key);
        if (entry)
          remember(key, entry);
        reads.delete(key);
        return entry;
      });
      reads.set(key, result);
      return result;
    }
    return {
      peek: (key) => memory.get(key),
      read,
      write(key, entry) {
        reads.delete(key);
        remember(key, entry);
        if (unread.has(key))
          return;
        enqueue(() => repository.write(key, entry));
        const settled = mutations;
        writes.set(key, settled);
        settled.then(() => {
          if (writes.get(key) === settled)
            writes.delete(key);
        });
      },
      clear() {
        generation++;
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

  // src/application/use_cases/poster_ratings.ts
  var missing = { ...emptyRatings, expires: 0 };
  var day = 86400000;
  function changedCard(prior, direct) {
    return Boolean(direct.imdb && direct.imdb !== prior?.lastCard?.imdb || direct.kp && direct.kp !== prior?.lastCard?.kp);
  }
  function withCard(prior, direct) {
    return {
      imdb: direct.imdb && direct.imdb !== prior?.lastCard?.imdb ? direct.imdb : prior?.imdb ?? null,
      kp: direct.kp && direct.kp !== prior?.lastCard?.kp ? direct.kp : prior?.kp ?? null
    };
  }
  function createPosterRatings(repository, source, now) {
    const cache = createRatingsCache(repository);
    let generation = 0;
    const requests = shareRatingRequests();
    async function load(media, interested, observed) {
      const version = generation;
      const key = cacheKey(media);
      const prior = cache.peek(key) ?? observed ?? await cache.read(key);
      if (prior?.retryAfter !== undefined && prior.retryAfter > now())
        return prior;
      if (!interested() || prior && !prior.partialCard && prior.expires > now())
        return prior ?? emptyRatings;
      let entry;
      try {
        let updated = function(field) {
          const hostValue = latest?.lastCard?.[field];
          if (hostValue && (fillingMissing || hostValue !== prior?.lastCard?.[field]))
            return latest[field];
          return scores[field] ?? latest?.[field] ?? hostValue ?? null;
        };
        const scores = await source.fetch(media);
        const latest = cache.peek(key) ?? prior;
        const fillingMissing = prior?.partialCard && prior.expires > now();
        entry = {
          ...latest?.lastCard && { lastCard: latest.lastCard },
          imdb: updated("imdb"),
          kp: updated("kp"),
          expires: now() + (scores.imdb && scores.kp ? 7 * day : day)
        };
      } catch {
        const latest = cache.peek(key) ?? prior;
        entry = {
          ...latest ?? missing,
          retryAfter: now() + 300000
        };
      }
      if (version === generation)
        cache.write(key, entry);
      return entry;
    }
    return {
      peek(media, direct = emptyRatings, fallback = direct) {
        const entry = cache.peek(cacheKey(media));
        return entry ? withCard(entry, direct) : fallback;
      },
      fresh(media, direct, enabled) {
        const prior = cache.peek(cacheKey(media));
        if (!prior || prior.expires <= now() || changedCard(prior, direct))
          return false;
        return !prior.partialCard || (!enabled.imdb || !!prior.imdb) && (!enabled.kp || !!prior.kp);
      },
      async cached(media, direct = emptyRatings) {
        const key = cacheKey(media);
        const version = generation;
        const stored = await cache.read(key);
        if (version !== generation)
          return missing;
        const prior = cache.peek(key) ?? stored;
        if (!changedCard(prior, direct))
          return prior ?? missing;
        const ratings = withCard(prior, direct);
        const lastCard = {
          imdb: direct.imdb ?? prior?.lastCard?.imdb ?? null,
          kp: direct.kp ?? prior?.lastCard?.kp ?? null
        };
        const firstScores = !prior || prior.expires === 0 && !prior.imdb && !prior.kp;
        const partialCard = (firstScores || prior?.partialCard) && !(ratings.imdb && ratings.kp);
        const entry = {
          ...ratings,
          lastCard,
          expires: firstScores ? now() + 7 * day : prior.expires,
          ...prior?.retryAfter !== undefined && { retryAfter: prior.retryAfter },
          ...partialCard && { partialCard: true }
        };
        cache.write(key, entry);
        return entry;
      },
      refresh(media, update, observed) {
        return requests.subscribe(media, update, (interested) => load(media, interested, observed));
      },
      clear() {
        generation++;
        requests.clear();
        return cache.clear();
      }
    };
  }

  // src/infrastructure/cub/ratings_response.ts
  function parseRatingsResponse(raw, expected) {
    if (!raw || typeof raw !== "object" || !("id" in raw))
      return null;
    if (mediaKey(expected.type, raw.id)?.id !== expected.id)
      return null;
    return {
      imdb: score("imdb_rating" in raw && raw.imdb_rating),
      kp: score("kp_rating" in raw && raw.kp_rating)
    };
  }

  // src/infrastructure/cub/ratings_source.ts
  var details = "append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images";
  function detailQuery(language) {
    const tmdbLanguage = typeof language === "string" && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(language) ? language : "en";
    const imageLanguages = [tmdbLanguage.split(/[-_]/)[0], "en", "null"].filter((value, index, list) => list.indexOf(value) === index);
    return details + "&include_image_language=" + imageLanguages.join(",") + "&language=" + tmdbLanguage;
  }
  function cubRatings(domain, apiKey, language, createRequest) {
    return {
      async fetch(media) {
        const host = domain();
        const key = apiKey();
        if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host) || !key)
          throw new Error("CUB unavailable");
        const url = "https://tmdb." + host + "/3/" + media.type + "/" + media.id + "?api_key=" + encodeURIComponent(key) + "&" + detailQuery(language());
        const request = createRequest();
        return new Promise((resolve, reject) => {
          const fail = () => {
            clearTimeout(timer);
            reject(new Error("CUB lookup failed"));
          };
          const timer = setTimeout(async () => {
            fail();
            try {
              await request.clear?.();
            } catch {}
          }, 6000);
          try {
            request.timeout?.(5000);
            request.native(url, (raw) => {
              clearTimeout(timer);
              const ratings = parseRatingsResponse(raw, media);
              if (ratings === null)
                return fail();
              resolve(ratings);
            }, fail, null, { dataType: "json" });
          } catch {
            fail();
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
  function encodeEntry(entry) {
    const stored = { imdb: entry.imdb, kp: entry.kp, expires: entry.expires };
    if (entry.retryAfter !== undefined)
      stored.retryAfter = entry.retryAfter;
    if (entry.partialCard)
      stored.partialCard = true;
    if (entry.lastCard)
      stored.lastCard = { imdb: entry.lastCard.imdb, kp: entry.lastCard.kp };
    return stored;
  }
  function decodeEntry(raw) {
    if (!raw || typeof raw !== "object" || !("expires" in raw) || typeof raw.expires !== "number" || !Number.isFinite(raw.expires))
      return null;
    const card = "lastCard" in raw && raw.lastCard;
    const lastCard = card && typeof card === "object" && "imdb" in card && "kp" in card ? { imdb: score(card.imdb), kp: score(card.kp) } : undefined;
    return {
      ..."retryAfter" in raw && typeof raw.retryAfter === "number" && Number.isFinite(raw.retryAfter) && { retryAfter: raw.retryAfter },
      ..."partialCard" in raw && raw.partialCard === true && { partialCard: true },
      ...lastCard && { lastCard },
      expires: raw.expires,
      imdb: score("imdb" in raw && raw.imdb),
      kp: score("kp" in raw && raw.kp)
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_ratings.ts
  var maxTitles = 1e4;
  var storageBudgetMs = 500;
  function indexedDbRatings(factory) {
    let connection;
    function open() {
      if (!factory)
        return Promise.reject(new Error("IndexedDB unavailable"));
      if (connection)
        return connection;
      const request = factory.open(databaseName, databaseVersion);
      connection = new Promise((resolve, reject) => {
        const unavailable = () => reject(new Error("IndexedDB open unavailable"));
        const timer = setTimeout(unavailable, storageBudgetMs);
        request.onupgradeneeded = () => createVersionOne(request.result);
        request.onerror = () => {
          clearTimeout(timer);
          connection = undefined;
          reject(request.error);
        };
        request.onblocked = unavailable;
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
          reject(new Error("IndexedDB transaction timed out"));
        }, storageBudgetMs);
        tx.oncomplete = () => {
          clearTimeout(timer);
          resolve(request.result);
        };
        tx.onabort = () => {
          clearTimeout(timer);
          reject(tx.error ?? new Error("IndexedDB transaction aborted"));
        };
      });
    }
    return {
      async read(key) {
        return decodeEntry(await transact("readonly", (store) => store.get(key)));
      },
      async write(key, entry) {
        await transact("readwrite", (store) => {
          const put = store.put(encodeEntry(entry), key);
          const count = store.count();
          count.onsuccess = () => {
            const excess = count.result - maxTitles;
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

  // src/presentation/lampa/badge.ts
  var badgeStyle = ".has-poster-ratings > .card__vote{display:none!important}" + ".lampa-poster-ratings{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;" + "background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}";
  function drawBadge(view, ratings) {
    const label = [ratings.imdb && "IMDb " + ratings.imdb, ratings.kp && "KP " + ratings.kp].filter(Boolean).join(" · ");
    let badge = view.querySelector(":scope > .lampa-poster-ratings");
    if (!label) {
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
    if (badge.textContent !== label)
      badge.textContent = label;
    if (!view.classList.contains("has-poster-ratings"))
      view.classList.add("has-poster-ratings");
  }

  // src/presentation/lampa/detail_ratings.ts
  var detailStyle = ".lpr-detail-active > .rate--tmdb,.lpr-detail-active > .rate--imdb," + ".lpr-detail-active > .rate--kp{display:none!important}" + ".lpr-detail-score{display:inline-flex;align-items:center;flex:none;white-space:nowrap;" + "padding:.15em .4em;border-radius:.25em;background:rgba(0,0,0,.45);color:#fff}";
  function drawDetailRatings(row, ratings) {
    const age = row.querySelector(":scope > .full-start__pg, :scope > .full-start__status");
    let next = age;
    for (const [source, title] of [["kp", "KP"], ["imdb", "IMDb"]]) {
      let badge = row.querySelector(':scope > [data-lpr-source="' + source + '"]');
      const value = ratings[source];
      if (!value) {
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
      const label = title + " " + value;
      if (badge.textContent !== label)
        badge.textContent = label;
      next = badge;
    }
    row.classList.toggle("lpr-detail-active", Boolean(ratings.imdb || ratings.kp));
  }

  // src/presentation/lampa/read_card.ts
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
    const trusted = !data.source || data.source === "cub" || data.source === "tmdb";
    return {
      type,
      id: scalar(data.tmdb_id ?? (trusted ? data.id : null)),
      imdb: scalar(data.imdb_rating),
      kp: scalar(data.kp_rating)
    };
  }

  // src/presentation/lampa/settings.ts
  function settings(host, change, clear) {
    const component = "poster_ratings";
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

  // src/presentation/lampa/observe_cards.ts
  var owners = ".card, .full-start-new";
  var addedElements = owners + ", .card__view, .full-start-new__rate-line, .full-start__pg, .full-start__status";
  function observeCards(update, detach, isKnownDetail) {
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
        if (target instanceof HTMLElement && target.matches(".card__view, .full-start-new__rate-line") && Array.from(mutation.removedNodes).some((node) => node instanceof HTMLElement && node.matches(".lampa-poster-ratings, [data-lpr-source]"))) {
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

  // src/presentation/lampa/host_event.ts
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

  // src/presentation/lampa/posters.ts
  function present(host, service) {
    const detailMovies = new WeakMap;
    const bindings = new WeakMap;
    const style = document.createElement("style");
    style.textContent = badgeStyle + detailStyle;
    document.head.appendChild(style);
    const readOptions = settings(host, refresh, async () => {
      try {
        await service.clear();
      } finally {
        for (const card of visible)
          detach(card);
        refresh();
      }
    });
    function detach(card) {
      bindings.get(card)?.dispose();
      bindings.delete(card);
    }
    function update(card) {
      const detail = detailMovies.has(card);
      const viewSelector = detail ? ".full-start-new__rate-line" : ".card__view";
      const activeView = () => {
        const activity = card.closest(".activity");
        if (!card.isConnected || activity && !activity.classList.contains("activity--active"))
          return null;
        return card.querySelector(viewSelector);
      };
      const view = activeView();
      if (!view) {
        detach(card);
        return;
      }
      const prepare = () => {
        const data = detail ? detailMovies.get(card) : card.card_data;
        const input = !detail && card.matches(".card--collection") ? null : readCard(data);
        return service.prepare(input, readOptions());
      };
      const request = prepare();
      const signature = request.signature;
      const old = bindings.get(card);
      if (old?.signature === signature && old.view === view && (old.refreshing || !request.refresh)) {
        old.redraw();
        return;
      }
      detach(card);
      let timer;
      let cancel;
      let previous;
      const binding = {
        signature,
        view,
        refreshing: Boolean(request.refresh),
        redraw(displayed = request.current(previous)) {
          previous = displayed;
          if (detail)
            drawDetailRatings(view, displayed);
          else
            drawBadge(view, displayed);
        },
        dispose() {
          clearTimeout(timer);
          cancel?.();
        }
      };
      bindings.set(card, binding);
      const isCurrent = () => {
        if (bindings.get(card) !== binding)
          return false;
        if (activeView() === view && prepare().signature === signature)
          return true;
        update(card);
        return false;
      };
      const drawIfCurrent = (ratings) => {
        if (!isCurrent())
          return;
        binding.redraw(ratings);
      };
      binding.redraw();
      request.cached?.().then(drawIfCurrent);
      const refresh2 = request.refresh;
      if (refresh2)
        timer = setTimeout(() => {
          if (isCurrent())
            cancel = refresh2((ratings) => {
              binding.refreshing = false;
              drawIfCurrent(ratings);
            });
        }, 300);
    }
    function refresh() {
      for (const card of visible)
        update(card);
    }
    const { visible, observe } = observeCards(update, detach, (card) => detailMovies.has(card));
    host.Listener.follow("full", (event) => {
      const detail = readDetailEvent(event);
      if (!detail)
        return;
      const body = detail.element;
      const header = body.matches(".full-start-new") ? body : body.querySelector(".full-start-new");
      if (!header)
        return;
      detailMovies.set(header, detail.movie);
      observe(header);
      if (visible.has(header))
        update(header);
    });
    host.Listener.follow("activity", (event) => {
      if (isLampaEvent(event) && (event.type === "start" || event.type === "archive"))
        requestAnimationFrame(refresh);
    });
  }

  // src/bootstrap.ts
  function bootstrap(host) {
    if (window.lampaPosterRatingsLoaded)
      return;
    window.lampaPosterRatingsLoaded = true;
    const source = cubRatings(() => host.Manifest?.cub_domain ?? "", () => host.TMDB?.key?.() ?? "", () => host.Storage.field("tmdb_lang"), () => new host.Reguest);
    let factory;
    try {
      factory = window.indexedDB;
    } catch {}
    const lookup = createPosterRatings(indexedDbRatings(factory), source, Date.now);
    present(host, createDisplayPosterRatings(lookup));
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
