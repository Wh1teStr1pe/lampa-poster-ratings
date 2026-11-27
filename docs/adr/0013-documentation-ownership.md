# 0013. Keep architecture and contributor instructions in the repository

Status: Accepted
Date: 2026-11-27

## Context

Contributors and coding agents need the same rules as the code changes.

## Decision

Use ARCHITECTURE.md as the entry map, guides for current behavior and ADRs for decisions. AGENTS.md links to the map; CLAUDE.md imports AGENTS.md.

## Alternatives

Duplicating contributor rules across agent-specific files would allow them to drift.

## Consequences

Update affected guides with code. Preserve accepted decisions and supersede them with a new numbered ADR when policy changes. See the [implementation guide](../architecture/guides/tooling.md).
