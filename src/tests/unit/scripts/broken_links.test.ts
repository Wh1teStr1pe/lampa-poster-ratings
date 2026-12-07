import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brokenLinks, headingAnchor } from '../../../../scripts/checks/doc_links/broken_links';

test('a heading anchor follows the GitHub rules', () => {
  assert.equal(headingAnchor('Where code belongs'), 'where-code-belongs');
  assert.equal(headingAnchor('0001. Route presentation: a contract!'), '0001-route-presentation-a-contract');
  assert.equal(headingAnchor('DDD roles'), 'ddd-roles');
});

test('missing files and anchors are broken, while web links, existing files and anchors are not', () => {
  const documents = new Map([
    ['docs/guide.md', '# Guide\n\n## Where code belongs\n\nSee [layers](layers.md#where-code-belongs), [here](#where-code-belongs), [web](https://example.com/x.md) and [script](../scripts/run.sh).\n[gone](missing.md) and [bad anchor](#nowhere) and [bad target anchor](layers.md#nowhere).\n'],
    ['docs/layers.md', '# Layers\n\n## Where code belongs\n'],
  ]);
  const exists = (path: string) => documents.has(path) || path === 'scripts/run.sh';
  assert.deepEqual(brokenLinks(documents, exists).map(link => link.target), ['missing.md', '#nowhere', 'layers.md#nowhere']);
});

test('links inside code are not links', () => {
  const documents = new Map([['README.md', 'Run `[x](nowhere.md)` and\n\n```md\n[y](nowhere.md)\n```\n']]);
  assert.deepEqual(brokenLinks(documents, () => false), []);
});
