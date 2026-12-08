# 0025. Enforce boundaries by types and executable rules

Status: Accepted, amended by [0033](0033-corrected-adr-records.md)
Date: 2026-12-04

## Context

The final review found rules that only code review protected: any reader of a title could change it, media keys could be built from any literal, an adapter could import ports of another kind, ports could be implemented anywhere, presentation repeated source names and Lampa markup in several modules, and the composition handed internal roles to its callers.

## Decision

- `MediaKey` and `MediaKeyId` are branded; only `parseMediaKey` and `mediaKeyId` create them. Session parts take `MediaKeyId`.
- `TitleLookup.peek` returns a read-only `RatedTitleView`; only `TitleRecords.current` and `load` hand out titles that can change.
- `Freshness` and `RetryWindow` come from checked factories; shared values are frozen.
- Each adapter and port kind may import only ports of its own kind and the shared `ports/errors`.
- A test rejects port implementations outside infrastructure, ports, the composition and tests, and module fan-out above a baseline.
- Presentation has one registry of displayed sources (`presentation/lampa/sources/`) and one module of Lampa markup (`presentation/lampa/markup/`).
- `composePosterRatings` returns only the service; `composePosterRatingsParts` exists for tests.

## Exceptions

- **Lampa reads the CUB settings.** `presentation/lampa/host/lampa_cub_connection.ts` reads the CUB domain, key and language and creates Lampa's request, because the CUB adapter must not see Lampa. Remove when the plugin gets its own settings for CUB.
- **The composition exposes its parts to tests.** `composePosterRatingsParts` lets tests observe the graph that bootstrap builds. Remove when tests can observe through the public contract alone.
- **Composition roots are exempt from the fan-out metric**, since they wire every collaborator by design.

## Alternatives

Classes with private constructors for every value would give the same guarantees with more code. Leaving the rules to review kept passing mutations that broke them.

## Consequences

A violation now fails to compile or fails a test. A ratings provider that succeeds for some sources and fails for others still cannot say so through `RatingsSource`; the port gains a per-source result when a second provider appears.
