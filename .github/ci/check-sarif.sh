#!/usr/bin/env bash
set -euo pipefail
for file in "$@"; do
  jq -e '
    if (.runs | length) == 0 then error("Missing CodeQL analysis") else . end |
    [.runs[] | . as $run |
      ([$run.tool.driver.rules[]?, $run.tool.extensions[]?.rules[]?]
        | map({key: .id, value: (.properties["security-severity"] // 0 | tonumber)}) | from_entries) as $scores |
      $run.results[] | select($scores[.ruleId] >= 7) |
        .ruleId + " " + (.locations[0].physicalLocation.artifactLocation.uri // "unknown") + ":" +
          ((.locations[0].physicalLocation.region.startLine // 0) | tostring)
    ] | if length > 0 then error("High or critical CodeQL findings: " + join(", ")) else true end' "$file"
done
