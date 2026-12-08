# 0031. Check each pushed commit and guard the hook configuration

Status: Accepted, amended by [0034](0034-pushed-commits-by-ancestry.md)
Date: 2026-12-07

## Context

A review of ADR 0029 got past the hooks again. A commit made with `--no-verify` reached the push, because the pre-push hook ran only the tests. Removing a hook from `.pre-commit-config.yaml` in the same commit as the change it would have rejected went unnoticed. The lockfile hook was still filtered by file names, so deleting `bun.lock` skipped it. A new ADR with `**Status:** Accepted` or `Status: accepted` was never treated as settled. A commented threshold hid a raised one from the regular expression that read them. Cyrillic in a directory name, a binary or a link passed, and the checks called "English" only looked for Cyrillic. The Bun pin was read from any table of `mise.toml`, and the running typos was never compared with its pin. ADR 0028 allowed disabling the threshold hook for an intended raise, which AGENTS.md forbids.

## Decision

- The checks of a change read it through the `ChangeSet` interface: the staged index against `HEAD`, or a commit against its parent. On push, the `pushed-commits` hook applies the commit message, ADR, threshold and boundary rules to each pushed commit. A commit whose tree does not contain that hook's command predates it and was checked by the hooks of its own time.
- The checks of the tree run on commit and again on push, over the pushed files. The checks of a change run on commit only, and on push through `pushed-commits`.
- A test reads `.pre-commit-config.yaml`: every check command runs in exactly one hook, a hook that takes no file names always runs, each hook runs at the stages above, and the configuration names a minimum prek version.
- The lockfile hook always runs and fails when `bun.lock` is missing.
- A new or changed ADR has exactly one status line in the documented form. Whether an ADR is settled ignores case and markup.
- Thresholds are read through the TypeScript parser: a top-level exported constant with a number literal. Anything else counts as removed.
- Every tracked path is checked for Cyrillic. The text and message checks are named for what they do: they find Cyrillic, Extended-D included, and files that are not UTF-8.
- Tool pins are read from the `[tools]` table of `mise.toml`. The running typos must be the pinned one, and the builtin `check-toml` hook checks the syntax.
- The boundary check counts only an ADR the commit adds or edits. It guards the dependency rules, not the architecture tests: a test that pins a rule changes with the rule, and the architecture audit of every review covers it.
- No hook is disabled or bypassed, also not for a threshold. A threshold only goes down; a module, function or port that needs more is split. This replaces the last sentence of ADR 0028.

## Alternatives

Running each pushed commit's own checks from its own tree would apply the rules exactly as they were, but needs a checkout per commit. `prek run --from-ref` checks the pushed files again, but the ADR, threshold and boundary rules compare two states and would see nothing staged. A CI service would repeat every check, but the repository has none.

## Consequences

A push reads each pushed commit from git, a fraction of a second per commit. The first push after this change checks only the commits made since. A commit that deletes the `pushed-commits` command fails the hook that runs it. Each rule has a test that failed before its change, and the configuration test fails on a removed hook or a hook that no longer always runs.
