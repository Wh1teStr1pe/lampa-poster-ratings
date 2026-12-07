# 0030. Record the exceptions the reviews kept

Status: Accepted, amended by [0033](0033-corrected-adr-records.md)
Date: 2026-12-07

## Context

Reviews of the DDD roles and SOLID tiers found places where the code departs from a general rule of ADRs 0020, 0021 and 0025. Some were fixed. The others are kept on purpose, and a kept exception that is not written down reads as an oversight. ADRs 0001–0022 were also written before the ADR README asked for context and alternatives, and some lack those sections.

## Decision

- `RatedTitle.restore` accepts a decoded state. The storage schema validates the record first; a second storage format needs its own decoder.
- The track use case returns a `TrackPlan` and a `Tracking` handle, not a DTO. Tracking a view has a lifetime, and the handle is its output boundary: it carries no entity and no ratings, which reach the view as `TitleRatings`.
- `wantsRatings` stays with `PosterQuery` as its type guard. Moving it into the track use case would raise that module's fan-out above the threshold.
- `TitleRecords` keeps `peek` from `TitleLookup`, and the observe and refresh use cases keep the get-or-create step of a title. Narrowing the role and moving the step into the title store change the fakes of the use case tests, so they wait for a change that needs those tests anyway.
- ADRs 0001–0022 keep the sections they were accepted with. Their bodies are frozen; later ADRs carry the missing context.
- The status lines of ADRs 0006, 0011 and 0019 link the later ADRs that amended them.

## Alternatives

Fixing every item now would change tests inside refactor commits, which the TDD rules forbid, or raise an architecture threshold.

## Consequences

The exceptions table in the checks guide lists each kept exception with the change that removes it.
