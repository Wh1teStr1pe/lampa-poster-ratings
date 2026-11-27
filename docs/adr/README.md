# Architecture decisions

Read the [map](../../ARCHITECTURE.md) for the current implementation. Each accepted decision records a choice and its consequences. For a new decision use the next number, status, date, context, decision, alternatives and consequences. Use status `proposed` during review; record `accepted` on adoption and link a superseding ADR when the decision changes.

| Decision | Reference decisions | Status |
|---|---|---|
| [0001 · Presentation calls a use-case contract](0001-presentation-use-case-boundary.md) | D3, D25, D27 | Accepted |
| [0002 · One package with checked layer boundaries](0002-package-and-layers.md) | D2, D19 | Accepted |
| [0003 · Model ratings and media identity as values](0003-domain-values.md) | D4, D5–D5c | Accepted |
| [0004 · Route explicit cache reset through application](0004-cache-reset.md) | D6, D6a–D6c, D22 | Accepted |
| [0005 · Own source and repository contracts in application](0005-ports-and-adapters.md) | D6, D7, D10 | Accepted |
| [0006 · Assemble host dependencies in bootstrap](0006-lampa-and-bootstrap.md) | D8, D9, D16 | Accepted |
| [0007 · Keep data contracts with their owner](0007-schemas-and-dtos.md) | D11–D15 | Accepted |
| [0008 · Render inside the existing host layout](0008-host-rendering.md) | D18 | Accepted |
| [0009 · Share work by media key](0009-request-lifecycle.md) | D20, D21 | Accepted |
| [0010 · Test policy, adapter contracts and the shipped bundle](0010-test-boundaries.md) | D17 | Accepted |
| [0011 · Check imports at commit time](0011-executable-checks.md) | D23, D26 | Accepted |
| [0012 · Preserve installed data across module changes](0012-compatible-migration.md) | D24 | Accepted |
| [0013 · Keep architecture and contributor instructions in the repository](0013-documentation-ownership.md) | D1, D28 | Accepted |
