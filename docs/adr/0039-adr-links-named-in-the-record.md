# 0039. Explain a status link by an ADR that names both ends, and a boundary by new text

Status: Accepted, amended by [0041](0041-adr-rules-read-written-lines.md)
Date: 2026-12-08

## Context

ADR 0036 accepts a new status link when the commit adds or edits the linked ADR, or another ADR that names the amended one. A review found three ways through. An ADR could link itself, because editing its own status counted as editing the linked ADR. Two ADRs could link each other with no reason anywhere, because each edit, its own status line included, counted for the other. A new ADR that mentioned the amended one in passing explained a link to any third ADR. The boundary rule of the same ADR read the whole text of an edited ADR, so a status edit to an ADR that already named the import rules recorded any change to them.

## Decision

- A new status link of ADR X to ADR Y is explained only by an ADR that the commit adds or edits, that is not X, and that names both X and Y outside its status line. Y itself qualifies when it names X; its own number counts as naming Y.
- A change to `.dependency-cruiser.cjs` comes with an ADR the commit adds or edits whose new or changed lines name the import rules or dependency-cruiser.

## Alternatives

Requiring the linked ADR itself to change would reject a correction recorded in a separate ADR, as ADR 0038 records the amendments of ADRs 0032 and 0033. Reading the diff of the status links alone would not show why they were added.

## Consequences

Every commit not yet pushed still passes. A reviewer still judges whether the naming ADR gives a real reason; the check only ties it to both ends of the link.
