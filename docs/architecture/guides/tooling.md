# Toolchain and contribution workflow

Use the locked dependencies in [package.json](../../../package.json) and [bun.lock](../../../bun.lock). Install Bun, a Node.js runtime compatible with dependency-cruiser and prek. From the repository root:

```sh
bun install --frozen-lockfile
bunx playwright-core install chromium
prek install
bun run typecheck
prek run architecture --all-files
bun run build
bun run test
```

TypeScript checks the core with ECMAScript libraries, the browser entry with DOM types, and tests with their own configuration. The browser build produces the root IIFE. Rebuild it before running the Chromium fixture tests, which load that exact artifact.

[checks.md](checks.md) explains each import rule and which SOLID properties require review. The hook invokes the [graph check](../../../scripts/check-imports.sh); build, typecheck and runtime tests are separate commands. Keep contributors' instructions in [AGENTS.md](../../../AGENTS.md).
