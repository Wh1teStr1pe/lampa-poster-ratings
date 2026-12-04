# 0003. Model ratings and media identity as values

Status: Superseded by [0014](0014-rated-title-entity.md)
Date: 2026-11-27

## Context

The catalog owns the film. Our observations may change while its TMDB identity stays stable.

## Decision

Keep score normalization and media keys in domain/value_objects. Model IMDb and Kinopoisk independently. Introduce an entity only for identity with owned state transitions.

## Alternatives

A Film aggregate would duplicate catalog ownership; a domain service for score selection would pull display preferences into the domain.

## Consequences

Use cases can validate and combine values without loading or editing a film aggregate. See the [implementation guide](../architecture/guides/domain.md).
