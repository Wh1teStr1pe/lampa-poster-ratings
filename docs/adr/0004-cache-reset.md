# 0004. Route explicit cache reset through application

Status: Accepted, amended by [0015](0015-application-structure.md): the settings callback calls `PosterRatingsService.clear`, implemented by `ClearRatingsCache` with the cache epoch
Date: 2026-11-27

## Context

Clearing IndexedDB alone would leave stale in-memory entries and in-flight results.

## Decision

The settings callback calls the display contract. The lookup invalidates earlier work, clears listeners and memory and serializes the persistent mutation. Report persistent reset failure to the user.

## Alternatives

A direct storage clear from the settings component could be overtaken by earlier writes.

## Consequences

Runtime preferences remain host-owned. Reset is a cache operation with an observable completion result. See the [implementation guide](../architecture/guides/threading.md).
