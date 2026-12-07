# Toolchain and contribution workflow

Why: ADRs [0011](../../adr/0011-executable-checks.md), [0019](../../adr/0019-architecture-checks.md), [0026](../../adr/0026-pinned-bun-and-staged-hooks.md).

Bun is pinned to 1.3.10 in [mise.toml](../../../mise.toml) and in `packageManager` and `engines` of [package.json](../../../package.json): the committed bundle is compared byte for byte with a fresh build, so every machine must build with the same Bun. Dependencies are locked in [bun.lock](../../../bun.lock). Install mise or Bun 1.3.10, a Node.js runtime compatible with dependency-cruiser, and prek. From the repository root:

```sh
mise trust
mise install
bun install --frozen-lockfile
bunx playwright-core install chromium
prek install
```

`prek install` installs three Git hooks:

| Stage | Checks | Time |
|---|---|---|
| pre-commit | Trailing whitespace, final newline, merge conflict markers, JSON and YAML syntax, large files, private keys; import boundaries; types of core, browser and tests; unit tests and the architecture, boundary and bundle freshness tests | about 6 s |
| commit-msg | The subject follows Conventional Commits; a `feat` or `fix` body states `Red before: …` or `No test: …` | instant |
| pre-push | Every test, including Chromium on the built bundle | about 11 s |

A hook never changes generated files: when the bundle is stale, the commit fails and asks for `bun run build`. The file hygiene hooks fix whitespace in place and fail the commit so the fix can be reviewed and staged. Run a stage by hand with `prek run --all-files` or `prek run --hook-stage pre-push --all-files`.

TypeScript checks the core with ECMAScript libraries, the browser entry with DOM types, and tests with their own configuration. The browser build produces the root IIFE that the Chromium tests load.

[checks.md](checks.md) explains each import rule and SOLID check. The commit message rules live in [scripts/commit-message/](../../../scripts/commit-message/), one script per rule. Keep contributors' instructions in [AGENTS.md](../../../AGENTS.md).
