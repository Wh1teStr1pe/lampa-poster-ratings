# Development rules

Read [ARCHITECTURE.md](ARCHITECTURE.md) before changing the plugin. Locate the affected module in the [module map](docs/architecture/migration/module-map.md), then follow the relevant [topic guide](docs/architecture/README.md).

- Write all repository text in English, including this file, documentation, code comments, UI strings, and commit messages.
- Follow all five SOLID principles. Check import boundaries with prek and review behavioral contracts and responsibilities when changing a layer.
- Write plugin source in strict TypeScript. Treat unknown Lampa and CUB payloads as `unknown` and validate them at the adapter boundary.
- Use `bun run typecheck` to check core, browser and test types, Bun for tests and browser builds, and a single IIFE file named `poster-ratings.js` for distribution.
- Use Lampa's DOM and settings API for presentation and IndexedDB for persistent ratings.
- Record changes to architectural boundaries in an ADR and update the relevant guide, import rules and tests.
- Presentation may depend on its own layer and registered use-case contracts. Send scalar input DTOs and render response DTOs. Domain operations belong behind use cases.
- Read the [layer guide](docs/architecture/guides/layers.md) before placing new code. Wire dependencies explicitly in `src/bootstrap.ts`.
- Follow the [type ownership rules](docs/architecture/guides/layers.md#ownership) for use-case DTOs, port contracts, external payloads and versioned storage schemas.
- Run the [architecture check](docs/architecture/guides/checks.md) when changing imports or boundaries. Use Conventional Commits.
- Include an [architecture audit](docs/architecture/guides/checks.md#architecture-audit) in every code review, including follow-up reviews after fixes. Report its findings alongside the behavioral test results.

## Test-driven development

- Use TDD for every feature and bug fix. First run a behavioral test and observe it fail for the intended reason. Implement the smallest change that passes, then refactor with the tests green.
- Place isolated tests of rules and use cases in `src/tests/unit/`. Place tests that exercise collaborating production components or real adapter contracts in `src/tests/integration/`.
- For a regression, reproduce the failure through the affected entry point. Run both suites before committing.
