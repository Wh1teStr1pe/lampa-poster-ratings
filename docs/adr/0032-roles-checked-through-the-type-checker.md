# 0032. Check the DDD roles through the type checker

Status: Accepted, amended by [0037](0037-domain-services-read-entities.md) and [0040](0040-type-rules-read-types.md)
Date: 2026-12-07

## Context

The architecture tests of ADRs 0025 and 0028 read the syntax tree. They missed what only types show. A use case could return an entity through an inferred type or a returned function. An entity method could build a copy of its class through a static factory. A value object could hold a `Map` or an `Array` behind a `readonly` property. A port could grow past seven members by extending other interfaces. A literal passed where a port is expected implemented the port outside the adapters. `RatedTitle.restore` and `snapshot` could be called outside the storage adapter. The rule against top-level module state covered only the domain and application. Each rule had a test that passed on the code, but nothing showed that the test could fail.

## Decision

- `src/tests/support/typed_program.ts` builds a TypeScript program with the checker over the production sources, and an in-memory program over fixture files.
- `architecture_types.test.ts` checks with the checker: an exported use case returns no type that reaches `RatedTitle`, its state or its view; an entity method neither returns nor builds an instance of its class; a value object holds no array, map or set with mutators; a port counts the members it inherits; an object literal in a place typed as a port appears only in adapters, ports, composition and bootstrap; only the IndexedDB adapter and the entity itself call `restore` and `snapshot`.
- Every rule runs on the production program, where it finds nothing, and on a fixture that plants each violation it names, where it finds exactly those.
- No plugin module keeps top-level state: a `let`, a shared instance, or an object or array literal that `Object.freeze` does not wrap, nested literals included.
- The syntactic tests stay. They are fast, and they still name the rules the type checker does not cover.

## Alternatives

A lint plugin with type information would run the same queries, but adds a tool and its configuration. Checking only by syntax keeps the tests fast but cannot follow inferred types. Deep freezing at run time would need a helper in every layer and still not stop the next unfrozen constant.

## Consequences

The integration suite builds one more program, about a second. A rule that stops matching fails its fixture test. A new adapter literal must be typed as its port inside an adapter or composition. A new constant must be frozen when it is written.
