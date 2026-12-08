# 0027. Check repository rules with small tested scripts and standard tools

Status: Accepted, amended by [0029](0029-checks-that-cannot-be-skipped.md) and [0035](0035-pure-check-rules-by-allowlist.md)
Date: 2026-12-07

## Context

Several repository rules were enforced only by memory and were broken during the work: a broken documentation anchor, edits to accepted ADRs, dead exports found by hand. Text must be English, the build depends on the pinned Bun, and the lockfile must match the manifest. The import check was a shell script outside every other check.

## Decision

- Pre-commit hooks check the running Bun version, the lockfile, English text, spelling with typos, documentation links and anchors, that accepted ADRs change only their status line, and unused files, exports and dependencies with knip.
- The four repository-specific checks live in `scripts/checks/`, each as a pure rule and a thin command, with unit and integration tests. They are type-checked, follow the naming rule and cannot import the plugin, nor the plugin them.
- The import check calls dependency-cruiser from `package.json`, so knip sees the dependency, and covers `src` and `scripts`.
- typos is pinned in `mise.toml` and knip in `package.json`. Biome is not adopted yet.

## Alternatives

Third-party link checkers do not know GitHub anchors in this repository's style; an English-only rule and the ADR rule have no standard tool. Shell scripts for these rules would be untyped and harder to test.

## Consequences

Each rule is a few lines with its own tests. A new exception, such as a Lampa spelling, is a documented line in a config file.
