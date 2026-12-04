# 0023. Report every recovered failure and widen the executable checks

Status: Accepted
Date: 2026-12-04

## Context

After ADRs 0016 and 0019 were accepted, reviews found failures that were still silent or handled unevenly, and rules that were checked only by review. The accepted texts of 0016 and 0019 were edited in place, which the ADR process forbids; they are restored and this ADR records the changes.

## Decision

- Presentation receives values, not exceptions, except that an explicit cache reset rejects so settings can tell the user.
- An unreadable stored record is reported once per title as `ratings_storage.read_unavailable`.
- A failure after a lookup returned is a defect, reported as `ratings_lookup.failed`. It still opens a retry window, so it cannot repeat on every view.
- A failing view and a failing lookup job are reported through `Diagnostics` where they are isolated.
- Use cases cannot import repository ports, so the title store stays the single writer of rated titles.
- Every implementation of a port, including test fakes, passes a shared contract test that covers failures.
- A test rebuilds the bundle and compares it with the committed one.

## Alternatives

Editing the accepted ADRs keeps one text per topic but erases what was decided when, which the canon rules out.

## Consequences

ADRs 0016 and 0019 keep their original wording and point here.
