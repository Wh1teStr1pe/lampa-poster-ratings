import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const maxPortMembers = 7;
const maxProductionLines = 150;

function sources(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return name === 'tests' ? [] : sources(path);
    return path.endsWith('.ts') ? [path] : [];
  });
}

const production = sources(join(root, 'src'));

test('every port interface stays small enough for its consumers', () => {
  const wide: string[] = [];
  for (const file of production.filter(path => relative(root, path).startsWith('src/application/ports/'))) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
    source.forEachChild(node => {
      if (ts.isInterfaceDeclaration(node) && node.members.length > maxPortMembers) wide.push(node.name.text);
      if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type) && node.type.members.length > maxPortMembers) wide.push(node.name.text);
    });
  }
  assert.deepEqual(wide, []);
});

test('production modules stay short enough to have one responsibility', () => {
  const long = production
    .map(file => ({ file: relative(root, file), lines: readFileSync(file, 'utf8').replace(/\n$/, '').split('\n').length }))
    .filter(module => module.lines > maxProductionLines);
  assert.deepEqual(long, []);
});

test('entity methods change their own instance instead of returning a new one', () => {
  const copies: string[] = [];
  for (const file of production.filter(path => relative(root, path).startsWith('src/domain/entities/'))) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    source.forEachChild(node => {
      if (!ts.isClassDeclaration(node) || !node.name) return;
      const entity = node.name.text;
      for (const member of node.members) {
        if (!ts.isMethodDeclaration(member) || member.modifiers?.some(m => m.kind === ts.SyntaxKind.StaticKeyword)) continue;
        const name = member.name.getText(source);
        if (member.type?.getText(source) === entity) copies.push(entity + '.' + name + ' returns ' + entity);
        const visit = (child: ts.Node): void => {
          if (ts.isNewExpression(child) && child.expression.getText(source) === entity) copies.push(entity + '.' + name + ' creates ' + entity);
          child.forEachChild(visit);
        };
        member.body?.forEachChild(visit);
      }
    });
  }
  assert.deepEqual(copies, []);
});

// Time, timers, randomness, logging and browser globals reach the core only through ports.
const forbiddenInCore = ['Date', 'setTimeout', 'setInterval', 'clearTimeout', 'queueMicrotask', 'requestAnimationFrame',
  'Math.random', 'console', 'window', 'document', 'globalThis', 'indexedDB', 'fetch', 'XMLHttpRequest', 'localStorage'];

test('domain and application code reach time, logging and the browser only through ports', () => {
  const found: string[] = [];
  for (const file of production.filter(path => /^src\/(?:domain|application)\//.test(relative(root, path)))) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node): void => {
      const declares = 'name' in node.parent && (node.parent as { name?: ts.Node }).name === node;
      const text = ts.isIdentifier(node) && !declares && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) ? node.text
        : ts.isPropertyAccessExpression(node) ? node.getText(source) : null;
      if (text && forbiddenInCore.includes(text)) found.push(relative(root, file) + ': ' + text);
      node.forEachChild(visit);
    };
    source.forEachChild(visit);
  }
  assert.deepEqual(found, []);
});
