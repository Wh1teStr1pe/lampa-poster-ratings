# Development rules

- Write all repository text in English, including this file, documentation, code comments, UI strings, and commit messages.
- Follow all five SOLID principles. Check import boundaries with prek and review behavioral contracts and responsibilities when changing a layer.
- Write plugin source in strict TypeScript. Treat unknown Lampa and CUB payloads as `unknown` and validate them at the adapter boundary.
- Use `tsc --noEmit` for type checking, Bun for tests and browser builds, and a single IIFE file named `poster-ratings.js` for distribution.
- Use Lampa's DOM and settings API for presentation and IndexedDB for persistent ratings.
- Read the [layer guide](docs/architecture/guides/layers.md) before placing new code. Wire dependencies explicitly in `src/bootstrap.ts`.
- Run the [architecture check](docs/architecture/guides/checks.md) when changing imports or boundaries. Use Conventional Commits.
