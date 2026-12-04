# 0009. Share work by media key

Status: Accepted, amended by [0018](0018-clock-scheduler-lifecycle.md)
Date: 2026-11-27

## Context

Scrolling rapidly creates and discards views, and two visible views can represent one movie.

## Decision

Associate listeners with a keyed request job. Delay enrichment for a newly visible view, limit concurrent jobs and guard async draws against a recycled binding.

## Alternatives

Fetching per DOM node duplicates requests; unbounded concurrency adds pressure while scrolling.

## Consequences

An obsolete view can unsubscribe independently. An issued request may finish; reset invalidates older writes. See the [implementation guide](../architecture/guides/threading.md).
