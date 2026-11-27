# 0008. Render inside the existing host layout

Status: Accepted
Date: 2026-11-27

## Context

Lampa and Cardify both own metadata and reactions around ratings.

## Decision

Use the host row or poster container. Show each enabled score independently and restore the host fallback when both are absent. Reuse badge nodes and scope native-score hiding to the decorated container.

## Alternatives

Replacing the entire row could remove reactions, certification or status.

## Consequences

Chromium fixture checks cover fallback, badge placement and adjacent metadata in both detail layouts. See the [implementation guide](../architecture/guides/rendering.md).
