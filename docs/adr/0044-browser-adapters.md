# 0044. Resolve browser modules at adapter boundaries

Status: Accepted
Date: 2026-12-17

## Context

The session needs observable ownership without introducing third-party types in the core.

## Decision

The host loads a single script. The application owns the lifecycle, admission and observation contracts, and bootstrap selects the concrete implementations. Browser dependencies belong to infrastructure. The domain, use cases, presentation and stored schema stay independent of these packages. One title store remains responsible for writes.

Resolve package exports with import, browser and default conditions in dependency-cruiser. Keep the existing import rules for every layer. This is required even for the test dependency fast-check. Unresolved imports, cycles, architecture ceilings and all existing forbidden edges remain errors. The test runner executes seeded model checks with the integration suite. No test generator is shipped in the browser script.

Counters are per plugin instance. The optional local reader exposes frozen aggregates only. The reader sends nothing and has no access to the cache, credentials or host settings.

This decision amends [0043](0043-cub-transport-and-priority.md). A connection failure opens a temporary circuit for direct traffic. One later request tests the route. An HTTP 429 pauses the whole CUB source across both transports. A cancellable caller can wait for one retry. One token is required per physical attempt, including a handoff. A detail view may interrupt one background-only direct operation, which requeues after the transport settles.

Use Robot3 for the two state machines and a per-key mailbox with Preact Signals Core for view notifications. Query Core holds the live records, merges concurrent disk reads and shares lookup attempts. A separate client per role prevents collisions. Only TitleStore can publish records and write through the repository. The application selects the next key dynamically, p-queue owns concurrency and limiter owns token accounting. The temporary abort-controller fallback lives inside the IIFE. The host still selects its native transport when fetch cancellation is missing.

## Alternatives

Keeping implicit states made reentrant delivery and late cancellation hard to test. Using a second persistence mechanism would duplicate the write order, v1 schema and recovery rules. A fixed per-interval limiter would not express both burst size and continuous refill. Serializing every operation behind a single global actor would block unrelated titles.

## Consequences

The application owns the new system ports. Package resolution, dependency notices and a compatibility fallback are part of the build. The public service and installed data format remain compatible. Adaptive warming can leave distant titles unrequested until they become visible. A native operation can still occupy a slot for its remaining deadline.
