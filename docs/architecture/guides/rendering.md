# Rendering in Lampa

Why: ADRs [0006](../../adr/0006-lampa-and-bootstrap.md), [0008](../../adr/0008-host-rendering.md), [0025](../../adr/0025-boundaries-by-types-and-rules.md).

See [display compatibility](display-compatibility.md) for the resolutions, interface sizes and text scales.

The presenter observes existing and newly inserted poster cards across catalog rows via DOM selectors. Collections are excluded. Detail pages arrive via Lampa's `full` event with type `complite` (host spelling). Presentation maps the host input once per preparation and calls the [public contract](../../../src/application/contracts/poster_ratings.ts).

The controller wires host events and settings. A rating target pairs the current input and element with a renderer for its layout. The binding tracks the element and query signature, replaces stale subscriptions and delivers updates to the latest target. Changing feed metadata alone can refresh the text without restarting a pending lookup. Feed entries and detail pages share the score presenter and score blocks. The poster view owns its combined label, native vote visibility and compact spacing.

| Surface | When a score is available for display | When no score is displayed |
|---|---|---|
| Poster | Show enabled IMDb and Kinopoisk scores followed by the card's TMDB average. Hide the duplicate native vote and keep reaction counts. | Remove the plugin badge and restore the native vote. |
| Feed | Place scores between the timeline icon and the original category label. Remove duplicate scores from the visible metadata. | Leave the native metadata visible. |
| Torrent sidebar | Render a row of detail scores below the poster. Hide the native star only while replacements are visible. | Leave the original star and its host visibility intact. |
| Default details | Render separate scores using Lampa's native markup before certification or status. Hide the original fields while replacements are visible. | Remove the hiding class; Lampa controls which native fields are visible. |
| Cardify details | Place scores after the leading reaction. Hide them while the populated reaction group has focus. Leave certification and status visible. | Remove plugin scores and leave the host row visible. |

Detail scores use the host's `full-start__rate` class. Posters, feed entries, detail pages and torrent sidebars share IMDb, KP and TMDB order, skipping missing scores. In detail and feed blocks the value precedes the source name. The plugin reuses its own nodes by source, including when a score arrives late. Posters keep the combined badge.

Both detail themes normally space adjacent scores by 0.45em of the score font. Each measures the label row at the current width even when reactions are off. When space runs out, the view compresses horizontal gaps and source padding, then moves the age and status together below the scores. The gap before the age label matches the native gap after it.

Lampa sorts reactions by vote count. Cardify shows only the first reaction until the group receives focus. Its icon keeps the vote highlight and its count takes up its actual width. On focus, CSS hides only the plugin scores and removes the space they occupied. Updates still reach the same nodes, so leaving the group immediately reveals the latest scores. Empty or disabled reaction groups and standard Lampa details keep the scores visible.

Cardify measures both focus states with the current controls, font and labels. It budgets for the widest visible action label while collapsed and for icon-only buttons when expanded. It keeps the title width fixed and compresses the reaction gaps and counter padding only if the expanded group needs more than the full panel width. Both focus states reserve the taller panel height, even when they fit beside the buttons. When either state cannot fit, both use the space below the buttons. A stacked panel starts reactions and scores on the left and keeps age and status on the right. Expanded reactions can wrap separately on narrower screens. Short screens first reclaim vertical spacing, then constrain the title if necessary. The panel can use up to 2em of the 2.5em scroll inset while keeping clear of navigation. The body height accounts for Lampa's navigation bar and scroll inset so the panel stays inside ultrawide viewports. These Cardify rules use CSS `:has()` to apply only while the plugin displays scores.

When Lampa removes the reaction group and button, the scores stay visible. A flex gap separates the reaction group from the scores only when both share a line. No width is reserved for a missing group. The panel keeps the native 3.6em minimum height so the scores stay centered beside the buttons.

For CUB, TMDB and unlabelled cards, the facade normalizes `vote_average` and includes it in the plan signature. This value belongs to the current view only. It never enters the shared cache or changes which ratings the plugin requests.

The rounded, translucent badge stays centered at the top and wraps between scores on narrow posters. Container queries reserve space for one, two or three lines according to poster width and line height. WebView can enlarge glyphs without changing em-based widths. The badge uses the difference between line height and em size to adjust spacing and font size. It leaves browser text scaling enabled. TV labels keep the same offset on equally wide posters even when a score is missing or still loading. Lampa's icon row moves below the ratings while the badge is present. Older WebViews reserve space for three lines. Lampa alone decides which icons and viewing statuses to show. A positive integer in `cub_hundred_fire` identifies reaction counts even when the displayed number is between 1 and 10.

The feed header reserves room for the host artwork. A category that wraps starts below the scores, clear of the timeline. Torrent scores use a flex gap instead of individual offsets, so wrapped lines start at the poster edge.

Quality and episode marks are independent host preferences. On focused wide cards with ratings, the episode or watch progress panel starts at the same height as the icon row. Without scores, Lampa positions the panel. Standard posters retain the native bottom position for progress. The plugin leaves quality labels untouched.

