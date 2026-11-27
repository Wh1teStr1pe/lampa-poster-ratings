# 0002. One package with checked layer boundaries

Status: Accepted
Date: 2026-11-27

## Context

Lampa installs a single JavaScript URL. Development still needs distinct owners for the browser, policy and storage.

## Decision

Build one strict TypeScript package from src/bootstrap.ts to a browser IIFE. Use source directories and the import graph to separate layers.

## Alternatives

Multiple published packages would add version coordination to a single installed artifact.

## Consequences

A new adapter needs a registered path and an import regression test. See the [implementation guide](../architecture/guides/layers.md).
