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
