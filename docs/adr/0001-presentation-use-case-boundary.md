# 0001. Route presentation through a use-case contract

Status: Accepted, contract location superseded by [0015](0015-application-structure.md); the visibility delay moved to the application by [0018](0018-clock-scheduler-lifecycle.md)
Date: 2026-11-27

## Context

Lampa provides mutable DOM nodes and loosely typed card data. The two themes need the same score selection and fallback behavior. Previously the presenter imported domain types, constructed media keys and invoked a domain function to select ratings. The reference architecture allows reference-based reads through its edit service for frame-sensitive rendering. The plugin can return two scalar scores instead.

## Decision

Define the presentation-facing contract in `application/use_cases/display_poster_ratings.ts`. Presentation imports this contract and its request and response shapes. Bootstrap injects its implementation. The display use case normalizes inputs, selects enabled scores, applies source precedence and exposes available cache and refresh operations. Presentation owns visibility, delay, stale view detection and rendering.

An entity owns its state transitions and enforces its invariants. For an entity-oriented operation, the use case obtains the entity through an application port and invokes its behavior. A domain service coordinates a domain operation involving multiple entities. This read-only rating workflow operates on values; a preference or cache decision belongs in application.

## Consequences

A change to CUB, the persistence format, or a domain representation can be accommodated behind the same UI contract. Direct domain imports, including type-only imports and re-exports, fail the architecture check. Register a new presentation-facing use case explicitly when another UI workflow needs it. Supersede this decision with a new ADR if the boundary changes.
