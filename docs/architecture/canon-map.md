# Canon map

Why: ADR [0013](../adr/0013-documentation-ownership.md).

This plugin applies a reference Clean Architecture and DDD proposal of 13 decision records with decisions D1–D28. The table maps each canon decision (Dn) to its implementation here. A row marked *not applicable* names the reason in one line.

| Canon decision | In this plugin | Where |
|---|---|---|
| D1 Documentation and contributor instructions | `ARCHITECTURE.md` is the map, guides describe the implementation, ADRs record decisions, `AGENTS.md` holds the rules | [ADR 0013](../adr/0013-documentation-ownership.md) |
| D3 Clean Architecture and tactical DDD, inward dependencies | One package; directories are layers; dependency-cruiser checks every edge | [layers](guides/layers.md), [rules](../../.dependency-cruiser.cjs) |
| D2 Crate split | *Not applicable:* one TypeScript package and one IIFE. Directories play the role of crates | ADR [0002](../adr/0002-package-and-layers.md) |
| D4 Generic `pkg` utilities | *Not applicable yet:* no domain-free code has two consumers | |
| D5 Value objects | Score, MediaKey, RatingSource, Ratings, CardObservation, SourceSelection, Freshness, RetryWindow, RatingsPolicy | `src/domain/value_objects/` |
| D5a Shared model crate | *Not applicable:* a single product consumes the model | |
| D5c Builder domain | *Not applicable:* the plugin has no second product | |
| D5b Entities and domain services | The `RatedTitle` entity, one per media key; its methods change only its own instance. Domain services are reserved for rules spanning several entities and may read entities, which never import services; there are none, so single-entity rules live in the entity and its value objects | `src/domain/entities/`, ADRs [0014](../adr/0014-rated-title-entity.md), [0020](../adr/0020-strict-ddd-roles.md), [0037](../adr/0037-domain-services-read-entities.md) |
| D6 Requests, edit policy, ports | Ports are owned by the application and grouped by kind like the adapters: `external`, `repositories`, `system`. *Not applicable:* request enums and an edit policy; the only user mutation is cache reset | `src/application/ports/`, ADR [0022](../adr/0022-ports-by-kind.md) |
| D6a Edit service, session, undo | The title store is the single writer, and the cache epoch orders resets. *Not applicable:* undo | `src/application/session/` |
| D6b Scripting | *Not applicable:* the plugin has no scripting language | |
| D6c Builder application | *Not applicable:* the plugin has no second product | |
| D7 Infrastructure adapters | CUB, IndexedDB and browser system adapters; no adapter imports another | `src/infrastructure/` |
| D8 Presentation | Stricter than the canon: presentation sees only the import-free contract and never reads the domain | ADR [0015](../adr/0015-application-structure.md) |
| D9 Bootstrap | `composePosterRatings` builds the graph; `src/bootstrap.ts` only picks adapters. Factories, narrow roles, no container | ADRs [0006](../adr/0006-lampa-and-bootstrap.md), [0021](../adr/0021-composition-and-narrow-roles.md) |
| D10 Dynamic dispatch and batched ports | Dependencies are passed to `createX` factories as interfaces. Ports are called per title, not per frame: a title is looked up at most once per freshness period, and the queue limits lookups to two at once | |
| D11 Serialization at the boundary | The domain has no storage format; `schema/ratings_v1.ts` encodes and decodes titles | `src/infrastructure/repositories/indexeddb/schema/` |
| D12 Placement rules | [Layer guide](guides/layers.md#where-code-belongs); use cases grouped by context in `use_cases/<context>/` and returning response models | ADR [0020](../adr/0020-strict-ddd-roles.md) |
| D13 Limits and constants | Each limit lives with its owner | ADR [0017](../adr/0017-constants-and-policies.md) |
| D14 Errors | `RatingsSourceError` and `RatingsStorageError` with `kind` and `code()` | ADR [0016](../adr/0016-typed-errors-and-diagnostics.md) |
| D15 Logging | Use cases and the session parts that recover from failures (title store, refresh queue, listener delivery) report them through the `Diagnostics` port | ADR [0016](../adr/0016-typed-errors-and-diagnostics.md) |
| D16 Translation | *Not applicable:* the UI is English-only by decision (ADR 0006); there is no locale to translate into | |
| D17 Testing | Unit, integration, contract, browser and architecture tests | [testing](guides/testing.md) |
| D18 Rendering and GPU | *Not applicable:* Lampa renders; views only update plugin-owned DOM idempotently | [rendering](guides/rendering.md) |
| D19 Tools | *Not applicable:* development scripts live in `scripts/` | |
| D20 Threads and frame order | *Not applicable:* one event loop. The epoch and the title store order asynchronous work | [concurrency](guides/threading.md) |
| D21 MCP | *Not applicable* | |
| D22 One policy for every origin | *Not applicable:* changes come from cards, lookups and the reset, but none needs consent, limits or a guard; the entity's transitions are the single policy | |
| D23, D26 Architecture checks and thresholds | dependency-cruiser matrix, generic-name ban, metric and DDD rule tests, thresholds that a hook keeps from rising | ADRs [0019](../adr/0019-architecture-checks.md), [0028](../adr/0028-architecture-rules-in-hooks.md) |
| D24 Migration | Small green steps; the v1 storage fixture guards every step | [migration](migration/plan.md) |
| D25 SOLID | Review table and executable checks | [checks](guides/checks.md#solid-review) |
| D27 Glossary and banned names | [Glossary](../../ARCHITECTURE.md#glossary); `common`, `helper(s)` and `util(s)` fail the import check | |
| D28 Contributor instructions | [AGENTS.md](../../AGENTS.md) | |
