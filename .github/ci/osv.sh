#!/usr/bin/env bash
set -euo pipefail
out=$(mktemp)
trap 'rm -f "$out"' EXIT
status=0
osv-scanner scan source --lockfile bun.lock --format json >"$out" || status=$?
if ((status > 1)); then exit "$status"; fi
jq -e --argjson status "$status" '
  [.results[].packages[].groups[]] as $groups |
  if $status == 1 and ($groups|length) == 0 then error("Missing OSV records") else
    all($groups[]; (.max_severity | tonumber) < 7)
  end' "$out"
