import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { observeCards } from '../../presentation/lampa/host/observe_cards';

test('observeCards finds, watches and listens on the document it is given, not the global one', async () => {
  const own = new Window();
  const other = new Window();
  own.document.body.innerHTML = '<div class="card" id="mine"></div>';
  const seen: string[] = [];
  const g = globalThis as Record<string, unknown>;
  const saved = { document: g.document, HTMLElement: g.HTMLElement, MutationObserver: g.MutationObserver, IntersectionObserver: g.IntersectionObserver };
  Object.assign(g, {
    document: other.document, HTMLElement: own.HTMLElement, MutationObserver: own.MutationObserver,
    IntersectionObserver: class { observe(target: Element) { seen.push(target.id); } unobserve() {} },
  });
  try {
    observeCards(own.document as unknown as Document, () => {}, () => {}, () => false, '.x');
    own.document.body.insertAdjacentHTML('beforeend', '<div class="card" id="added"></div>');
    other.document.body.innerHTML = '<div class="card" id="foreign"></div>';
    await new Promise(resolve => setTimeout(resolve, 0));
    own.document.getElementById('mine')!.dispatchEvent(new own.Event('visible', { bubbles: true }));
    other.document.getElementById('foreign')!.dispatchEvent(new other.Event('visible', { bubbles: true }));
    assert.deepEqual(seen, ['mine', 'added', 'mine']);
  } finally { Object.assign(g, saved); await own.happyDOM.close(); await other.happyDOM.close(); }
});
