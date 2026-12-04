# 0024. Record which sources a stored title's freshness covers

Status: Accepted
Date: 2026-12-04

## Context

A lookup is complete relative to the sources its provider supplies (ADR 0020). A stored title, however, did not remember which sources that was. When a provider starts supplying another source, a title stored as complete would stay fresh for up to seven days and never ask for the new score.

## Decision

`RatedTitle` keeps its coverage: the sources its freshness was established for. A lookup or a card seed sets it to the policy's sources. A title is current only while it is fresh and its coverage includes every source the policy expects. IndexedDB v1 gains an optional `sources` field, written only when the coverage differs from IMDb and Kinopoisk; a record without it covers those two.

## Alternatives

A new database version would force an upgrade path for one optional field. Clearing the cache when the provider changes would discard every known score.

## Consequences

Existing records keep working unchanged, and a provider with more sources refreshes stored titles at once. The independent v1 fixture covers both the old and the new record shape.
