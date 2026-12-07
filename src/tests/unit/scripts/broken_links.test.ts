import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brokenLinks, headingAnchors } from '../../../../scripts/checks/doc_links/broken_links';

test('heading anchors follow the GitHub rules', () => {
  const text = '# Where code belongs\n## 0001. Route presentation: a contract!\n## A_b and Café\n## See [the guide](guide.md) and `code`\n## Closed ##\n## Dup\n## Dup\n```\n# not a heading\n```\n';
  assert.deepEqual([...headingAnchors(text)],
    ['where-code-belongs', '0001-route-presentation-a-contract', 'a_b-and-café', 'see-the-guide-and-code', 'closed', 'dup', 'dup-1']);
});

test('missing files and anchors are broken, while web links, existing files and anchors are not', () => {
  const documents = new Map([
    ['docs/guide.md', '# Guide\n\n## Where code belongs\n\nSee [layers](layers.md#where-code-belongs), [here](#where-code-belongs), [web](https://example.com/x.md), [script](../scripts/run.sh) and [empty](#).\n[gone](missing.md) and [bad anchor](#nowhere) and [bad target anchor](layers.md#nowhere).\n'],
    ['docs/layers.md', '# Layers\n\n## Where code belongs\n'],
  ]);
  const exists = (path: string) => documents.has(path) || path === 'scripts/run.sh';
  assert.deepEqual(brokenLinks(documents, exists).map(link => link.target), ['missing.md', '#nowhere', 'layers.md#nowhere']);
});

test('titles, angle brackets, queries, escapes, references and HTML links are checked', () => {
  const documents = new Map([['README.md', [
    '[t](gone-title.md "Title") [a](<gone angle.md>) [q](README.md?plain=1) [e](my%20file.md) [h](//example.com/x)',
    '[ref][r] <a href="gone-html.md">x</a>', '', '[r]: gone-ref.md', '',
  ].join('\n')]]);
  const exists = (path: string) => path === 'README.md' || path === 'my file.md';
  assert.deepEqual(brokenLinks(documents, exists).map(link => link.target), ['gone-title.md', 'gone angle.md', 'gone-html.md', 'gone-ref.md']);
});

test('links inside code are not links', () => {
  const documents = new Map([['README.md', 'Run `[x](nowhere.md)` and ``[z](nowhere.md)``\n\n```md\n[y](nowhere.md)\n```\n~~~\n[w](nowhere.md)\n~~~\n']]);
  assert.deepEqual(brokenLinks(documents, () => false), []);
});
