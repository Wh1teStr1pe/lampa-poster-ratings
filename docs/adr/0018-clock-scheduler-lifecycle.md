# 0018. Run the view lifecycle in the application through Clock and Scheduler

Status: Accepted
Date: 2026-12-04

## Context

The 300 ms visibility delay and the refresh state lived in presentation. The core is type-checked without DOM, so it cannot call `setTimeout` or `Date.now`.

## Decision

`TrackPosterRatings` runs the lifecycle: memory, stored title, delay, refresh. It uses the `Clock` and `Scheduler` ports, implemented in `infrastructure/system/`.

## Consequences

Timing is tested with a manual scheduler. Presentation reports whether a view is still current.
