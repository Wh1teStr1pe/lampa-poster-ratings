import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import type { PosterRatingsOutput, PosterRatingsService, PosterTracking } from '../../application/contracts/poster_ratings';
import { present } from '../../presentation/lampa/controllers/poster_controller';
import type { LampaHost } from '../../presentation/lampa/host/lampa_host';

interface Started { readonly signature: string; readonly output: PosterRatingsOutput; disposed: boolean; redraws: number }

// A ratings service that records each tracking it starts. `keeps` decides whether a binding may go on.
function fakeService(options: { keeps: boolean; clear?: () => Promise<void> }) {
  const started: Started[] = [];
  const service: PosterRatingsService = {
    prepare: (input, preferences) => {
      const signature = String(input?.catalogId) + (preferences.imdb ? '+imdb' : '');
      return {
        signature, observation: input, tmdb: null, refreshes: false, preview: () => ({ imdb: null, kp: null }),
        keeps: () => options.keeps,
        start(output): PosterTracking {
          const record: Started = { signature, output, disposed: false, redraws: 0 };
          started.push(record);
          return { pending: false, redraw: () => { record.redraws++; }, dispose: () => { record.disposed = true; } };
        },
      };
    },
    preload: () => () => {},
    clear: options.clear ?? (async () => {}),
  };
  return { service, started };
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0));

// Presents one poster card in happy-dom with a hand-driven IntersectionObserver, Lampa listener and animation frame.
async function withPoster(options: { keeps: boolean; clear?: () => Promise<void> }, body: (scene: {
  window: Window; card: HTMLElement; started: Started[]; show: (card: HTMLElement, visible: boolean) => void;
  emit: (name: string, event: unknown) => void; frame: () => void; clearCache: () => void; prefs: Record<string, unknown>;
}) => Promise<void>) {
  const window = new Window();
  const document = window.document;
  document.body.innerHTML = '<div class="activity activity--active"><div class="card" id="poster"><div class="card__view"></div></div></div>';
  const card = document.getElementById('poster') as unknown as HTMLElement & { card_data?: unknown };
  card.card_data = { id: 7, media_type: 'movie' };
  const callbacks: ((entries: { target: Element; isIntersecting: boolean }[]) => void)[] = [];
  const frames: (() => void)[] = [];
  const followers = new Map<string, ((event: unknown) => void)[]>();
  const params: { onChange(): void }[] = [];
  const prefs: Record<string, unknown> = {};
  const host = {
    Listener: { follow: (name: string, callback: (event: unknown) => void) => { followers.set(name, [...followers.get(name) ?? [], callback]); } },
    Storage: { field: (name: string) => prefs[name] },
    SettingsApi: { addComponent: () => {}, addParam: (param: { onChange(): void }) => { params.push(param); } },
  } as unknown as LampaHost;
  const g = globalThis as Record<string, unknown>;
  const names = ['HTMLElement', 'MutationObserver', 'IntersectionObserver', 'requestAnimationFrame', 'document'] as const;
  const saved = Object.fromEntries(names.map(name => [name, g[name]]));
  Object.assign(g, {
    HTMLElement: window.HTMLElement, MutationObserver: window.MutationObserver, document,
    IntersectionObserver: class { constructor(callback: (entries: { target: Element; isIntersecting: boolean }[]) => void) { callbacks.push(callback); } observe() {} unobserve() {} },
    requestAnimationFrame: (callback: () => void) => { frames.push(callback); return frames.length; },
  });
  try {
    const { service, started } = fakeService(options);
    present(host, service, document as unknown as Document);
    await body({
      window, card, started, prefs,
      show: (target, visible) => { for (const callback of callbacks) callback([{ target, isIntersecting: visible }]); },
      emit: (name, event) => { for (const callback of followers.get(name) ?? []) callback(event); },
      frame: () => { for (const callback of frames.splice(0)) callback(); },
      clearCache: () => params[params.length - 1]!.onChange(),
    });
  } finally { Object.assign(g, saved); await window.happyDOM.close(); }
}

test('clearing the cache restarts the tracking of every visible poster, also when the clear fails', async () => {
  for (const clear of [async () => {}, () => Promise.reject(new Error('blocked'))]) {
    await withPoster({ keeps: true, clear }, async ({ card, started, show, clearCache }) => {
      show(card, true);
      clearCache();
      await settle();
      assert.deepEqual(started.map(({ disposed }) => disposed), [true, false]);
    });
  }
});

