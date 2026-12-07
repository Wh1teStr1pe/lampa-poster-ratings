import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brokenLinks, existingPaths, headingAnchors } from '../../../../scripts/checks/doc_links/broken_links';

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

test('headings with HTML, reference links, list or quote markers and CRLF line ends have GitHub anchors', () => {
  const text = '## <span>HTML</span> tag\r\n## [ref][r] text\r\n- ## In a list\r\n> ## Quoted\r\n';
  assert.deepEqual([...headingAnchors(text)], ['html-tag', 'ref-text', 'in-a-list', 'quoted']);
});

test('a leading slash starts at the repository root, and parentheses can be part of a file name', () => {
  const documents = new Map([['docs/x/guide.md', '[root](/docs/x/a.md) [gone](/docs/a.md) [paren](b(1).md) [gone paren](c(1).md)\n']]);
  const exists = (path: string) => path === 'docs/x/a.md' || path === 'docs/x/b(1).md';
  assert.deepEqual(brokenLinks(documents, exists).map(link => link.target), ['/docs/a.md', 'c(1).md']);
});

test('a file name that is not valid percent-encoding is checked as written', () => {
  const documents = new Map([['README.md', '[ok](100%.md) [gone](50%.md)\n']]);
  assert.deepEqual(brokenLinks(documents, path => path === '100%.md').map(link => link.target), ['50%.md']);
});

test('src and href attributes in any quotes or none are links', () => {
  const documents = new Map([['README.md', "<img src='gone-img.png'> <a href=gone-bare.md>x</a> <img alt=\"x\" src=\"ok.png\">\n"]]);
  assert.deepEqual(brokenLinks(documents, path => path === 'ok.png').map(link => link.target), ['gone-img.png', 'gone-bare.md']);
});

test('a directory exists when it holds a file in the index', () => {
  const paths = existingPaths(['docs/adr/0001-x.md', 'README.md']);
  assert.deepEqual([...paths].sort(), ['README.md', 'docs', 'docs/adr', 'docs/adr/0001-x.md']);
  const documents = new Map([['README.md', '[adr](docs/adr) [slash](docs/adr/) [none](docs/none)\n']]);
  assert.deepEqual(brokenLinks(documents, path => paths.has(path)).map(link => link.target), ['docs/none']);
});

test('a fence closes only with its own character and at least its length', () => {
  const documents = new Map([['README.md', '````\n```\n[a](gone-a.md)\n````\n```\n~~~\n[b](gone-b.md)\n```\n[c](gone-c.md)\n']]);
  assert.deepEqual(brokenLinks(documents, () => false).map(link => link.target), ['gone-c.md']);
});

test('an empty anchor on another document is no anchor', () => {
  const documents = new Map([['docs/a.md', '[b](b.md#)\n'], ['docs/b.md', '# B\n']]);
  assert.deepEqual(brokenLinks(documents, path => documents.has(path)), []);
});
