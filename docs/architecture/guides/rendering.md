# Rendering in Lampa

Why: ADRs [0006](../../adr/0006-lampa-and-bootstrap.md), [0008](../../adr/0008-host-rendering.md), [0025](../../adr/0025-boundaries-by-types-and-rules.md).

The presenter observes existing and newly inserted poster cards across catalog rows via DOM selectors. Collections are excluded. Detail pages arrive via Lampa's `full` event with type `complite` (host spelling). Presentation maps the host input once per preparation and calls the [public contract](../../../src/application/contracts/poster_ratings.ts).

| Surface | When an enabled score exists | When both are missing |
|---|---|---|
| Poster | Reuse one badge on the card view, label each available source and hide the direct native vote. | Remove the plugin badge and restore the native vote. |
| Default details | Render scores before certification or status and hide the row's native rating fields. | Remove the hiding class; Lampa controls which native fields are visible. |
| Cardify details | Render in the rating row beside certification or status in the right panel. | Remove plugin scores and leave the host row visible. |

DOM ownership is limited to plugin badges, marker classes and the injected stylesheet. Keep reactions, status, certification and unrelated metadata intact. Existing text is updated only when a value changes. A binding tracks both its view element and its display signature because Lampa can reuse a card for a different film. Presenters turn displayed ratings into view models and views draw them: see the [controller](../../../src/presentation/lampa/controllers/poster_controller.ts), [poster badge](../../../src/presentation/lampa/views/badge_view.ts) and [detail row](../../../src/presentation/lampa/views/detail_ratings_view.ts).

When adapting to a new theme, capture its relevant structure, exercise both single-score cases and the empty fallback, and check that reactions remain visible and clickable where the host displays them. See [browser and host verification](testing.md).

Validate host event payloads before reading them. Lampa may rebuild the children of a view while retaining its identity. Reapply the last displayed scores on an update or removal of a plugin badge from a visible view, keeping its existing subscription and refresh timer. On reinsertion of a known detail header, resume observation and apply current preferences even when the host sends no new full event.

A bound view retains its last displayed scores when memory evicts its title. A new binding starts with its own input. A title in memory takes precedence over the retained scores.