DOM ownership is limited to plugin badges, markers, scoped CSS variables and the injected stylesheet. A bound detail header owns the layout observers. Resize callbacks schedule the fit on the next animation frame to avoid changing the observed height during resize delivery. Replacing the controls or detaching the header releases them and clears the layout markers. Keep reactions, status, certification and unrelated metadata intact. Existing text is updated only when a value changes. A binding tracks both its view element and its display signature because Lampa can reuse a card for a different film. Presenters turn displayed ratings into view models and views draw them: see the [controller](../../../src/presentation/lampa/controllers/poster_controller.ts), [poster badge](../../../src/presentation/lampa/views/badge_view.ts) and [detail row](../../../src/presentation/lampa/views/detail_ratings_view.ts).

When adapting to a new theme, capture its relevant structure, exercise both single-score cases and the empty fallback, and check that reactions remain visible and clickable where the host displays them. See [browser and host verification](testing.md).

Validate host event payloads before reading them. Lampa may rebuild the children of a view while retaining its identity. Reapply the last displayed scores on an update or removal of a plugin badge from a visible view, keeping its existing subscription and refresh timer. On reinsertion of a known detail header, resume observation and apply current preferences even when the host sends no new full event.

Each bound view holds its title in memory and receives updates for the same media key, including updates from other rows or feed preload. A redraw uses the latest shared scores filtered by the view’s selection. A new binding starts with its own input. Disposing a binding releases its subscription and memory hold.

## Torrent sidebar and late startup

The host adapter reads the active title when the plugin starts after a completed detail event. Normal full events continue to supply newer observations. For torrents, accept only the current torrent activity whose body owns the explorer header. Reuse the same service, detail priority, source order and score blocks. The current card supplies TMDB. The plugin never reads search results or starts playback.

A user can leave a detail before its first visibility callback or while storage is still loading. Carry the last displayed IMDb and KP values and their catalog identity for one screen transition. Advance on `start` only, since a restored screen may also emit `archive`. The application validates the identity against the destination's canonical media key and current source selection. A sidebar uses the transferred scores only to fill missing display values. It gets TMDB from its own card. The transfer never writes to the cache or starts a request. Another transition, a new detail or a cache reset discards the fallback.

Draw the in-memory preview on mount before the intersection observer runs. Only the normal visible binding owns further work. Preserve the native vote, year and certification. On narrow screens the row scales to the sidebar width and can wrap on older browsers without container units.

## Feed

Lampa 3.5.3 renders feed entries without `card_data`. The host listens for the `request_secuses` event from `/api/feed/all`. Lampa updates that list with TMDB details before inserting the entries. Index it on first use and keep it only for the lifetime of the screen. Match artwork only when it identifies a single media type and title ID. If the response is missing or ambiguous, use the inline IMDb and Kinopoisk scores without guessing an ID. Keep the response awaiting enrichment separate from the active snapshots. Promote it on replacement, changed content or an explicit update. Removing an old image or substituting a broken-image placeholder does not establish a new identity. A new item without artwork still participates in preload. Artwork ambiguity affects visual matching only. Inline scores belong to a single view and only fill gaps in the displayed scores. They cannot update the shared cache because poster and text nodes can be recycled in different orders.

The plugin never requests another copy of the feed. A mounted feed entry draws immediately even if it is below the viewport. Catalog rows and grids draw synchronous previews on insertion. Nearby cards subscribe before entering the viewport. The focused row supplies the remaining titles up to More. See [catalog preloading](threading.md#catalog-preloading).

Every entry uses the same header slot, including trailers and episodes. The plugin inserts its group immediately before the category label and leaves the original label and its styles untouched. Both the score and its source use the label's 1.1em font size. The blocks match its 0.3em vertical padding. The gap between scores and the gap to the category both use 0.65em of the header font. A narrow header reduces horizontal padding inside the scores to leave the artwork clear.

The feed keeps its original metadata node. When that node contains inline scores, a sibling displays just the remaining year and countries while the header shows ratings. The copy follows the host's 580px font breakpoint and is removed when its native field disappears. Other metadata stays in place. If there are no scores, no group or extra gap remains.

## Settings language

The settings screen reads Lampa's interface language (`language`) when Lampa builds the menu and when a cache reset fails. Translation keys are the English labels. The translation table covers all 14 interface languages available in Lampa 3.5.3, including English. Region variants use their base language and unknown languages use English. The CUB query keeps using `tmdb_lang`. The plugin stores preferences under the same keys in every language.

Plugin setting names balance wrapped lines at the same 1.4 line height as native multiline text. The margins compensate for the extra leading so single-line names keep the native row height and gap to the value. The rules target only the plugin's setting keys.

At startup the settings adapter uses the optional Lampa plugin registry to name a URL-only installation or replace a previous default label with Ratemify or Ratemify Preview. The menu section is always Ratemify. Its controls and notifications remain localized. The adapter preserves custom labels, disabled entries and other URLs. A missing or unwritable registry must leave the settings screen usable. The distribution banner documents the host APIs so Lampa's text-based Extensions check still recognizes the minified script.

## Extension artwork

The host adapter observes the name and description of installed extensions in the existing page observer. Only an exact Stable or Preview URL in the description selects the Ratemify mark. Changing a name keeps the mark, while replacing or removing the URL removes it. A store card with its own artwork uses a different layout. Settings use the same embedded SVG. Both inherit the foreground color on focus. See [ADR 0045](../../adr/0045-shared-monogram.md).
