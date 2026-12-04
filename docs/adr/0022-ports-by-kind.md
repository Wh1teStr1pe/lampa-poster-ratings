# 0022. Group ports and adapters by kind and keep the core pure

Status: Accepted
Date: 2026-12-04

## Decision

Ports live in `application/ports/{external,repositories,system}/` and adapters in the matching `infrastructure/<kind>/`, as in the canon. Every port failure extends `PortError` with a `kind`, a `reason` and a `code()`. A test rejects time, timers, randomness, logging and browser globals in domain and application code. Each adapter separates its responsibilities: CUB query shape, transport and decoding; IndexedDB connection, eviction and schema.

## Consequences

Adding a technology means adding a port of the right kind and an adapter beside its peers; the core cannot reach the browser even through a global.
