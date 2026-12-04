# 0016. Type failures at ports and report them once

Status: Accepted, amended by [0023](0023-failure-reporting-and-check-scope.md)
Date: 2026-12-04

## Context

Adapters rejected with plain errors, and recovered failures disappeared silently.

## Decision

Ports define `RatingsSourceError` (`not_configured`, `timeout`, `transport`, `mismatch`, `malformed`) and `RatingsStorageError` (`unavailable`, `timeout`, `aborted`), each with `code()`. A repository read reports a storage failure as `unavailable` instead of rejecting. The code that recovers from a failure reports it once through the `Diagnostics` port. Presentation receives values, not exceptions.

## Alternatives

Logging inside adapters reports the same failure several times and puts I/O into the core.

## Consequences

All lookup failures still share the five-minute retry window; the kind is available if that policy changes.
