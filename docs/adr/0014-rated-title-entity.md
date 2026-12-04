# 0014. Model a rated title as an entity

Status: Accepted, transition style superseded by [0020](0020-strict-ddd-roles.md)
Date: 2026-12-04

## Context

ADR 0003 kept only values in the domain and allowed an entity for identity with owned state transitions. The cache record grew to scores, freshness, a retry window, a partial-card mark and the last card scores, and its transitions were spread over one use case. Eleven fixes in a row repaired those transitions.

## Decision

`RatedTitle` is an entity identified by its media key. Its transitions are `observeCard`, `completeLookup` and `failLookup`; its questions are `lookupVerdict` and `satisfies`. Value objects and stateless domain services carry the rules it uses. Each title is its own aggregate. The repository loads and saves titles.

## Alternatives

Keeping a plain record leaves the rules unowned. A film aggregate would duplicate the catalog. One aggregate for all titles has no invariant to protect.

## Consequences

Transitions are tested without storage or a host. The storage schema maps title state to the v1 record without changing it.
