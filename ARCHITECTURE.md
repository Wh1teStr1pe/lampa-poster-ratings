# Lampa Poster Ratings architecture

The plugin reads ratings for films and series. The Lampa adapter observes cards, sends scalar input and preferences to the display use case, and renders its response. The lookup use case operates on a ratings source, a repository and an injected clock. Bootstrap connects CUB and IndexedDB to those ports and installs the presentation adapter. The distributed artifact is a single browser script.

| Question | Reference |
|---|---|
| Where does a new file, DTO, schema or invariant belong? | [Layers and type ownership](docs/architecture/guides/layers.md) |
| Which imports does the hook permit? | [Executable rules](.dependency-cruiser.cjs) and [checks](docs/architecture/guides/checks.md) |
| Why does presentation receive a use-case response? | [Decision 0001](docs/adr/0001-presentation-use-case-boundary.md) |
| How do changes get verified? | [Development instructions](AGENTS.md) and [tests and review](docs/architecture/guides/checks.md) |

## Source tree and dependencies

```text
src/
  bootstrap.ts                            manual dependency injection
  presentation/lampa/                     Lampa host events, views and settings
  application/use_cases/                  display contract and lookup workflows
  application/ports/                      source and repository interfaces
  domain/value_objects/                   media identity and score invariants
  infrastructure/cub/                     CUB requests and payload validation
  infrastructure/repositories/indexeddb/
    schema/                               versioned storage layout and codecs
  tests/{unit,integration}/                policy, adapter and browser checks
```

Presentation imports the public display contract. Application implementations depend on domain values and application-owned ports; CUB and IndexedDB implement those ports. Domain has no outward dependencies. Only bootstrap knows all the concrete collaborators. The [layer guide](docs/architecture/guides/layers.md) and [executable graph](.dependency-cruiser.cjs) specify the allowed edges.

## Placement and invariants

- Keep a request or response beside its use case, and a port result beside its port. Reserve `src/application/dto/` for a shape shared by two distinct use cases. Keep the persisted representation and migrations in the owning storage adapter's `schema/`. [Type placement](docs/architecture/guides/domain.md)
- The display use case selects each enabled score independently. With both scores absent, default details restore host-controlled rating visibility; Cardify removes the plugin scores beside certification. The host owns reactions and metadata; presentation updates only the rating elements and their marker classes. [Rendering](docs/architecture/guides/rendering.md)
- Share lookup work by media key. Presentation owns view lifetime; application owns freshness and the ordering of cache mutations. [Concurrency](docs/architecture/guides/threading.md)
- Use TDD. Verify the distributed bundle against offline browser fixtures and verify performance separately on the target WebView. [Testing](docs/architecture/guides/testing.md)

## Vocabulary

**Media key** combines a TMDB media kind and ID. **Direct score** comes from the current host card. **Enrichment** fetches a missing rating through CUB. **Cache entry** contains both scores, their freshness deadline and an optional retry deadline. **Display request** describes what a single view can render immediately and how it can receive later updates. **Cardify** is a Lampa theme with its own detail layout.

## Documentation

[AGENTS.md](AGENTS.md) contains contributor instructions. The [architecture index](docs/architecture/README.md) leads to the guides, [module map](docs/architecture/migration/module-map.md) and [migration plan](docs/architecture/migration/plan.md). The [ADR log](docs/adr/README.md) records the reasoning behind the current boundaries.

## Adaptation of the reference proposal

The source is the 13 proposed decisions at the reviewed revision. The table records their local scope and the reasons for technology-specific differences.

| Source ADR | Application to this plugin |
|---|---|
| 0001 · Clean Architecture, DDD, SOLID | Apply inward dependencies, the domain modeling rules in the layer guide, and the SOLID review checks. Our UI reads use-case response DTOs. |
| 0002 · Workspace boundaries | One TypeScript package and browser bundle. Directories define layers and technology adapters. Development tools live in `scripts/` and dev dependencies. |
| 0003 · Domain model | The current model has media keys and scores. The catalog owns films and series. Cache lifetimes, DOM state and preferences have different owners from domain values. |
| 0004 · Edit gateway | The user action that mutates plugin storage is cache reset. It goes through the display contract and application to the repository. Film editing, revisions, permission prompts and undo belong to an editor; this plugin has no corresponding workflow. |
| 0005 · Ports and adapters | The application owns the ratings source and repository contracts. CUB and IndexedDB are separate adapters. Inject the clock as a function. |
| 0006 · Presentation and bootstrap | Lampa supplies events, settings APIs and the layout. Plugin presentation registers settings and renders its own text and badges. Bootstrap constructs dependencies manually. Keep user-facing text in English under the repository language policy. |
| 0007 · Data, errors, logging and constants | Decode external data in its adapter. Keep the v1 storage schema and its compatibility fixture independent. Distinguish a successful empty lookup from a request failure. Keep limits with their owner (score range, cache TTL, request timeout, visibility delay). Report reset failures through the host notifier, with a console warning as fallback. |
| 0008 · Rendering | Lampa provides the renderer. Verify badge placement, native fallbacks and reactions with the shipped script in Chromium. GPU pipelines, shader parity and GPU tests belong to the reference project. |
| 0009 · Threading and MCP | The browser event loop owns the DOM. Use visibility subscriptions and cancellable listeners; guard delayed callbacks when Lampa reuses a card. Application owns shared requests and ordered cache mutations. This plugin has no device threads or MCP endpoint. |
| 0010 · Testing | Unit tests cover policy and use cases with controlled clocks and ports. Integration tests exercise adapters, persistent formats, imports and the browser bundle. Full host navigation and performance on the TV require separate verification. |
| 0011 · Tooling | Bun builds and runs tests, TypeScript checks the core without browser libraries, dependency-cruiser checks imports, and prek invokes the architecture check. Cargo, clippy and Rust CI targets apply to the reference project. |
| 0012 · Migration | Preserve existing IndexedDB records and browser behavior across refactors. Run compatibility tests against independently created v1 records, rebuild the artifact and verify the result. The Rust workspace migration phases apply to the original repository. |
| 0013 · Architecture documentation | This file is the map. Guides describe the current implementation; ADRs record boundary decisions. Update the map, affected guides, rules and regression tests together. `AGENTS.md` is the entry point for contributor instructions. |
