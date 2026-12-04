# Architecture checks

Install Node.js (a version supported by the pinned dependency-cruiser), Bun and prek. From the repository root run:

```sh
bun install --frozen-lockfile
prek install
prek run architecture --all-files
```

The pre-commit hook runs dependency-cruiser on the TypeScript source tree. Run `bun run check:architecture` for the same graph check outside Git. New clones need their own hook installation.

The [configuration](../../../.dependency-cruiser.cjs) checks allowed local imports, production imports of tests, unresolved imports and cycles. Domain and application code may use language primitives and internal modules allowed by the layer guide. Importing Node built-ins or npm packages into those layers fails the check.

Bootstrap can wire any registered production layer. Its local imports must resolve inside those layers. Type-only imports and re-exports participate in the graph. When a project tsconfig is present, its path mappings are used for resolution. For example, a use case may import a repository interface from `application/ports`. Importing its IndexedDB implementation from `infrastructure` fails the check.

The hook checks both runtime and type-only imports. Presentation's only application entry is `application/contracts/`, which has zero outgoing imports; that also catches a domain type re-exported through it. Presentation imports of the domain, use cases, the facade, DTOs, ports and infrastructure fail the check. Inside presentation, views see only presenter view models, and the host sees neither presenters nor views.

The hook rejects imports between adapters in both directions. It permits a use case to import from `application/dto/`. Reviewers verify that two distinct use cases share a shape before extracting a DTO. Session state cannot import use cases, and ports cannot import session state. The integration suite exercises both allowed and forbidden imports against the real dependency-cruiser configuration.

Inside the domain, value objects import only value objects, services also import value objects, and entities also import services. A production module named `common`, `helper(s)` or `util(s)` fails the check: name a module after its responsibility.

Every source module must belong to a registered location, including an isolated module with zero imports and zero importers. An isolated module inside a registered layer is valid.

[`architecture_metrics.test.ts`](../../../src/tests/integration/architecture_metrics.test.ts) keeps each port interface to at most seven members and each production module to at most 150 lines. [`bundle_freshness.test.ts`](../../../src/tests/integration/bundle_freshness.test.ts) fails when the committed bundle differs from a fresh build. Only the title store and the composition may import repository ports: the title store is the single writer of rated titles. Raise neither threshold; split the module or the port instead. The same test rejects an entity instance method that creates or returns a new entity, and time, timers, randomness, logging or browser globals in domain and application code.

Review responsibilities, runtime data validation, dependency injection and calls to browser globals during code review. The import graph only captures dependencies visible to static analysis. Follow the red, green, refactor cycle. For a focused iteration, run a single test file or filter by name. Run `bun test src/tests/unit`, then `bun run build` before `bun test src/tests/integration`. Run `bun run typecheck` to check the inner layers with an ECMAScript-only library, the browser entry with DOM types, and the test sources with their own configuration. Verify scrolling on the target TV separately.

The integration suite exercises the distributed bundle in headless Chromium on offline default and Cardify detail fixtures. After installing dependencies, run `bunx playwright-core install chromium` once. Rebuild the bundle before testing changes to its source.

## Architecture audit

In each review, trace the affected workflow from its entry point through the use case and its ports. For a project-wide review, cover each production layer. Use the [module map](../migration/module-map.md) and the relevant [ADRs](../../adr/README.md) to check these points:

- **Dependencies and wiring.** Run `bun run check:architecture` and `bun run typecheck`. Inspect the actual callers and bootstrap wiring. Presentation consumes the public contract, the core owns its abstractions, and concrete adapters meet in bootstrap.
- **Ownership.** Check where decisions and types live. The domain owns value invariants and rating transitions, the application owns scenarios, ordering and selection, and adapters own host events, wire payloads and storage schemas. Verify DTO placement against the [layer guide](layers.md#where-code-belongs).
- **Behavior at boundaries.** Apply the SOLID criteria below to the affected contracts. Trace the success and failure paths, including cancellation, stale results and persistence compatibility where applicable. Identify the tests that exercise those paths.

Report the reviewed scope, automated results, manual findings and any unverified behavior. For a confirmed defect, follow the repository's TDD workflow and repeat the affected checks after the fix.

## SOLID review

| Principle | Evidence to check in a change |
|---|---|
| Single responsibility | Identify who owns the rule: Lampa layout, rating transitions, scenario orchestration, CUB transport or stored record format. Separate changes with independent reasons to vary. |
| Open/closed | Adding a source or storage technology implements the existing application port. Add an extension point when there is a concrete variation. |
| Liskov substitution | Run every implementation of a port through the same contract test, such as [the repository contract](../../../src/tests/integration/title_repository_contract.test.ts), covering both successful and failed operations. Verify missing ratings, cache reset errors, retries and completion order where relevant. |
| Interface segregation | Review each consumer's actual calls. Keep display DTOs, rendering and settings separate from storage and network methods. |
| Dependency inversion | Run the import check. Inspect bootstrap wiring and test the use case with controlled dependencies. |

Review the changes in responsibilities and the number of dependencies when a module grows. The import graph and TypeScript enforce structure. Contract tests enforce observable behavior. Review covers the domain meaning of operations, exception handling and ownership of state. Measure scrolling and repeat requests on a target device before making a performance claim.
