# 0007. Keep data contracts with their owner

Status: Accepted, amended by [0016](0016-typed-errors-and-diagnostics.md): recovered failures are reported through the `Diagnostics` port
Date: 2026-11-27

## Context

The external payload, use-case result and stored record can change independently even when they contain the same two scores.

## Decision

Place one-use-case DTOs beside that contract and port DTOs beside the port. Extract application/dto only for a contract shared by two distinct use cases. Store versioned records, conversions and upgrades in infrastructure/repositories/indexeddb/schema. The CUB adapter validates its own wire response.

## Alternatives

One global DTO directory or serializing the application object directly would couple the UI or persisted format to internal changes.

## Consequences

The writer explicitly selects v1 fields; an independently seeded record checks compatibility. Each layer owns its errors and constants. Core logic emits no logs. Presentation reports an explicit reset failure through the host notifier when available and otherwise uses console.warn. See the [implementation guide](../architecture/guides/domain.md).
