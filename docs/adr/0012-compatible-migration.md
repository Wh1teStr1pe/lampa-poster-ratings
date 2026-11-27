# 0012. Preserve installed data across module changes

Status: Accepted
Date: 2026-11-27

## Context

Users may already have IndexedDB records from an earlier bundle.

## Decision

Keep the v1 key and record layout stable through source moves. Before changing formats, introduce an upgrade and tests seeded independently of the new writer.

## Alternatives

Clearing the cache on every version change forces fresh network lookups and hides incompatibilities.

## Consequences

A source-only relocation can ship without an IndexedDB version bump. See the [implementation guide](../architecture/guides/testing.md).
