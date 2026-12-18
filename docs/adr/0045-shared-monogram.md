# 0045. Share the Ratemify monogram with Lampa

Status: Accepted
Date: 2026-12-18

## Context

The README, installation page and Lampa menu use the same artwork. Lampa loads a single script, including offline. Its installed extensions can be populated after the first render.

## Decision

Store the SVGs in `assets/brand/`. The dependency-cruiser import rules allow only `presentation/lampa/settings/extension_icon.ts` in the plugin to import `assets/brand/mark.svg` as text. That adapter can also import the channel policy from `extension_name.ts`. All other local imports from that adapter remain forbidden. The shared asset contains only the reviewed vector paths and its standalone theme rule.

The existing page observer reports changes in the installed label and URL. The adapter inserts the bundled mark only for exact Ratemify channel URLs, without interpreting the host's content as markup. It removes its own mark on reuse. The settings icon inherits the foreground color of the host.

## Alternatives

Loading the icon from Pages would add a runtime network dependency. Copying its path into TypeScript would create another editable version.

## Consequences

Changing the mark requires rebuilding the plugin. Pages publishes a fixed list of artwork files. A test compares the first path of the wordmark with the monogram and checks the published files. The core, stored data, transport and release URLs are unchanged.
