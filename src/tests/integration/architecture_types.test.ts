import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { maxPortMembers } from '../support/architecture_thresholds';
import { descendants } from '../support/source_files';
import { fixtureProgram, productionProgram, type TypedProgram } from '../support/typed_program';

// Rules that need the type checker: they follow inferred types, inherited members and contextual
// types, which the syntax alone cannot see. Each rule runs on the production sources and on a
// planted violation, so a rule that stops finding anything fails.

const at = (p: TypedProgram, node: ts.Node) =>
  p.path(node.getSourceFile()) + ':' + (node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1);
const symbolOf = (type: ts.Type) => type.aliasSymbol ?? type.getSymbol();
const declaredUnder = (p: TypedProgram, symbol: ts.Symbol | undefined, prefix: string) =>
  symbol?.declarations?.some(declaration => p.path(declaration.getSourceFile()).startsWith(prefix)) ?? false;

// Whether a type, or a type it returns, wraps, combines or holds in a property, matches `target`.
function reaches(p: TypedProgram, start: ts.Type, target: (type: ts.Type) => boolean): boolean {
  const seen = new Set<ts.Type>();
  const visit = (type: ts.Type, depth: number): boolean => {
    if (depth > 6 || seen.has(type)) return false;
    seen.add(type);
    if (target(type)) return true;
    const next: ts.Type[] = [...(type.aliasTypeArguments ?? [])];
    if (type.isUnionOrIntersection()) next.push(...type.types);
    if ((type.flags & ts.TypeFlags.Object) && ((type as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference)) next.push(...p.checker.getTypeArguments(type as ts.TypeReference));
    for (const signature of type.getCallSignatures()) next.push(signature.getReturnType());
    if (declaredUnder(p, symbolOf(type), 'src/')) {
      for (const property of type.getProperties()) {
        const declaration = property.valueDeclaration ?? property.declarations?.[0];
        if (declaration) next.push(p.checker.getTypeOfSymbolAtLocation(property, declaration));
      }
    }
    return next.some(child => visit(child, depth + 1));
  };
  return visit(start, 0);
}

const entity = (p: TypedProgram) => (type: ts.Type) => {
  const symbol = symbolOf(type);
  return !!symbol && /^RatedTitle(?:State|View)?$/.test(symbol.name) && declaredUnder(p, symbol, 'src/domain/entities/');
};

// A use case hands out response models: nothing it exports returns the entity, even through an inferred type.
function entityResults(p: TypedProgram): string[] {
  return p.files('src/application/use_cases/').flatMap(file => {
    const module = p.checker.getSymbolAtLocation(file);
    return (module ? p.checker.getExportsOfModule(module) : []).flatMap(symbol => {
      const declaration = symbol.valueDeclaration;
      if (!declaration) return [];
      const type = p.checker.getTypeOfSymbolAtLocation(symbol, declaration);
      return type.getCallSignatures().some(signature => reaches(p, signature.getReturnType(), entity(p))) ? [p.path(file) + ': ' + symbol.name] : [];
    });
  });
}

// An entity method changes its own instance: it neither takes, returns nor builds another instance of its class.
function entityCopies(p: TypedProgram): string[] {
  return p.files('src/domain/entities/').flatMap(file => descendants(file).filter(ts.isClassDeclaration).flatMap(entityClass => {
    const classSymbol = entityClass.name && p.checker.getSymbolAtLocation(entityClass.name);
    if (!classSymbol) return [];
    const isClass = (type: ts.Type) => type.getSymbol() === classSymbol;
    return entityClass.members.filter(ts.isMethodDeclaration)
      .filter(method => !(ts.getModifiers(method) ?? []).some(modifier => modifier.kind === ts.SyntaxKind.StaticKeyword))
      .flatMap(method => {
        const name = classSymbol.name + '.' + method.name.getText();
        const signature = p.checker.getSignatureFromDeclaration(method);
        const returns = signature && reaches(p, signature.getReturnType(), isClass) ? [name + ' returns ' + classSymbol.name] : [];
        const takes = (signature?.getParameters() ?? []).filter(parameter =>
          reaches(p, p.checker.getTypeOfSymbolAtLocation(parameter, method), isClass)).map(parameter => name + ' takes ' + classSymbol.name + ' as ' + parameter.name);
        const creates = method.body ? descendants(method.body).filter(node =>
          (ts.isNewExpression(node) && p.checker.getSymbolAtLocation(node.expression) === classSymbol) ||
          (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression) &&
            p.checker.getSymbolAtLocation(node.expression.expression) === classSymbol))
          .map(node => name + ' creates ' + classSymbol.name + ' at ' + at(p, node)) : [];
        return [...takes, ...returns, ...creates];
      });
  }));
}

