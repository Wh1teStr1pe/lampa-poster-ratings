# 0019. Check the full layer matrix and module size

Status: Accepted, amended by [0023](0023-failure-reporting-and-check-scope.md), [0025](0025-boundaries-by-types-and-rules.md), [0027](0027-repository-checks.md) and [0028](0028-architecture-rules-in-hooks.md)
Date: 2026-12-04

## Decision

dependency-cruiser checks every edge in the layer guide, including domain sublayers and presentation sublayers, and rejects modules named `common`, `helper(s)` or `util(s)`. A test keeps port interfaces to at most seven members and production modules to at most 150 lines. Every port implementation passes a shared contract test.

## Consequences

Splitting is the only way past a threshold; thresholds are not raised.
