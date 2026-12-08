# 0038. Show the amendments of ADRs 0032 and 0033 in the status lines

Status: Accepted
Date: 2026-12-08

## Context

ADR 0033 says that the index and the status lines show every amendment. They did not. ADR 0033 itself widened the port rule of ADR 0025 and the unit-test isolation rule of ADR 0028, and ADR 0032 widened the rule of ADR 0028 against top-level module state from the domain and application to every plugin module. The status lines of ADRs 0025 and 0028 and the index named neither change, and ADR 0032 does not say that it changes ADR 0028.

## Decision

- The status line of ADR 0025 names ADR 0033, and the status line of ADR 0028 names ADRs 0032 and 0033. The index shows the same.
- The status line of ADR 0033 names this ADR, which replaces the first sentence of its consequences: the index and the status lines show every amendment that this ADR and the ADRs before it record, not every amendment made until ADR 0033.
- ADR 0032 changes the decision of ADR 0028 on module state: no plugin module keeps top-level state, and ADR 0037 states the rule in full.

## Alternatives

Editing the consequences of ADR 0033 or the context of ADR 0032 would read better, but would break the rule that an accepted body is frozen. Leaving the status lines would keep a reader of ADRs 0025 and 0028 unaware that later ADRs changed them.

## Consequences

A reader of ADRs 0025, 0028 and 0033 finds the later decisions through their status lines. The check of ADR 0036 accepts these links because this ADR names each amended ADR.