const mutators = ['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse', 'fill', 'copyWithin', 'set', 'add', 'delete', 'clear'];
const mutable = (type: ts.Type) => (type.isUnion() ? type.types : [type]).some(part => mutators.some(name => part.getProperty(name)));

// A value object holds no collection that can change: arrays, maps and sets are read-only.
function mutableValueParts(p: TypedProgram): string[] {
  return p.files('src/domain/value_objects/').flatMap(file => file.statements
    .filter((statement): statement is ts.InterfaceDeclaration | ts.TypeAliasDeclaration => ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement))
    .flatMap(declaration => {
      const type = p.checker.getTypeAtLocation(declaration.name);
      if (mutable(type)) return [declaration.name.text];
      return [...type.getProperties()
        .filter(property => mutable(p.checker.getTypeOfSymbolAtLocation(property, declaration)))
        .map(property => declaration.name.text + '.' + property.name)];
    }));
}

// A port has behaviour: an interface of application/ports with a method, a call signature or a function property.
function ports(p: TypedProgram): Set<ts.Symbol> {
  const behaves = (member: ts.TypeElement) => ts.isMethodSignature(member) || ts.isCallSignatureDeclaration(member) ||
    (ts.isPropertySignature(member) && member.type !== undefined && ts.isFunctionTypeNode(member.type));
  return new Set(p.files('src/application/ports/').flatMap(file => file.statements
    .filter(ts.isInterfaceDeclaration)
    .filter(declaration => declaration.members.some(behaves) || (declaration.heritageClauses?.length ?? 0) > 0)
    .flatMap(declaration => p.checker.getSymbolAtLocation(declaration.name) ?? [])));
}

// Whether a value can hold state: it can be called, it is a collection with mutators, or a property
// this repository declares, also through Readonly<T>, holds such a value.
function stateful(p: TypedProgram, type: ts.Type, depth = 0): boolean {
  if (depth > 3) return false;
  if (type.getCallSignatures().length > 0 || mutable(type)) return true;
  if (type.isUnionOrIntersection()) return type.types.some(part => stateful(p, part, depth + 1));
  if (!(type.flags & ts.TypeFlags.Object)) return false;
  return type.getProperties().some(property => {
    const declaration = property.valueDeclaration ?? property.declarations?.[0];
    return !!declaration && declaredUnder(p, property, 'src/') && stateful(p, p.checker.getTypeOfSymbolAtLocation(property, declaration), depth + 1);
  });
}

function unwrapped(expression: ts.Expression): ts.Expression {
  let inner = expression;
  while (ts.isAsExpression(inner) || ts.isSatisfiesExpression(inner) || ts.isParenthesizedExpression(inner)) inner = inner.expression;
  return inner;
}

// A value whose state cannot leak: a function, a reference to another module value, a frozen
// literal of such values, or a value that cannot hold state.
function settled(p: TypedProgram, expression: ts.Expression): boolean {
  const value = unwrapped(expression);
  if (ts.isArrowFunction(value) || ts.isFunctionExpression(value) || ts.isIdentifier(value)) return true;
  if (ts.isCallExpression(value) && value.expression.getText() === 'Object.freeze') {
    const argument = value.arguments[0] && unwrapped(value.arguments[0]);
    if (argument && ts.isObjectLiteralExpression(argument)) return argument.properties.every(property =>
      !ts.isPropertyAssignment(property) || settled(p, property.initializer));
    if (argument && ts.isArrayLiteralExpression(argument)) return argument.elements.every(element => settled(p, element));
  }
  return !stateful(p, p.checker.getTypeAtLocation(value));
}

