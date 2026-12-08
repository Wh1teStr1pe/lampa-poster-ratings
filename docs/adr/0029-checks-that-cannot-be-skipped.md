# 0029. Make the repository checks hold for deletions, renames and their own changes

Status: Accepted, amended by [0031](0031-pushed-commits-and-hook-configuration.md) and [0036](0036-adr-links-tied-to-their-records.md)
Date: 2026-12-07

## Context

A review reproduced ways past the hooks of ADRs 0026–0028. Hooks filtered by changed file names never ran when a file was only deleted or renamed. The ADR check saw modifications only, so an accepted ADR could be renamed with a new body, removed, or rewritten in two commits through a status change. Links were checked against the case-insensitive file system. Commit messages were not checked for English, and git keeps comment lines of a `-m` message that the hook treated as stripped. A failing git call let the ADR check pass. Breaking `report.ts` silently disabled every check, because the tests of the commands did not run before a commit. The rules of the checks could read files and print, and views could call presenters.

## Decision

- Every hook that reads the whole tree or the staged state runs on every commit. The fast tests include the repository check tests.
- The git module returns staged changes with their status and renames; the commands decide which matter. It throws when git fails.
- An accepted or superseded ADR cannot be renamed, removed or rewritten. Its status line may only keep its text and add a note, or become `Superseded by [NNNN](...)`, and it must link a new ADR that exists.
- Links resolve against the index with the exact case, and the link rule understands titles, angle brackets, reference definitions, HTML links and GitHub's anchors for repeated and non-ASCII headings.
- One TypeScript command checks the commit message: it starts with its subject, follows Conventional Commits or is a subject git writes, states its red test for a `feat` or `fix`, and is English. It replaces the shell scripts.
- The Bun pins in `package.json`, its engines and `mise.toml` must agree. The English check rejects files that are not UTF-8 and Cyrillic file names. The lockfile check is a dry run.
- dependency-cruiser keeps file, process and OS modules out of the rules of the checks, and an architecture test keeps output in `report.ts` and process state in the commands. Views import only presenter types. The title store exception names the module exactly.
- The bundle test builds with the `package.json` build script.

## Alternatives

A markdown parser and a slug library would cover every link form, but the documentation uses none of the missing ones. Comparing an amended commit with its parent would allow amending a new ADR, but needs the hook to know it runs under `--amend`, which git does not tell it.

## Consequences

A commit runs about a second longer. Amending a commit that added an ADR fails the ADR check; a new commit is needed instead. Each rule has a test that failed before the change.
