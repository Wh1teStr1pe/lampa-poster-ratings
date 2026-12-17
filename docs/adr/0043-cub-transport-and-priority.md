# 0043. Select the CUB transport and order shared lookups

Status: Accepted, amended by [0044](0044-browser-adapters.md)
Date: 2026-12-17

## Context

Two stalled requests for posters that left the screen could block every new lookup. On Lampa 3.5.3 for Android, clearing a native request removed its callbacks while the server continued sending the response. A direct browser fetch could interrupt the download on the tested device. Some hosts require their own network route.

## Decision

Keep the shared queue and the limit of two from [0009](0009-request-lifecycle.md). Each subscriber reports its current display priority. When a slot opens, prefer an open detail page, then visible cards, then background work. After six overtakes serve the oldest waiting job. This is a local fairness policy subject to device testing.

The application owns the optional cancellation registration on the ratings source. The queue cancels an interruptible operation when the last subscriber leaves, allowing synchronous rebinding, or on reset. A cancelled operation cannot write scores or a retry window. A native request stays shareable and occupies its slot until it settles or reaches the deadline.

Bootstrap composes the direct and native transports inside the CUB adapter. The browser request uses the canonical CUB URL, omits credentials and referrers, and supports cancellation through body decoding. A custom active API proxy or unavailable browser capability selects native transport. A connection failure before a response permits one handoff within the remaining six-second budget. Subsequent requests use native transport for the page lifetime. A timeout, HTTP error, invalid payload or cancellation ends the attempt without a handoff.

## Alternatives

Freeing slots after native callback cleanup could create unbounded work on Android. A separate connectivity probe would add traffic. Using direct fetch exclusively could leave hosts with restricted network access without ratings.

## Consequences

The application sees no browser request types. Existing dependency rules, public setting keys and the IndexedDB schema remain unchanged. Two initial direct attempts may overlap. A transient connection failure can select native transport until reload. On a host without physical cancellation a visible title may still wait for both occupied slots.
