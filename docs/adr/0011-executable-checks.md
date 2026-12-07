# 0011. Check imports at commit time

Status: Accepted, amended by [0019](0019-architecture-checks.md), [0026](0026-pinned-bun-and-staged-hooks.md) and [0027](0027-repository-checks.md), then by [0028](0028-architecture-rules-in-hooks.md) and [0029](0029-checks-that-cannot-be-skipped.md)
Date: 2026-11-27

## Context

Folder names alone cannot detect a type-only dependency or a re-export that bypasses a boundary.

## Decision

Use dependency-cruiser with TypeScript precompilation dependencies, invoked by prek. Use separate TypeScript configurations for core, browser and tests.

## Alternatives

A naming convention alone misses resolved imports; a duplicated manifest risks disagreement with the executable rule set.

## Consequences

Graph fixtures verify representative allowed and forbidden edges. Review still covers the meaning and responsibility of each type. See the [implementation guide](../architecture/guides/tooling.md).
