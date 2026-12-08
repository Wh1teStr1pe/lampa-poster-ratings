# 0036. Tie ADR status links and boundary ADRs to what they record

Status: Accepted, amended by [0039](0039-adr-links-named-in-the-record.md)
Date: 2026-12-08

## Context

ADR 0029 lets the status of an accepted ADR gain a note that links the ADR amending it. A review added `; the delay is now 5 s and presentation may import the domain, see [0005](0005-ports-and-adapters.md)` to the status of ADR 0001, and the check accepted it: the note may hold any text, and the linked ADR only had to exist. ADR 0028 accepts a change to the import rules when the commit adds or edits any ADR, even a typo fix in an unrelated one.

## Decision

- The status of an accepted ADR may only gain links to ADRs, joined by `, amended by`, `, then by`, `,` or `and`, or become `Superseded by [NNNN](NNNN-name.md)`. No other text is added.
- Each new link names an ADR that exists, and the same commit records the reason: it adds or edits the linked ADR, or another ADR that names the amended one by its number. ADR 0033, which corrected the status lines of ADRs 0011 and 0026–0028, is such a record.
- A commit that changes `.dependency-cruiser.cjs` adds or edits an ADR that names the import rules or dependency-cruiser.

## Alternatives

Requiring the linked ADR itself to change in the commit is stricter, but rejects a correction recorded in a separate ADR, as ADR 0033 did, and would block a push of history that is already committed. Parsing what an ADR decides is beyond a text check.

## Consequences

A status line can no longer carry a decision. A boundary ADR still need not describe the exact rule it changes; review keeps that.
