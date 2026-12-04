# Canon map

This plugin applies the architecture proposed for the reference project in its 13 decisions. The table maps each canon decision (Dn) to its implementation here. A row marked *not applicable* names the reason in one line.

| Canon decision | In this plugin | Where |
|---|---|---|
| D1, D3 Clean Architecture and tactical DDD, inward dependencies | One package; directories are layers; dependency-cruiser checks every edge | [layers](guides/layers.md), [rules](../../.dependency-cruiser.cjs) |
| D2 Crate split | *Not applicable:* one TypeScript package and one IIFE. Directories play the role of crates | ADR [0002](../adr/0002-package-and-layers.md) |
| D4 Generic `pkg` utilities | *Not applicable yet:* no domain-free code has two consumers | |
| D5 Value objects | Score, MediaKey, Ratings, SourceSelection, Freshness, RetryWindow, RatingsPolicy | `src/domain/value_objects/` |
| D5a Shared model crate | *Not applicable:* a single product consumes the model | |
| D5b Entities and domain services | The `RatedTitle` entity, one per media key; stateless services for merging, lifetime and catalog identity | `src/domain/entities/`, `src/domain/services/`, ADR [0014](../adr/0014-rated-title-entity.md) |
| D6 Requests, edit policy, ports | Ports are owned by the application. *Not applicable:* request enums and an edit policy; the only user mutation is cache reset | `src/application/ports/` |
| D6a Edit service, session, undo | The title store is the single writer, and the cache epoch orders resets. *Not applicable:* undo | `src/application/session/` |
| D7 Infrastructure adapters | CUB, IndexedDB and browser system adapters; no adapter imports another | `src/infrastructure/` |
| D8 Presentation | Stricter than the canon: presentation sees only the import-free contract and never reads the domain | ADR [0015](../adr/0015-application-structure.md) |
| D9 Bootstrap | `src/bootstrap.ts` is the only composition root; factories, no container | ADR [0006](../adr/0006-lampa-and-bootstrap.md) |
| D10 Dynamic dispatch | Dependencies are passed to `createX` factories as interfaces | |
| D11 Serialization at the boundary | The domain has no storage format; `schema/ratings_v1.ts` encodes and decodes titles | `src/infrastructure/repositories/indexeddb/schema/` |
| D12 Placement rules | [Layer guide](guides/layers.md#where-code-belongs) | |
| D13 Limits and constants | Each limit lives with its owner | ADR [0017](../adr/0017-constants-and-policies.md) |
| D14 Errors | `RatingsSourceError` and `RatingsStorageError` with `kind` and `code()` | ADR [0016](../adr/0016-typed-errors-and-diagnostics.md) |
| D15 Logging | Only use cases and the title store report recovered failures through the `Diagnostics` port | ADR [0016](../adr/0016-typed-errors-and-diagnostics.md) |
| D16 Translation | *Not applicable:* repository text is English | |
| D17 Testing | Unit, integration, contract, browser and architecture tests | [testing](guides/testing.md) |
| D18 Rendering and GPU | *Not applicable:* Lampa renders; views only update plugin-owned DOM idempotently | [rendering](guides/rendering.md) |
| D19 Tools | *Not applicable:* development scripts live in `scripts/` | |
| D20 Threads and frame order | *Not applicable:* one event loop. The epoch and the title store order asynchronous work | [concurrency](guides/threading.md) |
| D21 MCP | *Not applicable* | |
| D22 One policy for every origin | *Not applicable:* one source of changes | |
| D23, D26 Architecture checks and thresholds | dependency-cruiser matrix, generic-name ban, port width and module length tests | ADR [0019](../adr/0019-architecture-checks.md) |
| D24 Migration | Small green steps; the v1 storage fixture guards every step | [migration](migration/plan.md) |
| D25 SOLID | Review table and executable checks | [checks](guides/checks.md#solid-review) |
| D27 Glossary and banned names | [Glossary](../../ARCHITECTURE.md#glossary); `common`, `helper(s)` and `util(s)` fail the import check | |
| D28 Contributor instructions | [AGENTS.md](../../AGENTS.md) | |
