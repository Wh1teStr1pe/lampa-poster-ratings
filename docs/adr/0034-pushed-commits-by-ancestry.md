# 0034. Decide which pushed commits are checked by ancestry

Status: Accepted
Date: 2026-12-08

## Context

ADR 0031 exempts a pushed commit whose tree lacks the `pushed-commits` command, because such a commit predates the check. A review found two ways around it. One commit deletes the command and a later one restores it: the first commit's tree lacks the command, so it was never checked. A push of several refs was checked only for the range prek names, the first ref, so commits on the other refs went out unchecked. Git also writes subjects such as `Merge branch 'x'` and `Revert "..."` itself, and the message rule accepted them on any commit.

## Decision

- A pushed commit is checked when it descends from a commit that added the `pushed-commits` command, a rename included. Deleting the command later exempts nothing. This replaces the tree test of ADR 0031.
- A push checks the commits that the pushed ref and every local branch and tag add over the remotes and over the start of the range.
- A merge subject passes unchecked only on a commit with several parents, or while git concludes a merge. A revert subject passes only with the `This reverts commit` line git writes under it.

## Alternatives

Reading the refs a push sends from the hook's standard input would check exactly those refs, but prek does not pass it on. Checking only the named range keeps unrelated local branches out of the way, but lets a multi-ref push carry unchecked commits.

## Consequences

A local branch with a commit made with `--no-verify` blocks every push until it is fixed or deleted, even when that branch is not pushed. Each push asks git for the commits that added the command and for one ancestry test per pushed commit.
