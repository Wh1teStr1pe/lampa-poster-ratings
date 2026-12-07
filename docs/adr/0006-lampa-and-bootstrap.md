# 0006. Assemble host dependencies in bootstrap

Status: Accepted, amended by [0015](0015-application-structure.md): bootstrap injects the `PosterRatingsService` facade; [0021](0021-composition-and-narrow-roles.md) moves the graph into `composePosterRatings`
Date: 2026-11-27

## Context

The same use cases serve posters and two detail layouts. Lampa may already be ready when the script loads.

## Decision

Bootstrap waits for host readiness when needed, constructs the adapters and injects the display use case into presentation. The host provides events, the settings API and the surrounding layout. The plugin presentation adapter registers settings, supplies their English labels and renders rating elements.

## Alternatives

Building a lookup per view would separate caches and request queues. A global service locator would hide dependencies.

## Consequences

The current UI uses English strings. Host selectors, events and notifications remain in the presentation adapter. See the [implementation guide](../architecture/guides/rendering.md).
