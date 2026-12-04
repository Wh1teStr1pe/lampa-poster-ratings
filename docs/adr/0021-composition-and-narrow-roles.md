# 0021. Compose once and give each collaborator a narrow role

Status: Accepted
Date: 2026-12-04

## Context

Bootstrap and the test support each built the object graph, and every collaborator received whole objects, so any use case could start a new epoch or clear the queue.

## Decision

`application/composition/compose_poster_ratings.ts` builds the graph from ports; bootstrap picks the adapters and tests pass fakes to the same function. Session objects expose roles: `EpochTickets` and `EpochReset`, `RefreshSubscriptions` and `RefreshReset`, `TitleLookup`, `TitleRecords`, `TitleHolds` and `TitleReset`. Only the reset use case receives the reset roles. The title store is split into memory, unreadable marks and persistence order. Lampa globals, readiness and CUB settings live in the host.

## Consequences

A wiring change happens in one place. Only the title store and the composition may import repository ports.