test('a poster that leaves the screen stops its tracking and starts a new one when it returns', async () => {
  await withPoster({ keeps: true }, async ({ card, started, show }) => {
    show(card, true);
    show(card, false);
    assert.equal(started[0]!.disposed, true);
    show(card, true);
    assert.deepEqual(started.map(({ disposed }) => disposed), [true, false]);
  });
});

test('a replaced tracking is no longer current, even with the same signature and view', async () => {
  await withPoster({ keeps: false }, async ({ card, started, show }) => {
    show(card, true);
    show(card, false);
    show(card, true);
    assert.equal(started.length, 2);
    assert.deepEqual([started[0]!.output.isCurrent(), started[1]!.output.isCurrent()], [false, true]);
  });
});

test('a poster on a screen that became inactive stops its tracking at the next screen change', async () => {
  await withPoster({ keeps: true }, async ({ window, card, started, show, emit, frame }) => {
    show(card, true);
    window.document.querySelector('.activity')!.classList.remove('activity--active');
    emit('activity', { type: 'start' });
    assert.equal(started[0]!.disposed, false);
    frame();
    assert.deepEqual(started.map(({ disposed }) => disposed), [true]);
  });
});

test('a screen change applies new preferences to the visible posters', async () => {
  await withPoster({ keeps: true }, async ({ card, started, show, emit, frame, prefs }) => {
    show(card, true);
    prefs.poster_ratings_imdb = false;
    emit('activity', { type: 'archive' });
    frame();
    assert.deepEqual(started.map(({ signature }) => signature), ['7+imdb', '7']);
  });
});

test('a poster whose ratings view Lampa replaced starts again instead of redrawing the old view', async () => {
  await withPoster({ keeps: true }, async ({ window, card, started, show }) => {
    show(card, true);
    card.querySelector('.card__view')!.remove();
    const view = window.document.createElement('div');
    view.className = 'card__view';
    card.append(view as unknown as Node);
    card.dispatchEvent(new window.Event('update') as unknown as Event);
    await settle();
    assert.deepEqual([started.length, started[0]!.redraws, started[0]!.disposed], [2, 0, true]);
  });
});

test('a detail page that is not on screen yet is not tracked until it becomes visible', async () => {
  await withPoster({ keeps: true }, async ({ window, started, show, emit }) => {
    const page = window.document.createElement('div');
    page.innerHTML = '<div class="full-start-new"><div class="full-start-new__rate-line"></div></div>';
    window.document.querySelector('.activity')!.append(page);
    const header = page.querySelector('.full-start-new') as unknown as HTMLElement;
    emit('full', { type: 'complite', body: page, data: { movie: { id: 9 } } });
    assert.equal(started.length, 0);
    show(header, true);
    assert.deepEqual(started.map(({ signature }) => signature), ['9+imdb']);
  });
});

test('a full event without a rating header cannot bind a detached view', async () => {
  await withPoster({ keeps: true }, async ({ emit, card, started }) => {
    emit('full', { type: 'complite', data: { movie: { id: 1 } }, body: card });
    assert.equal(started.length, 0);
  });
});

import { createRatingBindings } from '../../presentation/lampa/controllers/rating_bindings';

test('a mounted target without a custom priority is visible by default', () => {
  const { service, started } = fakeService({ keeps: false });
  const element = {} as HTMLElement;
  const bindings = createRatingBindings(() => ({ element, input: null, show() {} }),
    input => service.prepare(input, { imdb: true, kp: true, enrich: true }));
  bindings.update(element);
  assert.equal(started[0]!.output.priority?.(), 'visible');
  bindings.detach(element);
});

test('a synchronous detach during initial drawing releases the late tracking handle', () => {
  const { service, started } = fakeService({ keeps: false });
  const element = {} as HTMLElement;
  const bindings = createRatingBindings(() => ({ element, input: null, show() {} }), input => {
    const plan = service.prepare(input, { imdb: true, kp: true, enrich: false });
    return { ...plan, start(output) {
      bindings.detach(element);
      assert.equal(output.isCurrent(), false);
      return plan.start(output);
    } };
  });
  bindings.update(element);
  assert.equal(started[0]!.disposed, true);
});
