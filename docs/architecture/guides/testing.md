# Testing

Why: ADRs [0010](../../adr/0010-test-boundaries.md), [0023](../../adr/0023-failure-reporting-and-check-scope.md).

Use TDD. Reproduce a defect at the narrowest entry point that still exercises the failing contract, watch the test fail for the intended reason, then fix it. Rebuild the bundle and run every suite before committing.

| Level | Covers | Where |
|---|---|---|
| Domain unit | Value invariants, the merge and lifetime rules, catalog identity, every `RatedTitle` transition | `src/tests/unit/domain/` |
| Application unit | Each session part in isolation (memory, unreadable marks, write order, epoch, queue) and use cases with fake roles | `src/tests/unit/application/` |
| Application integration | The graph built by `composePosterRatings` with fake ports, a manual scheduler and a controlled clock: freshness, retries, reset during work, request sharing, view tracking, the visibility delay | `src/tests/integration/application/` |
| Presentation unit | Lampa card mapping | `src/tests/unit/presentation/` |
| Contract | The same repository scenarios, including failures, against IndexedDB and the test fake | `src/tests/integration/title_repository_contract.test.ts` |
| Integration | Use cases with the real CUB adapter, the CUB decoder, the IndexedDB adapter against an independently created v1 database, presenters with views on a DOM | `src/tests/integration/` |
| Browser | The shipped bundle in Chromium on offline Lampa and Cardify fixtures | `host_lifecycle.test.ts`, `detail_layout.test.ts` |
| Tooling | Each commit message rule against accepted and rejected messages | `commit_message_check.test.ts` |
| Architecture | Import rules against real dependency-cruiser, port width, module length, entity methods that change their own instance, a core free of time, logging and browser globals, and a bundle that matches the sources | `import_boundaries.test.ts`, `architecture_metrics.test.ts`, `bundle_freshness.test.ts` |

Shared fakes live in `src/tests/support/`. [`core.ts`](../../../src/tests/support/core.ts) calls the same `composePosterRatings` as bootstrap, so a test exercises the real collaboration with controlled ports.

For full host acceptance, install the exact bundle on Lampa, visit at least two catalog sections, scroll away and back, then open the same title in details. Try both themes, both single-source preferences and a card without scores. Navigate away during the 300 ms delay and inspect request counts for repeated keys. Record the Lampa version, theme, WebView and cache state before reporting performance; browser fixtures do not establish on-device frame times.