// A module is loaded once per page, so a top-level value that holds state is shared by every
// caller: a collection that can change, a closure a factory returns, or an object holding either.
// A value typed as read-only, such as a ReadonlyMap, is read through that type only.
function moduleStateValues(p: TypedProgram): string[] {
  return p.files('src/').flatMap(file => file.statements.filter(ts.isVariableStatement).flatMap(statement =>
    statement.declarationList.declarations
      .filter(declaration => declaration.initializer && stateful(p, p.checker.getTypeAtLocation(declaration.name)) && !settled(p, declaration.initializer))
      .map(declaration => at(p, declaration) + ' ' + declaration.name.getText())));
}

// A port is an interface: an object alias with methods would escape the rules that read ports.
// A function type such as a cancel callback, and a union of names, are not ports.
function aliasPorts(p: TypedProgram): string[] {
  const behaves = (type: ts.Type, at: ts.Node) => (type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) !== 0 &&
    type.getCallSignatures().length === 0 &&
    type.getProperties().some(property => p.checker.getTypeOfSymbolAtLocation(property, at).getCallSignatures().length > 0);
  return p.files('src/application/ports/').flatMap(file => file.statements.filter(ts.isTypeAliasDeclaration)
    .filter(alias => behaves(p.checker.getTypeAtLocation(alias.name), alias))
    .map(alias => alias.name.text));
}

// A port stays narrow, counting what it inherits.
function widePorts(p: TypedProgram): string[] {
  return [...ports(p)].flatMap(port => {
    const type = p.checker.getDeclaredTypeOfSymbol(port);
    const width = type.getProperties().length + type.getCallSignatures().length;
    return width > maxPortMembers ? [port.name + ' has ' + width + ' members'] : [];
  });
}

// Ports are implemented by adapters and test fakes only, also when a literal is passed where a port is expected.
const portImplementationPlaces = /^src\/(?:infrastructure\/|application\/ports\/|application\/composition\/|bootstrap\.ts$)/;

