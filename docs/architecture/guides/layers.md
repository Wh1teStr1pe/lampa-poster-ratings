# Layers and placement

The source entry is `src/bootstrap.ts`. Bun bundles it into the standalone browser script at the repository root. dependency-cruiser enforces the table below; the [executable rules](../../../.dependency-cruiser.cjs) are the source of truth.

| Location | Responsibility | May import |
| --- | --- | --- |
| `domain/value_objects/` | Immutable values, their invariants and their own rules | Value objects |
| `domain/services/` | Rules that span several entities. None exist yet | Services, value objects |
| `domain/entities/` | Identity with owned state transitions; a method changes only its own instance | Entities, services, value objects |
| `application/ports/{external,repositories,system}/` | What the application needs from each kind of technology, and its typed errors | Ports, entities, value objects |
| `application/dto/` | Request and response models shared by two or more use cases | DTOs, value objects |
| `application/session/` | Application state outside the domain: title memory, unreadable marks, persistence order, title store, refresh queue, cache epoch | Session, ports, entities, value objects |
| `application/use_cases/<context>/` | One scenario per file; returns response models, never entities | Use cases, session, DTOs, ports, domain |
| `application/contracts/` | The public contract for presentation | Nothing |
| `application/mappers/` | Pure conversions between contract shapes and application models | Mappers, contracts, DTOs, value objects |
| `application/facade/` | Implements the public contract with the use cases | Facade, contracts, mappers, DTOs, use cases |
| `application/composition/` | Builds the application object graph from ports | Composition, facade, use cases, session, ports, DTOs, contracts, value objects |
| `infrastructure/external/cub/` | CUB transport, query shape and payload decoding | Same adapter, ports, value objects |
| `infrastructure/repositories/indexeddb/` | IndexedDB connection, eviction and the versioned schema | Same adapter, ports, entities, value objects |
| `infrastructure/system/` | Browser clock, timers and console | Same adapter, ports |
| `presentation/lampa/host/` | Lampa globals, readiness, events, markup, card payloads and visibility | Host, contracts |
| `presentation/lampa/presenters/` | View models from displayed ratings | Presenters, contracts |
| `presentation/lampa/views/` | DOM drawing, styles and the plugin's own markers | Views, presenter view models |
| `presentation/lampa/settings/` | The settings screen and preference reading | Settings, host, contracts |
| `presentation/lampa/controllers/` | Binds visible cards to the ratings service | Controllers, host, presenters, views, settings, contracts |
| `bootstrap.ts` | Composition root: picks the adapters and starts the UI | Every production layer |
| `tests/` | Executable specifications and shared fakes | Everything |

Only the title store and the composition may import `application/ports/repositories/`: the title store is the single writer of rated titles. No production module may import tests, and domain and application code may import neither npm packages nor Node built-ins. A test rejects time, timers, randomness, logging and browser globals in domain and application code, so they arrive only through ports.

## DDD roles

- An **entity** has an identity and a lifecycle. Its methods change its own state; it never returns a new copy of itself. `RatedTitle` is the only entity.
- A **value object** is immutable and owns the rules about itself, such as `RatingsPolicy` computing freshness or `MediaKey` deciding which card ID is a TMDB ID.
- A **domain service** holds a rule that belongs to no single entity or value, typically spanning several entities. There is none yet; do not move single-entity rules there.
- A **repository** loads and saves entities. `RatedTitleRepository` returns `RatedTitle`; the title store wraps it with memory and ordering.
- A **use case** orchestrates: it loads an entity, calls its methods, saves it and returns a response model (`TitleRatings`). It holds no business rule and never hands out an entity. A use case that serves a view sends its results through an output boundary (`RatingsView`).

## Where code belongs

| A change is triggered by… | Owner |
|---|---|
| A score, media key or other value invariant | A value object in `domain/value_objects/` |
| A rule about one title's ratings over time | A method of `RatedTitle` |
| A rule spanning several entities | A function in `domain/services/` |
| A user-visible scenario | A use case in `application/use_cases/<context>/`. Keep its own request and response types beside it |
| A model that two use cases share | `application/dto/`. Extract it when the second use case needs it |
| A technology the application needs | A port in `application/ports/<kind>/`, an adapter in `infrastructure/<kind>/`, wired in bootstrap |
| What presentation sends and receives | `application/contracts/`. Map it in `application/mappers/` |
| A remote or stored format | The owning adapter: `cub/cub_title_payload.ts` or `indexeddb/schema/` |
| A Lampa field, event, global or markup | `presentation/lampa/host/` |
| How ratings look | A presenter's view model and its view |

Name a module after its responsibility. `common`, `helper(s)` and `util(s)` fail the import check.

## Dependency injection

`application/composition/compose_poster_ratings.ts` builds the whole application from ports. `bootstrap.ts` only picks the concrete adapters, calls it and starts the presentation; tests call the same function with fakes. Each collaborator receives the narrowest role it needs, for example `EpochTickets` instead of the whole epoch, so only the reset use case can start a new epoch. There is no container and no service locator.
