# 0010. Test policy, adapter contracts and the shipped bundle

Status: Accepted
Date: 2026-11-27

## Context

A mock DOM can check a badge but cannot establish browser layout or compatibility with old persistent records.

## Decision

Use TDD with unit and integration suites. Use controlled ports and time for policy, independent storage fixtures for compatibility and Chromium for bundled behavior.

## Alternatives

One full-host suite would make failure diagnosis and timing control difficult. Browser fixtures alone cannot measure TV performance.

## Consequences

Device acceptance remains a separate step when claiming compatibility or frame-time improvements. See the [implementation guide](../architecture/guides/testing.md).