function portLiterals(p: TypedProgram): string[] {
  const portSymbols = ports(p);
  const isPort = (type: ts.Type | undefined): boolean => !!type &&
    (portSymbols.has(symbolOf(type) as ts.Symbol) || (type.aliasTypeArguments ?? []).some(isPort) || (type.isUnionOrIntersection() && type.types.some(isPort)));
  return p.files('src/').filter(file => !portImplementationPlaces.test(p.path(file))).flatMap(file => descendants(file)
    .filter(node => ts.isObjectLiteralExpression(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isClassExpression(node) ||
      (ts.isCallExpression(node) && node.expression.getText() === 'Object.freeze'))
    .filter(node => isPort(p.checker.getContextualType(node as ts.Expression)))
    .map(node => at(p, node)));
}

// Only the IndexedDB adapter restores a title from stored state or reads its state to store it.
const persistence = /^src\/(?:infrastructure\/repositories\/indexeddb\/|domain\/entities\/)/;

function persistenceCalls(p: TypedProgram): string[] {
  return p.files('src/').filter(file => !persistence.test(p.path(file))).flatMap(file => descendants(file)
    .filter(ts.isCallExpression)
    .filter(call => ts.isPropertyAccessExpression(call.expression) && ['restore', 'snapshot'].includes(call.expression.name.text) &&
      declaredUnder(p, p.checker.getSymbolAtLocation(call.expression.name), 'src/domain/entities/'))
    .map(call => at(p, call)));
}

// The session objects that hold state for the whole page are created once, by the composition.
// createInterest holds the state of one call, so a use case creates its own.
const sessionCreators = /^src\/(?:application\/composition\/|application\/session\/|bootstrap[.]ts$)/;

function sessionFactoryCalls(p: TypedProgram): string[] {
  return p.files('src/').filter(file => !sessionCreators.test(p.path(file))).flatMap(file => descendants(file)
    .filter(ts.isCallExpression)
    .filter(call => {
      const symbol = p.checker.getSymbolAtLocation(ts.isPropertyAccessExpression(call.expression) ? call.expression.name : call.expression);
      const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? p.checker.getAliasedSymbol(symbol) : symbol;
      return !!target && /^create/.test(target.name) && target.name !== 'createInterest' && declaredUnder(p, target, 'src/application/session/');
    })
    .map(call => at(p, call) + ' ' + call.expression.getText()));
}

// A domain service holds a rule over several entities: each function it exports takes two entities
// or a collection of them. A rule over one entity or its values belongs to the entity or a value.
const entityClass = (p: TypedProgram) => (type: ts.Type) => {
  const symbol = type.getSymbol();
  return !!symbol && (symbol.flags & ts.SymbolFlags.Class) !== 0 && declaredUnder(p, symbol, 'src/domain/entities/');
};

function singleEntityServices(p: TypedProgram): string[] {
  return p.files('src/domain/services/').flatMap(file => {
    const module = p.checker.getSymbolAtLocation(file);
    return (module ? p.checker.getExportsOfModule(module) : []).flatMap(symbol => {
      const declaration = symbol.valueDeclaration;
      if (!declaration) return [];
      return p.checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures().flatMap(signature => {
        const types = signature.getParameters().map(parameter => p.checker.getTypeOfSymbolAtLocation(parameter, declaration));
        const single = types.filter(type => entityClass(p)(type)).length;
        const collection = types.some(type => !entityClass(p)(type) && reaches(p, type, entityClass(p)));
        return single >= 2 || collection ? [] : [p.path(file) + ': ' + symbol.name];
      });
    });
  });
}

// Ports and session objects address a title by MediaKey or MediaKeyId, never by a plain string.
const titleAddress = /^(?:id|key|media|title|mediaKey|mediaId|titleId|titleKey)$/i;

function stringAddresses(p: TypedProgram): string[] {
  return p.files('src/application/').filter(file => /^src\/application\/(?:ports|session)\//.test(p.path(file))).flatMap(file => descendants(file)
    .filter(ts.isParameter)
    .filter(parameter => ts.isIdentifier(parameter.name) && titleAddress.test(parameter.name.text) &&
      (p.checker.getTypeAtLocation(parameter).flags & ts.TypeFlags.String) !== 0)
    .map(parameter => at(p, parameter) + ' ' + parameter.name.getText()));
}

const entitySource = [
  'export interface RatedTitleState { readonly id: string; readonly retry: number | null }',
  'export class RatedTitle {',
  '  private constructor(private state: RatedTitleState) {}',
  '  static unseen(id: string): RatedTitle { return new RatedTitle({ id, retry: null }); }',
  '  static restore(state: RatedTitleState): RatedTitle { return new RatedTitle(state); }',
  '  snapshot(): RatedTitleState { return this.state; }',
  '  fail(): void { this.state = { ...this.state, retry: 1 }; }',
  '}',
].join('\n');

test('use cases return response models, also through inferred types and returned functions', () => {
  assert.deepEqual(entityResults(productionProgram()), []);
  const planted = fixtureProgram({
    'src/domain/entities/rated_title.ts': entitySource,
    'src/application/use_cases/leaks.ts': [
      "import { RatedTitle } from '../../domain/entities/rated_title';",
      'export function createLoader() { return (id: string) => RatedTitle.unseen(id); }',
      'export function createAsync() { return async (id: string) => ({ title: RatedTitle.unseen(id) }); }',
      'export function createState() { return (id: string) => RatedTitle.unseen(id).snapshot(); }',
      'export function createCount() { return (id: string) => id.length; }',
    ].join('\n'),
  });
  assert.deepEqual(entityResults(planted).map(found => found.split(': ')[1]), ['createLoader', 'createAsync', 'createState']);
});

test('entity methods neither take, return nor build another instance of their class', () => {
  assert.deepEqual(entityCopies(productionProgram()), []);
  const planted = fixtureProgram({
    'src/domain/entities/rated_title.ts': entitySource.replace('  fail(): void', '  withoutRetry() { return RatedTitle.restore({ ...this.snapshot(), retry: null }); }\n  copy() { return new RatedTitle(this.snapshot()); }\n  failOther(other: RatedTitle, all: readonly RatedTitle[]): void { other.fail(); all.forEach(title => title.fail()); }\n  fail(): void'),
  });
  assert.deepEqual(entityCopies(planted).map(found => found.replace(/ at .*/, '')),
    ['RatedTitle.withoutRetry returns RatedTitle', 'RatedTitle.withoutRetry creates RatedTitle', 'RatedTitle.copy returns RatedTitle', 'RatedTitle.copy creates RatedTitle',
      'RatedTitle.failOther takes RatedTitle as other', 'RatedTitle.failOther takes RatedTitle as all']);
});

test('value objects hold no array, map or set that can change', () => {
  assert.deepEqual(mutableValueParts(productionProgram()), []);
  const planted = fixtureProgram({
    'src/domain/value_objects/policy.ts': [
      'export interface Policy {',
      '  readonly tags: Array<string>; readonly byName: Map<string, number>; readonly seen: Set<string>;',
      '  readonly fixed: readonly string[]; readonly lookup: ReadonlyMap<string, number>; readonly members: ReadonlySet<string>;',
      '}',
      'export type Names = string[];',
    ].join('\n'),
  });
  assert.deepEqual(mutableValueParts(planted), ['Policy.tags', 'Policy.byName', 'Policy.seen', 'Names']);
});

test('no module keeps state at the top level, however it was created', () => {
  assert.deepEqual(moduleStateValues(productionProgram()), []);
  const planted = fixtureProgram({
    'src/application/session/cache_epoch.ts': 'export interface CacheEpoch { advance(): void; ticket(): number }\nexport function createCacheEpoch(): CacheEpoch { let value = 0; return { advance: () => { value += 1; }, ticket: () => value }; }\n',
    'src/presentation/lampa/views/cache.ts': [
      "import { createCacheEpoch } from '../../../application/session/cache_epoch';",
      'function createCache() { return new Map<string, number>(); }',
      'function makeCounter() { let n = 0; return () => ++n; }',
      'export const cache = createCache();',
      "export const names = 'a,b'.split(',');",
      'export const epoch = createCacheEpoch();',
      'export const nextId = makeCounter();',
      'export const registry = Object.freeze({ cache: new Map<string, number>() });',
      'export const wrapped = Object.freeze({ epoch: createCacheEpoch() });',
      "export const fixed = Object.freeze('a,b'.split(','));",
      'export const lookup: ReadonlyMap<string, number> = createCache();',
      'export const clock = Object.freeze({ now: () => 1, epoch: createCacheEpoch, counter: makeCounter });',
      "export const markers = Object.freeze({ badge: 'x', sizes: Object.freeze([1, 2]) });",
    ].join('\n'),
  });
  assert.deepEqual(moduleStateValues(planted).map(found => found.replace(/^.*:\d+ /, '')), ['cache', 'names', 'epoch', 'nextId', 'registry', 'wrapped']);
});

test('a port is an interface, not an alias', () => {
  assert.deepEqual(aliasPorts(productionProgram()), []);
  const planted = fixtureProgram({
    'src/application/ports/system/clock.ts': [
      'export type Clock = { now(): number };',
      'interface A { a(): void }',
      'interface B { b(): void }',
      'export type Both = A & B;',
      'export type Cancel = () => void;',
      "export type Kind = 'timeout' | 'blocked';",
      'export type Event = { readonly code: string };',
    ].join('\n'),
  });
  assert.deepEqual(aliasPorts(planted), ['Clock', 'Both']);
});

test('a port stays narrow, counting the members it inherits', () => {
  assert.deepEqual(widePorts(productionProgram()), []);
  const methods = (prefix: string) => [1, 2, 3, 4, 5].map(index => prefix + index + '(): void;').join(' ');
  const planted = fixtureProgram({
    'src/application/ports/system/clock.ts': 'export interface A { ' + methods('a') + ' }\nexport interface B { ' + methods('b') + ' }\nexport interface WideClock extends A, B {}\n',
  });
  assert.deepEqual(widePorts(planted), ['WideClock has 10 members']);
});

test('a literal passed or returned where a port is expected is an implementation outside the adapters', () => {
  assert.deepEqual(portLiterals(productionProgram()), []);
  const planted = fixtureProgram({
    'src/application/ports/system/diagnostics.ts': 'export interface Diagnostics { report(code: string): void }\nexport interface DiagnosticEvent { readonly code: string }\n',
    'src/application/use_cases/deliver.ts': [
      "import type { DiagnosticEvent, Diagnostics } from '../ports/system/diagnostics';",
      'function deliver(diagnostics: Diagnostics, event: DiagnosticEvent) { diagnostics.report(event.code); }',
      "export function run() { deliver({ report() {} }, { code: 'x' }); }",
      "export function narrow(): Pick<Diagnostics, 'report'> { return { report: () => {} }; }",
      'export function frozen() { deliver(Object.freeze({ report() {} }), { code: "y" }); }',
    ].join('\n'),
    'src/infrastructure/system/console_diagnostics.ts': "import type { Diagnostics } from '../../application/ports/system/diagnostics';\nexport const consoleDiagnostics: Diagnostics = { report() {} };\n",
  });
  assert.deepEqual(portLiterals(planted), ['src/application/use_cases/deliver.ts:3', 'src/application/use_cases/deliver.ts:4', 'src/application/use_cases/deliver.ts:5']);
});

test('only the IndexedDB adapter restores a title or reads its state', () => {
  assert.deepEqual(persistenceCalls(productionProgram()), []);
  const planted = fixtureProgram({
    'src/domain/entities/rated_title.ts': entitySource,
    'src/application/use_cases/observe.ts': "import { RatedTitle } from '../../domain/entities/rated_title';\nexport function copy(title: RatedTitle) {\n  return RatedTitle.restore(title.snapshot()).snapshot().id;\n}\n",
    'src/infrastructure/repositories/indexeddb/repository.ts': "import { RatedTitle } from '../../../domain/entities/rated_title';\nexport const decode = (title: RatedTitle) => RatedTitle.restore(title.snapshot());\n",
  });
  assert.deepEqual(persistenceCalls(planted), ['src/application/use_cases/observe.ts:3', 'src/application/use_cases/observe.ts:3', 'src/application/use_cases/observe.ts:3']);
});

test('only the composition creates the session objects shared by the page', () => {
  assert.deepEqual(sessionFactoryCalls(productionProgram()), []);
  const planted = fixtureProgram({
    'src/application/session/cache_epoch.ts': 'export function createCacheEpoch() { return { ticket: () => 1 }; }\n',
    'src/application/session/interest.ts': 'export function createInterest() { return { wanted: () => true }; }\n',
    'src/application/use_cases/observe.ts': [
      "import { createCacheEpoch as epochOf } from '../session/cache_epoch';",
      "import * as session from '../session/cache_epoch';",
      "import { createInterest } from '../session/interest';",
      'export function observe() { return [epochOf(), session.createCacheEpoch(), createInterest()]; }',
    ].join('\n'),
    'src/application/composition/compose.ts': "import { createCacheEpoch } from '../session/cache_epoch';\nexport const compose = () => createCacheEpoch();\n",
  });
  assert.deepEqual(sessionFactoryCalls(planted), ['src/application/use_cases/observe.ts:4 epochOf', 'src/application/use_cases/observe.ts:4 session.createCacheEpoch']);
});

test('ports and session objects address a title by its key type, not by a string', () => {
  assert.deepEqual(stringAddresses(productionProgram()), []);
  const planted = fixtureProgram({
    'src/application/ports/external/notes.ts': [
      'export type MediaKeyId = string & { readonly brand: unique symbol };',
      'export interface TitleNotes { find(id: string): Promise<string>; byKey(key: MediaKeyId): void; named(label: string): void }',
    ].join('\n'),
    'src/application/session/memory.ts': 'export function remember(mediaKey: string, count: number) { return mediaKey.length + count; }\n',
  });
  assert.deepEqual(stringAddresses(planted).map(found => found.replace(/^.*:\d+ /, '')), ['id', 'mediaKey']);
});

test('a domain service takes several entities, or a collection of them', () => {
  assert.deepEqual(singleEntityServices(productionProgram()), []);
  const planted = fixtureProgram({
    'src/domain/entities/rated_title.ts': entitySource,
    'src/domain/value_objects/freshness.ts': 'export interface Freshness { readonly expires: number }\n',
    'src/domain/services/titles.ts': [
      "import type { RatedTitle } from '../entities/rated_title';",
      "import type { Freshness } from '../value_objects/freshness';",
      'export function worthShowing(freshness: Freshness, now: number) { return freshness.expires > now; }',
      'export const failOne = (title: RatedTitle) => title.fail();',
      'export function failBoth(first: RatedTitle, second: RatedTitle) { first.fail(); second.fail(); }',
      'export function failAll(titles: readonly RatedTitle[]) { titles.forEach(title => title.fail()); }',
    ].join('\n'),
  });
  assert.deepEqual(singleEntityServices(planted), ['src/domain/services/titles.ts: worthShowing', 'src/domain/services/titles.ts: failOne']);
});
