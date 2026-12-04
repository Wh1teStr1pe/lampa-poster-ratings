# 0017. Keep each limit with its owner

Status: Accepted
Date: 2026-12-04

## Decision

Rating durations live in the domain `RatingsPolicy`. The score range lives in `Score`. Memory capacity belongs to the title store, concurrency to the refresh queue, the visibility delay to the tracking use case, request deadlines to the CUB adapter, and storage capacity and budgets to the IndexedDB adapter.

## Alternatives

A shared constants module separates a limit from the code that depends on it.

## Consequences

Cache capacities are operational limits, not domain rules, so they stay outside the domain.
