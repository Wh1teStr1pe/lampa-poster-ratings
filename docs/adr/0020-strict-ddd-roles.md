# 0020. Apply the DDD roles strictly

Status: Accepted, amended by [0037](0037-domain-services-read-entities.md)
Date: 2026-12-04

## Context

ADR 0014 introduced `RatedTitle` but made its transitions return new titles, against the canon rule that an entity method changes its own state. Three "domain services" held rules about one entity or one value. Use cases returned entities and domain values.

## Decision

- Entity methods change their own instance. Each transition replaces the whole state at once, so snapshots stay stable.
- Domain services hold only rules that span several entities. Card rules belong to the `CardObservation` value object, durations and completeness to `RatingsPolicy`, and catalog identity to the `MediaKey` factory; lookup merging is a method of `RatedTitle`.
- Use cases live in `use_cases/<context>/` and return response models (`TitleRatings`), never entities or domain values. A use case serving a view sends results through an output boundary.
- A lookup is complete relative to the sources its provider supplies.

## Alternatives

Immutable entities are safe to share but blur the entity and value-object roles. Keeping single-entity services separates rules from the data they protect.

## Consequences

A test rejects entity instance methods that create or return their own type. Since use cases no longer pass entities between each other, a visible view holds its title in memory instead. Supersedes the transition style of ADR 0014.
