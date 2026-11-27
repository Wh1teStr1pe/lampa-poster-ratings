# Lampa Poster Ratings architecture

The plugin reads ratings for films and series. The Lampa adapter observes cards, sends scalar input and preferences to the display use case, and renders its response. The lookup use case operates on a ratings source, a repository and an injected clock. Bootstrap connects CUB and IndexedDB to those ports and installs the presentation adapter. The distributed artifact is a single browser script.

| Question | Reference |
|---|---|
| Where does a new file, DTO, schema or invariant belong? | [Layers and type ownership](docs/architecture/guides/layers.md) |
| Which imports does the hook permit? | [Executable rules](.dependency-cruiser.cjs) and [checks](docs/architecture/guides/checks.md) |
| Why does presentation receive a use-case response? | [Decision 0001](docs/adr/0001-presentation-use-case-boundary.md) |
| How do changes get verified? | [Development instructions](AGENTS.md) and [tests and review](docs/architecture/guides/checks.md) |

## Adaptation of the reference proposal

The source is the 13 proposed decisions at the reviewed revision. The table records their local scope and the reasons for technology-specific differences.

| Source ADR | Application to this plugin |
|---|---|
| 0001 · Clean Architecture, DDD, SOLID | Apply inward dependencies, the domain modeling rules in the layer guide, and the SOLID review checks. Our UI reads use-case response DTOs. |
| 0002 · Workspace boundaries | One TypeScript package and browser bundle. Directories define layers and technology adapters. Development tools live in `scripts/` and dev dependencies. |
| 0003 · Domain model | The current model has media keys and scores. The catalog owns films and series. Cache lifetimes, DOM state and preferences have different owners from domain values. |
| 0004 · Edit gateway | The user action that mutates plugin storage is cache reset. It goes through the display contract and application to the repository. Film editing, revisions, permission prompts and undo belong to an editor; this plugin has no corresponding workflow. |
| 0005 · Ports and adapters | The application owns the ratings source and repository contracts. CUB and IndexedDB are separate adapters. Inject the clock as a function. |
| 0006 · Presentation and bootstrap | Lampa owns host events, settings, visible text and DOM rendering. Bootstrap constructs dependencies manually. Keep user-facing text in English under the repository language policy. |
| 0007 · Data, errors, logging and constants | Decode external data in its adapter. Keep the v1 storage schema and its compatibility fixture independent. Distinguish a successful empty lookup from a request failure. Keep limits with their owner (score range, cache TTL, request timeout, visibility delay). Surface reset failures in the UI. |
| 0008 · Rendering | Lampa provides the renderer. Verify badge placement, native fallbacks and reactions with the shipped script in Chromium. GPU pipelines, shader parity and GPU tests belong to the reference project. |
| 0009 · Threading and MCP | The browser event loop owns the DOM. Use visibility subscriptions and cancellable listeners; guard delayed callbacks when Lampa reuses a card. Application owns shared requests and ordered cache mutations. This plugin has no device threads or MCP endpoint. |
| 0010 · Testing | Unit tests cover policy and use cases with controlled clocks and ports. Integration tests exercise adapters, persistent formats, imports and the browser bundle. Full host navigation and performance on the TV require separate verification. |
| 0011 · Tooling | Bun builds and runs tests, TypeScript checks the core without browser libraries, dependency-cruiser checks imports, and prek invokes the architecture check. Cargo, clippy and Rust CI targets apply to the reference project. |
| 0012 · Migration | Preserve existing IndexedDB records and browser behavior across refactors. Run compatibility tests against independently created v1 records, rebuild the artifact and verify the result. The Rust workspace migration phases apply to the original repository. |
| 0013 · Architecture documentation | This file is the map. Guides describe the current implementation; ADRs record boundary decisions. Update the map, affected guides, rules and regression tests together. `AGENTS.md` is the entry point for contributor instructions. |
