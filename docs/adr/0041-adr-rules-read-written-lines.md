# 0041. Read only the lines a commit writes when an ADR explains a link or a boundary

Status: Accepted
Date: 2026-12-08

## Context

ADR 0039 lets an ADR explain a status link when it names both ADRs outside its status line, and lets an ADR record a boundary change when its new or changed lines name the import rules. A review found that the first rule read the whole text, so editing any line of a proposed ADR that already mentioned both numbers explained a link. The second rule read the new status line too, so a link to an ADR whose file name contains `dependency-cruiser` recorded any change to the import rules.

## Decision

- An ADR explains a status link from ADR X to ADR Y only when lines the commit adds or changes in it, other than its status line, name both X and Y.
- An ADR records a boundary change only when lines the commit adds or changes in it, other than its status line, name the import rules or dependency-cruiser.
- Both rules read these lines through one function of the change set, so they cannot drift apart.

## Alternatives

Reading the whole text would let an old mention stand for a new decision. Reading the status line would let a file name stand for a reason.

## Consequences

Every commit not yet pushed still passes. A reviewer still judges whether the new lines give a real reason.
