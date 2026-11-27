# 0005. Own source and repository contracts in application

Status: Accepted
Date: 2026-11-27

## Context

The lookup must be testable with deterministic time and replaceable storage and transport.

## Decision

Define narrow source and repository ports in application/ports. Inject their implementations and the clock. Keep CUB decoding and IndexedDB transactions in separate adapters.

## Alternatives

Calling host globals or opening a database in the use case would couple policy tests to the browser.

## Consequences

A storage adapter owns its schema and cannot import another adapter. The graph and adapter tests exercise these boundaries. See the [implementation guide](../architecture/guides/layers.md).
