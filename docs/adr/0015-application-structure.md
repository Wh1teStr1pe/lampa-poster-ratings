# 0015. Structure the application around scenarios and a public contract

Status: Accepted
Date: 2026-12-04

## Context

One use case exposed five methods in a required order and leaked the storage record. Presentation ran the refresh lifecycle, and four generation counters guarded one reset.

## Decision

Presentation sees only `application/contracts/`, which has no imports. A facade implements it with mappers and one use case per scenario: show, observe, refresh, clear and track. `PosterQuery` in `application/dto/` is shared by several use cases. `application/session/` holds the title store, the refresh queue and one cache epoch.

## Alternatives

A single service object is smaller but hides the order of its calls. Letting presentation read domain types, as the canon permits, couples Lampa code to domain changes.

## Consequences

Presentation draws and decides visibility; the application decides what to load, when to refresh and what to discard after a reset.
