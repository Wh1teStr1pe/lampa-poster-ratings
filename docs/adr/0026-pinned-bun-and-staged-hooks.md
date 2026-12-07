# 0026. Pin Bun and run the checks in staged Git hooks

Status: Accepted, amended by [0029](0029-checks-that-cannot-be-skipped.md)
Date: 2026-12-07

## Context

Only the import check ran at commit time. Types, tests, architecture checks and bundle freshness ran only when someone remembered, and the TDD rule for commit messages was broken twice in practice. Bun was not pinned: a plain shell in the repository could not run `bun` at all, and the bundle freshness test depends on the exact Bun version.

## Decision

- Pin Bun 1.3.10 in `mise.toml` and in `packageManager` and `engines` of `package.json`.
- pre-commit runs file hygiene, the import check, the type check, unit tests and the architecture, boundary and bundle freshness tests.
- commit-msg runs two rules, one script each: Conventional Commits, and `Red before:` or `No test:` for a `feat` or `fix`.
- pre-push runs every test, including Chromium.
- No hook regenerates the bundle; a stale bundle fails the commit.

## Alternatives

Running the full suite at every commit adds about five seconds for checks that rarely fail between commits. A single commit message script would mix two rules that change for different reasons. CI alone gives feedback only after a push.

## Consequences

Hooks protect only machines where `prek install` ran; CI on the public repository repeats the pre-push stage once the repository is published.
