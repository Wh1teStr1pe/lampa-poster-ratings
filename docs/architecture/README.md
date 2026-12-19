# Architecture documentation

Start at the [architecture map](../../ARCHITECTURE.md). Use the guides to implement a change and the [decision log](../adr/README.md) to find its rationale.

| Question | Guide |
|---|---|
| Which way can an import point? Who owns a type? | [Layers and placement](guides/layers.md), [executable dependency rules](../../.dependency-cruiser.cjs) |
| What identifies a film, and where are schemas and DTOs defined? | [Domain and boundary data](guides/domain.md) |
| Where can the plugin change the host UI? | [Rendering](guides/rendering.md) |
| Who owns timers, subscriptions and cache reset? | [Concurrency](guides/threading.md) |
| Which resolutions and scales are covered? | [Display compatibility](guides/display-compatibility.md) |
| Which test demonstrates this behavior? | [Testing](guides/testing.md) |
| Which checks run locally and at commit time? | [Tooling](guides/tooling.md), [import checks and SOLID review](guides/checks.md) |
| How does the plugin apply the reference architecture? | [Canon map](canon-map.md) |
| Where does an existing module belong? | [Module map](migration/module-map.md) |
| How do we change boundaries and preserve installed data? | [Migration](migration/plan.md) |
