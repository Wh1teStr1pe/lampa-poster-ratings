# 0042. Keep the type-checker rules free of false hits and copied factories

Status: Accepted
Date: 2026-12-08

## Context

ADR 0040 made the type-checker rules read types. A review of it found new false hits and remaining gaps. The module-state rule rejected plain data with a property named `setSize`, `abort` or `lastIndex`, and a `new RegExp` without flags. The domain-service rule rejected a collection behind a type alias, an optional array, a record, an iterable and a tuple. The session rule missed a factory that is async, destructured, passed as a callback, called through `.call` or in parentheses, or a static method. The address rule missed arrays of nullable strings, sets of strings and destructured parameters.

## Decision

- A platform object holds state when it has a setter method or an `abort` method, or is a `RegExp`; a regular expression is settled when it is neither global nor sticky, whether written as a literal or with `new RegExp`.
- A domain service takes a collection when a parameter, without null, is an array, tuple, set, map, iterable or record of entities, also behind an alias. This amends the "array, set or map" of ADR 0040.
- Outside the composition, bootstrap and the session, no expression names a session factory: a top-level function or static method of `application/session/` whose awaited result holds state, followed through imports, constant copies and destructuring. `createInterest` stays allowed.
- An address is a string, optional or nullable, or an array or set of them, also when a parameter destructures it.

## Alternatives

Matching only calls would keep the session rule simpler, but a factory passed as a callback creates the same shared object.

## Consequences

Each case is a planted violation or a planted allowed value in the architecture tests. The rules still read names for addresses and stop at a few levels of types; review keeps the rest.
