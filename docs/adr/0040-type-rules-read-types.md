# 0040. Read types, not names, in the type-checker rules

Status: Accepted, amended by [0042](0042-type-rules-without-false-hits.md)
Date: 2026-12-08

## Context

ADR 0032 moved the DDD role rules to the type checker, and ADR 0037 added rules for module state, session factories, string addresses and domain services. A review then got violations past them because several rules still read names or single type flags. An optional or nullable string, an array of strings or a name such as `tmdbId` passed the address rule. A session factory passed when it was called through a constant copy or was not named `create...`. Module state passed when it was spread into a frozen literal, held an `AbortController` or a global regular expression, or sat in a static class field. An entity getter returned another instance, and a domain service over `RatedTitle | null` counted as taking a collection. The status line of ADR 0032 also did not name ADR 0037, which widened its rules.

## Decision

- A port or session function takes no title as a string, optional, nullable or in an array, under a name `id`, `key`, `media` or `title`, their plurals, or a name ending in `Id` or `Key`.
- Only the composition, bootstrap and the session create session objects: a call to a top-level function of `application/session/` whose result holds state, however it is named or copied, except `createInterest`.
- Module state includes values that change through a setter, `abort` or `lastIndex`, a spread into a frozen literal, and a static class field that is not read-only and settled.
- An entity getter, like a method, neither returns nor builds another instance. Static members are the factories of their class.
- A domain service takes a collection only as an array, set or map of entities.
- The status lines of ADRs 0032 and 0037 name this ADR, and ADR 0032's also names ADR 0037.

## Alternatives

Keeping the names and listing the bypasses as review items would keep the rules short, but the review found each bypass only by planting it. A type-only address rule, without names, would flag every string parameter of a port, such as a language or a label.

## Consequences

The rules still read parameter names for addresses and still stop at a few levels of types; review keeps what they miss. Each new case is a planted violation in the architecture tests.
