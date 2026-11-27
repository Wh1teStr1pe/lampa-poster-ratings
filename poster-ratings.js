(() => {
    'use strict';

    const Lampa = window.Lampa;
    if (!Lampa || window.lampaPosterRatingsLoaded) return;
    window.lampaPosterRatingsLoaded = true;

    const component = 'poster_ratings';
    const selector = '.card:not(.card--collection)';
    const week = 7 * 24 * 60 * 60 * 1000;
    const retryDelay = 5 * 60 * 1000;
    const badgeClass = 'lampa-poster-ratings';
    const memory = new Map();
    const jobs = new Map();
    const visible = new Set();
    const badges = new WeakMap();
    let options;
    let database;
    let active = 0;
    let frame = 0;
    let started = false;

    function rating(value) {
        if (typeof value !== 'string' && typeof value !== 'number') return null;
        if (!/^\d+(?:[.,]\d+)?$/.test(String(value).trim())) return null;
        const number = Number(String(value).replace(',', '.'));
        return number >= 1 && number <= 10 ? number.toFixed(1) : null;
    }

    function ratings(data) {
        return { imdb: rating(data?.imdb_rating), kp: rating(data?.kp_rating) };
    }

    function identity(data) {
        if (!data || data.profile_path || data.known_for_department ||
            data.episode_number != null ||
            (data.media_type && !['movie', 'tv'].includes(data.media_type)) ||
            (data.source && !['cub', 'tmdb'].includes(data.source))) return null;

        const id = String(data.tmdb_id || data.id || '');
        if (!/^[1-9]\d*$/.test(id)) return null;
        const type = data.media_type || (data.first_air_date || data.original_name || data.name ? 'tv' : 'movie');
        return { id, type, key: type + ':' + id };
    }

    function openCache() {
        return new Promise((resolve) => {
            if (!window.indexedDB) return resolve(null);
            const request = window.indexedDB.open('lampa-poster-ratings', 1);
            request.onupgradeneeded = () => {
                const store = request.result.createObjectStore('ratings');
                store.createIndex('expires', 'expires');
            };
            request.onsuccess = () => {
                const db = request.result;
                db.onversionchange = () => db.close();
                const index = db.transaction('ratings', 'readwrite').objectStore('ratings').index('expires');
                const expired = index.openCursor(IDBKeyRange.upperBound(Date.now()));
                expired.onsuccess = () => {
                    const cursor = expired.result;
                    if (cursor) {
                        cursor.delete();
                        cursor.continue();
                    }
                };
                resolve(db);
            };
            request.onerror = request.onblocked = () => resolve(null);
        }).catch(() => null);
    }

    async function readCache(key) {
        const db = await (database ??= openCache());
        if (!db) return null;
        return new Promise((resolve) => {
            const request = db.transaction('ratings').objectStore('ratings').get(key);
            request.onsuccess = () => resolve(request.result?.expires > Date.now() ? request.result : null);
            request.onerror = () => resolve(null);
        }).catch(() => null);
    }

    async function saveCache(key, entry) {
        const db = await (database ??= openCache());
        if (!db) return;
        try {
            db.transaction('ratings', 'readwrite').objectStore('ratings').put(entry, key);
        } catch {
            // An unavailable database falls back to the in-memory cache.
        }
    }

    function fetchRatings(item) {
        const domain = Lampa.Manifest?.cub_domain;
        const apiKey = Lampa.TMDB?.key?.();
        if (!domain || !/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(domain) || !apiKey) return Promise.resolve(null);

        const url = 'https://tmdb.' + domain + '/3/' + item.type + '/' + item.id +
            '?api_key=' + encodeURIComponent(apiKey);
        return new Promise((resolve) => {
            const request = new Lampa.Reguest();
            const done = (value) => {
                clearTimeout(timer);
                resolve(value);
            };
            const timer = setTimeout(() => {
                done(null);
                request.clear?.();
            }, 6000);
            request.timeout?.(5000);
            try {
                request.native(url, (data) => {
                    done(String(data?.id) === item.id ? ratings(data) : null);
                }, () => done(null), null, { dataType: 'json' });
            } catch {
                done(null);
            }
        }).catch(() => null);
    }

    function cached(key) {
        const entry = memory.get(key);
        return entry?.expires > Date.now() ? entry : null;
    }

    function isVisible(card) {
        if (!card.isConnected || !visible.has(card)) return false;
        const activity = card.closest('.activity');
        return !activity || activity.classList.contains('activity--active');
    }

    function needsRatings(card, item) {
        if (!isVisible(card) || identity(card.card_data)?.key !== item.key) return false;
        const direct = ratings(card.card_data);
        return (options.imdb && !direct.imdb) || (options.kp && !direct.kp);
    }

    async function load(job) {
        let entry = await readCache(job.item.key);
        if (!entry && options.enrich &&
            [...job.cards].some((card) => needsRatings(card, job.item))) {
            const result = await fetchRatings(job.item);
            entry = { ...(result || {}), expires: Date.now() + (result ? week : retryDelay) };
            if (result) void saveCache(job.item.key, entry);
        }
        if (entry) {
            memory.delete(job.item.key);
            memory.set(job.item.key, entry);
            if (memory.size > 1000) memory.delete(memory.keys().next().value);
        }
        jobs.delete(job.item.key);
        active--;
        for (const card of job.cards) {
            if (isVisible(card)) render(card, false);
        }
        pump();
    }

    function pump() {
        if (!options.enrich) return;
        for (const [key, job] of jobs) {
            if (job.running) continue;
            if (![...job.cards].some((card) => needsRatings(card, job.item))) {
                jobs.delete(key);
                continue;
            }
            if (active >= 2) continue;
            job.running = true;
            active++;
            void load(job);
        }
    }

    function render(card, enqueue = true) {
        const view = card.querySelector('.card__view');
        if (!view) return;
        const data = card.card_data;
        const item = identity(data);
        const direct = ratings(data);
        const entry = item && cached(item.key);
        const imdb = options.imdb && (direct.imdb || entry?.imdb);
        const kp = options.kp && (direct.kp || entry?.kp);
        const labels = data && card.matches(selector) && !data.profile_path &&
            !data.known_for_department && (data.episode_number == null) &&
            (!data.media_type || ['movie', 'tv'].includes(data.media_type))
            ? [imdb && 'IMDb ' + imdb, kp && 'КП ' + kp].filter(Boolean)
            : [];
        let badge = badges.get(view);
        if (labels.length) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = badgeClass;
                view.appendChild(badge);
                badges.set(view, badge);
            }
            const label = labels.join(' · ');
            if (badge.textContent !== label) badge.textContent = label;
        } else if (badge) {
            badge.remove();
            badges.delete(view);
        }
        if (!enqueue || !item || !options.enrich || entry ||
            !((options.imdb && !imdb) || (options.kp && !kp))) return;

        if (!jobs.has(item.key)) jobs.set(item.key, { item, cards: new Set(), running: false });
        jobs.get(item.key).cards.add(card);
    }

    function scheduleRender() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            for (const card of visible) {
                if (!card.isConnected) visible.delete(card);
                else if (isVisible(card)) render(card);
            }
            pump();
        });
    }

    function refreshOptions() {
        const enabled = (key) => {
            const value = Lampa.Storage.field(component + '_' + key);
            return value !== false && value !== 'false';
        };
        options = { imdb: enabled('imdb'), kp: enabled('kp'), enrich: enabled('enrich') };
        if (!options.enrich || (!options.imdb && !options.kp)) {
            for (const [key, job] of jobs) {
                if (!job.running) jobs.delete(key);
            }
        }
        scheduleRender();
    }

    function start() {
        if (started) return;
        started = true;
        Lampa.SettingsApi.addComponent({
            component,
            name: 'Оценки на постерах',
            icon: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>',
        });
        for (const [key, name] of [
            ['imdb', 'Показывать IMDb'],
            ['kp', 'Показывать Кинопоиск'],
            ['enrich', 'Загружать недостающие оценки через CUB'],
        ]) {
            Lampa.SettingsApi.addParam({
                component,
                param: { name: component + '_' + key, type: 'trigger', default: true },
                field: { name },
                onChange: () => setTimeout(refreshOptions, 0),
            });
        }
        refreshOptions();

        const style = document.createElement('style');
        style.textContent = '.' + badgeClass + '{position:absolute;z-index:2;top:.35em;right:.35em;' +
            'padding:.25em .4em;background:#171717;color:#fff;border-radius:.25em;' +
            'font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}';
        document.head.appendChild(style);

        const observer = new IntersectionObserver((entries) => {
            for (const { target, isIntersecting } of entries) {
                if (isIntersecting) visible.add(target);
                else visible.delete(target);
            }
            scheduleRender();
        });

        function track(node, method) {
            if (node.nodeType !== 1) return;
            if (node.matches(selector)) method(node);
            node.querySelectorAll(selector).forEach(method);
        }

        const observe = (card) => observer.observe(card);
        const unobserve = (card) => {
            if (card.isConnected) return;
            observer.unobserve(card);
            visible.delete(card);
        };
        new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                mutation.removedNodes.forEach((node) => track(node, unobserve));
                mutation.addedNodes.forEach((node) => track(node, observe));
            }
        }).observe(document.body, { childList: true, subtree: true });

        document.querySelectorAll(selector).forEach(observe);
        Lampa.Listener.follow('activity', ({ type }) => {
            if (type === 'start') scheduleRender();
        });
        document.addEventListener('visible', ({ target }) => {
            if (target.matches?.(selector)) {
                observer.observe(target);
                if (visible.has(target)) scheduleRender();
            }
        }, true);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', ({ type }) => {
        if (type === 'ready') start();
    });
})();
