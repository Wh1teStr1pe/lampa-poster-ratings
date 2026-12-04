# 0016. Type failures at ports and report them once

Status: Accepted
Date: 2026-12-04

## Context

Adapters rejected with plain errors, and recovered failures disappeared silently.

## Decision

Ports define `RatingsSourceError` (`not_configured`, `timeout`, `transport`, `mismatch`, `malformed`) and `RatingsStorageError` (`unavailable`, `timeout`, `aborted`), each with `code()`. A repository read reports a storage failure as `unavailable` instead of rejecting, and the title store reports it once per title as `ratings_storage.read_unavailable`. The code that recovers from a failure reports it once through the `Diagnostics` port. Presentation receives values, not exceptions; only an explicit cache reset rejects, so settings can tell the user. A failure after a lookup returned is a defect, reported as `ratings_lookup.failed`; it still opens a retry window so it cannot repeat on every view.

## Alternatives

Logging inside adapters reports the same failure several times and puts I/O into the core.

## Consequences

All lookup failures still share the five-minute retry window; the kind is available if that policy changes.
