# 0037. Let domain services read entities, and check the roles a review got past

Status: Accepted, amended by [0040](0040-type-rules-read-types.md)
Date: 2026-12-08

## Context

ADR 0020 keeps domain services for rules that span several entities, but the import rules let a service import only values and services, and let an entity import services. A rule over several entities could not name them, while a service holding a rule over one entity's values passed every check. A review also planted module state that the rule for collections with mutators missed: a factory's closure such as `createCacheEpoch()`, a counter and `Object.freeze({ cache: new Map() })`. It planted an entity method that changes another instance, a use case that creates its own cache epoch, and a port that addresses a title by a string. Every check accepted them.

## Decision

- The import rules let `domain/services/` import entities, values and services, and `domain/entities/` only entities and values. An entity does not depend on the services that coordinate it.
- Each function a domain service exports takes two entities or a collection of them. A rule over one entity or its values belongs to the entity or a value object.
- No module keeps state at the top level. A top-level value that can be called, is a collection with mutators, or holds such a value in a property must be a function, a reference or a frozen literal of such values. A frozen literal holds no instance created with `new`.
- An entity method takes no other instance of its class.
- Only the composition, bootstrap and the session itself create the session objects shared by the page. A use case may create the per-call `createInterest`.
- A port or session function takes no title as a plain string named `id`, `key`, `media` or `title`.

## Alternatives

Keeping services blind to entities and writing them against structural interfaces would keep the old import rules, but would hide which entities a rule spans. Forbidding `application/session/` imports in use cases would also reject `createInterest`, which holds the state of a single call.

## Consequences

There are still no domain services. The new rules are type-checker and syntax rules in the architecture tests, each with a planted violation. The name rule for string addresses catches only the usual names; review keeps the rest.
