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

const production = [...sources(join(root, 'src')), ...sources(join(root, 'scripts'))];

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

// Composition roots wire every collaborator, so their fan-out measures the graph, not a responsibility.
const wiringModules = ['src/bootstrap.ts', 'src/application/composition/compose_poster_ratings.ts'];
// The largest fan-out when this check was added. Lower it when a module shrinks; never raise it.
const maxFanOut = 14;

test('a module depends on few other modules', () => {
  const wide = production
    .filter(file => !wiringModules.includes(relative(root, file)))
    .map(file => ({ file: relative(root, file), imports: readFileSync(file, 'utf8').split('\n').filter(line => line.startsWith('import ')).length }))
    .filter(module => module.imports > maxFanOut);
  assert.deepEqual(wide, []);
});

function portNames(): Set<string> {
  const names = new Set<string>();
  for (const file of production.filter(path => relative(root, path).startsWith('src/application/ports/'))) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    source.forEachChild(node => {
      if (ts.isInterfaceDeclaration(node)) names.add(node.name.text);
    });
  }
  return names;
}

// Ports are implemented by adapters and test fakes only; the composition merely passes them on.
const portImplementationPlaces = /^src\/(?:infrastructure\/|application\/ports\/|application\/composition\/|bootstrap\.ts$)/;

test('ports are implemented only in infrastructure and tests', () => {
  const ports = portNames();
  const implementations: string[] = [];
  for (const file of production.filter(path => !portImplementationPlaces.test(relative(root, path)))) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node): void => {
      const typed = ts.isVariableDeclaration(node) && node.type && node.initializer ? node.type.getText(source)
        : ts.isSatisfiesExpression(node) ? node.type.getText(source)
        : ts.isClassDeclaration(node) ? node.heritageClauses?.flatMap(clause => clause.types.map(type => type.getText(source))).join(',') : undefined;
      for (const name of typed?.split(/[^A-Za-z]+/) ?? []) if (ports.has(name)) implementations.push(relative(root, file) + ': ' + name);
      node.forEachChild(visit);
    };
    source.forEachChild(visit);
  }
  assert.ok(ports.has('RatingsSource') && ports.has('Scheduler'));
  assert.deepEqual(implementations, []);
});
