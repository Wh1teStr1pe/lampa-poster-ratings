# Layers and dependency injection

The standalone JavaScript entry is the starting point for migration. Place new TypeScript source under the following paths.

| Location | Responsibility | Allowed internal dependencies |
| --- | --- | --- |
| `src/domain/{value_objects,entities,services}/` | Media identity, validated scores and rules for selecting available ratings | Domain |
| `src/application/ports/` | Define the ratings source and repository contracts in terms understood by the use cases | Ports, domain |
| `src/application/use_cases/` | Coordinate retrieval, shared in-flight requests and cache updates | Use cases, ports, domain |
| `src/infrastructure/repositories/` | Implement persistent storage and map IndexedDB records to application types | Infrastructure, ports, domain |
| `src/infrastructure/cub/` | Validate CUB responses and map missing or invalid data to the source contract | Infrastructure, ports, domain |
| `src/presentation/lampa/` | Read cards, observe visibility, render badges and register Lampa settings | Presentation, use cases, ports, domain |
| `src/bootstrap.ts` | Construct concrete adapters, inject them into use cases and register the UI | All production layers |
| `src/tests/` | Exercise rules, use cases, adapter contracts and integration behavior | Production code and test helpers |

### Ownership

A rating and a media key are value objects. Keep their invariants in the domain. Introduce an entity when the model has an identity and behavior across state changes. Keep network payloads, database schemas and DOM elements with their adapters. Place an input or result type shared by a use case and its caller alongside the use case.

The application owns its ports. A use case takes a ratings source and a ratings repository as explicit parameters. Tests can supply in-memory implementations of the same contracts. The repository is keyed by media type and TMDB ID. An empty successful result and a network failure have different retry behavior; the source contract must distinguish them.

### Composition and execution

Use manual dependency injection in `src/bootstrap.ts`. Construct the CUB source and IndexedDB repository once, pass them into the use cases, then pass the configured use cases into Lampa presentation. Keep visibility subscriptions and badge elements in presentation. Keep request sharing independent of individual poster elements.

Keep imports statically resolvable, including dynamic imports with literal specifiers. Review changes to layer ownership together with the rule configuration and the table above.
