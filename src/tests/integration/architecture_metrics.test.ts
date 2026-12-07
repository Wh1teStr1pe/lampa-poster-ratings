import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { maxComplexity, maxFanOut, maxPortMembers, maxProductionLines } from '../support/architecture_thresholds';
import { descendants, productionSources, sourcesUnder } from '../support/source_files';

test('every port interface stays small enough for its consumers', () => {
  const wide = sourcesUnder('src/application/ports/').flatMap(source => descendants(source.syntax).flatMap(node => {
    if (ts.isInterfaceDeclaration(node) && node.members.length > maxPortMembers) return [node.name.text];
    if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type) && node.type.members.length > maxPortMembers) return [node.name.text];
    return [];
  }));
  assert.deepEqual(wide, []);
});

test('production modules stay short enough to have one responsibility', () => {
  const long = productionSources
    .map(source => ({ file: source.path, lines: source.text.replace(/\n$/, '').split('\n').length }))
    .filter(module => module.lines > maxProductionLines);
  assert.deepEqual(long, []);
});

// Composition roots wire every collaborator, so their fan-out measures the graph, not a responsibility.
const wiringModules = ['src/bootstrap.ts', 'src/application/composition/compose_poster_ratings.ts'];

test('a module depends on few other modules', () => {
  const wide = productionSources
    .filter(source => !wiringModules.includes(source.path))
    .map(source => ({ file: source.path, imports: source.text.split('\n').filter(line => line.startsWith('import ')).length }))
    .filter(module => module.imports > maxFanOut);
  assert.deepEqual(wide, []);
});

const isFunction = (node: ts.Node) => ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isArrowFunction(node) ||
  ts.isFunctionExpression(node) || ts.isGetAccessor(node) || ts.isConstructorDeclaration(node);
const branchOperators: readonly ts.SyntaxKind[] = [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken];

// Cyclomatic complexity of one function, not counting the functions nested in it.
function complexity(fn: ts.Node): number {
  let paths = 1;
  const visit = (node: ts.Node): void => {
    if (isFunction(node)) return;
    if (ts.isIfStatement(node) || ts.isForStatement(node) || ts.isForOfStatement(node) || ts.isForInStatement(node) ||
        ts.isWhileStatement(node) || ts.isDoStatement(node) || ts.isCaseClause(node) || ts.isCatchClause(node) ||
        ts.isConditionalExpression(node)) paths++;
    if (ts.isBinaryExpression(node) && branchOperators.includes(node.operatorToken.kind)) paths++;
    node.forEachChild(visit);
  };
  fn.forEachChild(visit);
  return paths;
}

test('a function has few paths through it', () => {
  const complex = productionSources.flatMap(source => descendants(source.syntax)
    .filter(isFunction)
    .map(fn => ({ at: source.path + ':' + (source.syntax.getLineAndCharacterOfPosition(fn.getStart()).line + 1), paths: complexity(fn) }))
    .filter(fn => fn.paths > maxComplexity));
  assert.deepEqual(complex, []);
});

test('entity methods change their own instance instead of returning a new one', () => {
  const copies = sourcesUnder('src/domain/entities/').flatMap(source => source.syntax.statements.flatMap(node => {
    if (!ts.isClassDeclaration(node) || !node.name) return [];
    const entity = node.name.text;
    return node.members.flatMap(member => {
      if (!ts.isMethodDeclaration(member) || member.modifiers?.some(m => m.kind === ts.SyntaxKind.StaticKeyword)) return [];
      const name = member.name.getText(source.syntax);
      const returns = member.type?.getText(source.syntax) === entity ? [entity + '.' + name + ' returns ' + entity] : [];
      const creates = member.body ? descendants(member.body)
        .filter(child => ts.isNewExpression(child) && child.expression.getText(source.syntax) === entity)
        .map(() => entity + '.' + name + ' creates ' + entity) : [];
      return [...returns, ...creates];
    });
  }));
  assert.deepEqual(copies, []);
});

// Time, timers, randomness, logging and browser globals reach the core only through ports.
const forbiddenInCore = ['Date', 'setTimeout', 'setInterval', 'clearTimeout', 'queueMicrotask', 'requestAnimationFrame',
  'Math.random', 'console', 'window', 'document', 'globalThis', 'indexedDB', 'fetch', 'XMLHttpRequest', 'localStorage'];
const coreSources = productionSources.filter(source => /^src\/(?:domain|application)\//.test(source.path));

test('domain and application code reach time, logging and the browser only through ports', () => {
  const found = coreSources.flatMap(source => descendants(source.syntax).flatMap(node => {
    const declares = 'name' in node.parent && (node.parent as { name?: ts.Node }).name === node;
    const text = ts.isIdentifier(node) && !declares && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) ? node.text
      : ts.isPropertyAccessExpression(node) ? node.getText(source.syntax) : null;
    return text && forbiddenInCore.includes(text) ? [source.path + ': ' + text] : [];
  }));
  assert.deepEqual(found, []);
});

// A port has behaviour: an interface with a method. Data interfaces such as events are payloads.
function portNames(): Set<string> {
  const behaves = (member: ts.TypeElement) => ts.isMethodSignature(member) || ts.isCallSignatureDeclaration(member) ||
    (ts.isPropertySignature(member) && member.type !== undefined && ts.isFunctionTypeNode(member.type));
  return new Set(sourcesUnder('src/application/ports/').flatMap(source => source.syntax.statements
    .filter(ts.isInterfaceDeclaration).filter(node => node.members.some(behaves)).map(node => node.name.text)));
}

// Ports are implemented by adapters and test fakes only; the composition merely passes them on.
const portImplementationPlaces = /^src\/(?:infrastructure\/|application\/ports\/|application\/composition\/|bootstrap\.ts$)/;

test('ports are implemented only in infrastructure and tests', () => {
  const ports = portNames();
  const implementations = productionSources.filter(source => !portImplementationPlaces.test(source.path)).flatMap(source =>
    descendants(source.syntax).flatMap(node => {
      // A value typed as a port: an annotated variable or property, a satisfies or as expression,
      // a function that returns one, or a class that implements one.
      const annotated = (ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) && node.type && node.initializer;
      const returns = (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isMethodDeclaration(node)) && node.type && node.body;
      const typed = annotated || returns ? node.type?.getText(source.syntax)
        : ts.isSatisfiesExpression(node) || ts.isAsExpression(node) ? node.type.getText(source.syntax)
        : ts.isClassDeclaration(node) ? node.heritageClauses?.flatMap(clause => clause.types.map(type => type.getText(source.syntax))).join(',') : undefined;
      return (typed?.split(/[^A-Za-z]+/) ?? []).filter(name => ports.has(name)).map(name => source.path + ': ' + name);
    }));
  assert.ok(ports.has('RatingsSource') && ports.has('Scheduler'));
  assert.deepEqual(implementations, []);
});
