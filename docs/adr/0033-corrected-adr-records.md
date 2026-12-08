# 0033. Correct the records of earlier ADRs

Status: Accepted, amended by [0038](0038-amendments-shown-in-status.md)
Date: 2026-12-07

## Context

ADR 0030 says that ADRs 0001–0022 were written before the ADR README asked for context and alternatives. The history shows otherwise: the README asked for them from the first commit that added ADRs 0002–0013. Only ADR 0001 is older. ADRs 0001, 0017, 0018, 0019, 0021 and 0022 lack a section the README asks for. ADR 0029 changed decisions of ADRs 0026, 0027 and 0028: one command checks the commit message instead of two scripts, an accepted ADR can no longer be renamed or removed, and more checks run on every commit. Their status lines did not say so, and ADR 0011 did not name 0028 and 0029, which changed its import check. A refactor commit said its tests were unchanged although it adapted test support to new types.

## Decision

- ADRs 0001, 0017, 0018, 0019, 0021 and 0022 lack sections the template asks for; ADR 0001 alone is older than the template. This replaces the second sentence of ADR 0030's context; its decision stands: those bodies stay frozen and later ADRs carry the missing context.
- The status lines of ADRs 0026, 0027 and 0028 name ADR 0029, and the status line of ADR 0011 names 0028 and 0029. The ADR index shows the same.
- Two lists were shorter than the rules they describe. The unit-test isolation rule of ADR 0028 also forbids `tests/support/core.ts`, which builds the composed graph, and the port rule of ADR 0025 also lets bootstrap implement a port. The checks and layer guides list both.
- A refactor keeps its test files unchanged. When it adapts test support, such as builders and fakes, to a changed type, its commit message names the support it changed instead of calling every test unchanged.

## Alternatives

Rewriting ADR 0030 would make the record read correctly but break the rule that an accepted ADR body is frozen. Leaving the error would keep a false statement about the history in an accepted record.

## Consequences

The index and the status lines now show every amendment. A reader of ADR 0030 follows its status line to this correction.
