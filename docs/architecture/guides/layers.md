# Layers and dependency injection

The source entry is `src/bootstrap.ts`. Bun bundles it into the standalone browser script at the repository root.

| Location | Responsibility | Allowed internal dependencies |
| --- | --- | --- |
| `src/domain/value_objects/` | Media identity, score invariants and other immutable values | Value objects |
| `src/domain/services/` | Stateless domain policies over values | Services, value objects |
| `src/domain/entities/` | Identity with owned state transitions | Entities, services, value objects |
| `src/application/ports/` | Define the ratings source and repository contracts in terms understood by the use cases | Ports, domain |
| `src/application/dto/` | Application data shared by at least two distinct use cases | Application DTOs, domain |
| `src/application/use_cases/` | Coordinate retrieval, shared in-flight requests and cache updates | Use cases, application DTOs, ports, domain |
| `src/infrastructure/repositories/indexeddb/` | Own the IndexedDB repository and its storage schema | Same adapter, ports, domain |
| `src/infrastructure/cub/` | Validate CUB responses and map missing or invalid data to the source contract | Same adapter, ports, domain |
| `src/presentation/lampa/` | Map host data, observe visibility, render response DTOs and register settings | Presentation, public display use-case contract |
| `src/bootstrap.ts` | Construct concrete adapters, inject them into use cases and register the UI | All production layers |
| `src/tests/unit/` | Exercise one rule, mapper or use case with controlled dependencies | Production code and test helpers |
| `src/tests/integration/` | Exercise components together and verify adapter contracts | Production code and test helpers |

### Ownership

A rating and a media key are value objects. Keep their invariants in the domain. Introduce an entity when the model has an identity and behavior across state changes. A use case loads an entity through a repository when its operation requires one. An entity encapsulates its own state changes, and a domain service coordinates operations spanning multiple entities. The current plugin reads values from a catalog and owns no film entities.

A DTO carries data across a specific boundary. Choose its owner by what would force the type to change.

| What determines the shape? | Where it belongs |
|---|---|
| The input or output of one use case | Beside the use case. Its callers may import the contract there. |
| A port operation | Beside the port in `application/ports/`. For example, `CacheEntry` describes a repository result. |
| An identical application contract consumed by two or more distinct use cases | Extract the shared DTO into `application/dto/` when the second use case needs it. The public display contract is self-contained: its scalar UI DTOs stay local even if a second workflow needs similar fields. |
| A CUB API response | Parse the unknown payload in `infrastructure/cub/ratings_response.ts`. Validate the media ID and return domain ratings through the source port. |
| A persisted IndexedDB record | Keep versioned record types, encoders, decoders and store upgrades in `infrastructure/repositories/indexeddb/schema/`. Write the explicit storage fields. Preserve old-format fixtures and test reads from a database seeded independently of the current writer. |
| Lampa card fields, host events or DOM details | Map them in `presentation/lampa/`. For example, `read_card.ts` maps host fields to a scalar use-case input. The use case constructs a validated media key and normalizes the scores. |

Each infrastructure adapter may use its own modules, application ports and domain values. Register a new technology adapter explicitly in the import configuration. The shared DTO directory is reserved for use cases; presentation obtains a use case's public result type from that use case.

The ratings use case decides when to refresh. The cache coordinates memory, persistent reads and ordered mutations. When a persistent read fails, the cache keeps that title in memory only for the session, so a fallback entry cannot overwrite the unread record. Shared requests own concurrency, subscriptions and cancellation. Background writes are best effort, while an explicit cache reset reports persistent storage failures to settings.

The application owns its ports. A use case takes a ratings source and a ratings repository as explicit parameters. Tests can supply in-memory implementations of the same contracts. The repository is keyed by media type and TMDB ID. An empty successful result and a network failure have different retry behavior; the source contract must distinguish them.

### Composition and execution

Use manual dependency injection in `src/bootstrap.ts`. Construct the CUB source and IndexedDB repository once, pass them into the use cases, then pass the configured use cases into Lampa presentation. Presentation depends on the injected display contract. Its response provides selected scores and available asynchronous work. It also carries an opaque signature used to detect recycled views. Keep visibility subscriptions and badge elements in presentation. Keep request sharing independent of individual poster elements.

Keep imports statically resolvable, including dynamic imports with literal specifiers. Review changes to layer ownership together with the rule configuration and the table above.
