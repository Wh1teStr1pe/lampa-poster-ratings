# Layers and placement

The source entry is `src/bootstrap.ts`. Bun bundles it into the standalone browser script at the repository root. dependency-cruiser enforces the table below; the [executable rules](../../../.dependency-cruiser.cjs) are the source of truth.

| Location | Responsibility | May import |
| --- | --- | --- |
| `domain/value_objects/` | Immutable values and their invariants | Value objects |
| `domain/services/` | Stateless domain rules over values | Services, value objects |
| `domain/entities/` | Identity with owned state transitions | Entities, services, value objects |
| `application/ports/` | Contracts the application needs from technologies, and their errors | Ports, entities, value objects |
| `application/dto/` | Data shared by two or more use cases | DTOs, value objects |
| `application/session/` | Application state outside the domain: title store, refresh queue, cache epoch | Session, ports, entities, value objects |
| `application/use_cases/` | One scenario per file | Use cases, session, DTOs, ports, domain |
| `application/contracts/` | The public contract for presentation | Nothing |
| `application/mappers/` | Pure conversions between contract shapes and domain values | Mappers, contracts, DTOs, domain services, value objects |
| `application/facade/` | Implements the public contract with the use cases | Facade, contracts, mappers, DTOs, use cases |
| `infrastructure/cub/` | CUB transport and payload decoding | Same adapter, ports, value objects |
| `infrastructure/repositories/indexeddb/` | IndexedDB transactions and the versioned schema | Same adapter, ports, entities, value objects |
| `infrastructure/system/` | Browser clock, timers and console | Same adapter, ports |
| `presentation/lampa/host/` | Lampa globals, events, card payloads and visibility | Host, contracts |
| `presentation/lampa/presenters/` | View models from displayed ratings | Presenters, contracts |
| `presentation/lampa/views/` | DOM drawing and styles | Views, presenter view models |
| `presentation/lampa/settings/` | The settings screen and preference reading | Settings, host, contracts |
| `presentation/lampa/controllers/` | Binds visible cards to the ratings service | Controllers, host, presenters, views, settings, contracts |
| `bootstrap.ts` | Composition root | Every production layer |
| `tests/` | Executable specifications and shared fakes | Everything |

No production module may import tests, and domain and application code may not import npm packages or Node built-ins. `tsconfig.core.json` checks domain and application without DOM types, so timers and storage reach them only through ports.

## Where code belongs

| A change is triggered by… | Owner |
|---|---|
| A score, media key or other value invariant | A value object in `domain/value_objects/` |
| A rule that combines values, such as merging card and lookup scores or choosing how long scores stay fresh | A function in `domain/services/` |
| How a title's ratings change over time | A transition of `RatedTitle` |
| A user-visible scenario | A use case in `application/use_cases/`. Keep its request and result types beside it |
| A shape that two use cases share | `application/dto/`. Extract it when the second use case needs it |
| A technology the application needs | A port in `application/ports/`, implemented in `infrastructure/` and wired in bootstrap |
| What presentation sends and receives | `application/contracts/`. Map it in `application/mappers/` |
| A remote or stored format | The owning adapter: `cub/cub_title_payload.ts` or `indexeddb/schema/` |
| A Lampa field, event or DOM structure | `presentation/lampa/host/` |
| How ratings look | A presenter's view model and its view |

Name a module after its responsibility. `common`, `helper(s)` and `util(s)` fail the import check.

## Dependency injection

`bootstrap.ts` creates every collaborator and passes it to a `createX` factory as an interface. There is no container and no service locator. A use case receives ports and session objects explicitly, so a test can wire the same graph with fakes. See [`tests/support/core.ts`](../../../src/tests/support/core.ts).
