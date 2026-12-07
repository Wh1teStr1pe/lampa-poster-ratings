import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { descendants, productionSources, root, sourcesUnder, type SourceFile } from '../support/source_files';

const at = (source: SourceFile, node: ts.Node) =>
  source.path + ':' + (source.syntax.getLineAndCharacterOfPosition(node.getStart(source.syntax)).line + 1);
const exported = (node: ts.Node) =>
  ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some(m => m.kind === ts.SyntaxKind.ExportKeyword);

// The text a caller of the declaration sees: a function's parameters and result, not its body.
function signature(source: SourceFile, node: ts.Statement): string {
  if (ts.isFunctionDeclaration(node)) return [...node.parameters, ...(node.type ? [node.type] : [])].map(part => part.getText(source.syntax)).join(',');
  return node.getText(source.syntax);
}

const entityTypes = /\bRatedTitle(?:State|View)?\b/;

test('use cases hand out DTOs, never the entity or its state', () => {
  const leaks = sourcesUnder('src/application/use_cases/').flatMap(source => source.syntax.statements
    .filter(node => exported(node) && entityTypes.test(signature(source, node)))
    .map(node => at(source, node)));
  assert.deepEqual(leaks, []);
});

const isReadonly = (node: ts.Node) =>
  ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some(m => m.kind === ts.SyntaxKind.ReadonlyKeyword);

test('value objects are immutable data, not classes', () => {
  const mutable = sourcesUnder('src/domain/value_objects/').flatMap(source => descendants(source.syntax).flatMap(node => {
    if (ts.isClassDeclaration(node)) return [at(source, node) + ' class'];
    if ((ts.isPropertySignature(node) || ts.isIndexSignatureDeclaration(node)) && !isReadonly(node)) return [at(source, node) + ' mutable property'];
    if (ts.isMappedTypeNode(node) && node.readonlyToken?.kind !== ts.SyntaxKind.ReadonlyKeyword) return [at(source, node) + ' mutable mapped type'];
    if (ts.isArrayTypeNode(node) && !(ts.isTypeOperatorNode(node.parent) && node.parent.operator === ts.SyntaxKind.ReadonlyKeyword)) return [at(source, node) + ' mutable array'];
    return [];
  }));
  assert.deepEqual(mutable, []);
});

const pluginSources = productionSources.filter(source => source.path.startsWith('src/'));

function unwrapped(expression: ts.Expression): ts.Expression {
  let inner = expression;
  while (ts.isAsExpression(inner) || ts.isSatisfiesExpression(inner) || ts.isParenthesizedExpression(inner)) inner = inner.expression;
  return inner;
}

function isFreeze(expression: ts.Expression): expression is ts.CallExpression {
  return ts.isCallExpression(expression) && expression.expression.getText() === 'Object.freeze';
}

// An object or array literal is mutable unless Object.freeze wraps it, and freezing is shallow, so a
// literal nested in a frozen one must be frozen too.
function unfrozenLiterals(expression: ts.Expression): ts.Node[] {
  const value = unwrapped(expression);
  if (isFreeze(value)) {
    const argument = value.arguments[0] && unwrapped(value.arguments[0]);
    if (argument && ts.isObjectLiteralExpression(argument)) return argument.properties.flatMap(property =>
      ts.isPropertyAssignment(property) ? unfrozenLiterals(property.initializer) : []);
    if (argument && ts.isArrayLiteralExpression(argument)) return argument.elements.flatMap(unfrozenLiterals);
    return [];
  }
  return ts.isObjectLiteralExpression(value) || ts.isArrayLiteralExpression(value) ? [value] : [];
}

// A module is loaded once per page, so module state would be shared by every caller and every test.
test('plugin modules keep no mutable state at the top level', () => {
  const state = pluginSources.flatMap(source => source.syntax.statements.filter(ts.isVariableStatement).flatMap(statement => {
    if (!(statement.declarationList.flags & ts.NodeFlags.Const)) return [at(source, statement) + ' let or var'];
    return statement.declarationList.declarations.flatMap(declaration => {
      const value = declaration.initializer && unwrapped(declaration.initializer);
      if (!value) return [];
      if (ts.isNewExpression(value)) return [at(source, declaration) + ' shared instance'];
      return unfrozenLiterals(value).map(literal => at(source, literal) + ' unfrozen literal');
    });
  }));
  assert.deepEqual(state, []);
});

test('the public contract declares only types', () => {
  const code = sourcesUnder('src/application/contracts/').flatMap(source => source.syntax.statements
    .filter(node => !ts.isInterfaceDeclaration(node) && !ts.isTypeAliasDeclaration(node))
    .map(node => at(source, node) + ' is not a type declaration'));
  assert.deepEqual(code, []);
});

const contractTests = readdirSync(join(root, 'src/tests/integration'))
  .filter(name => name.endsWith('_contract.test.ts'))
  .map(name => readFileSync(join(root, 'src/tests/integration', name), 'utf8'))
  .join('\n');
const adapterCode = productionSources.filter(source => /^src\/(?:infrastructure\/|bootstrap[.]ts$)/.test(source.path))
  .map(source => source.text).join('\n');

// An adapter that implements a port must pass the same contract as every other implementation.
test('every port with an adapter has a contract test', () => {
  const ports = sourcesUnder('src/application/ports/').flatMap(source => source.syntax.statements
    .filter(ts.isInterfaceDeclaration).map(node => node.name.text));
  const named = (text: string, name: string) => new RegExp('\\b' + name + '\\b').test(text);
  const untested = ports.filter(port => named(adapterCode, port) && !named(contractTests, port));
  assert.ok(ports.includes('RatingsSource'));
  assert.deepEqual(untested, []);
});

// A rule of a repository check returns findings; only report.ts prints, and only commands read the process.
test('repository check rules print nothing and read no process state', () => {
  const misplaced = sourcesUnder('scripts/checks/').flatMap(source => descendants(source.syntax).flatMap(node => {
    if (!ts.isIdentifier(node) || (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) return [];
    const reporter = source.path === 'scripts/checks/report.ts';
    const command = reporter || /\/check_[^/]+[.]ts$/.test(source.path);
    if (node.text === 'console' && !reporter) return [at(source, node) + ' console'];
    if (node.text === 'process' && !command) return [at(source, node) + ' process'];
    return [];
  }));
  assert.deepEqual(misplaced, []);
});
