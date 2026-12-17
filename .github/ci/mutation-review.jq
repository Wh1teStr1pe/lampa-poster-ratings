# Match a unique, complete context and the exact mutated expression.
# Only survivors can be classified. Opposite replacements remain visible.
def equivalent($path; $lines):
  . as $m | .location.start as $a | .location.end as $b |
  ($lines[$a.line - 1:$b.line] | join("\n")) as $fragment |
  ($fragment[($a.column - 1):(($fragment | length) - ($lines[$b.line - 1] | length) + $b.column - 1)]) as $expression |
  [$rules[0][] |
    select(.file == $path and .mutatorName == $m.mutatorName and .replacement == $m.replacement and .expression == $expression) |
    (.context | split("\n")) as $context |
    [$lines | range(0; length) as $i |
      select(.[$i:$i + ($context | length)] == $context) | $i] as $starts |
    select(($starts | length) == 1 and $starts[0] < $a.line and
           $starts[0] + ($context | length) >= $b.line) |
    .reason
  ] | if length == 1 then .[0] else null end;

[.files | to_entries[] | .key as $file | (.value.source | split("\n")) as $lines |
 .value.mutants[] | select(.status == "Survived" or .status == "Ignored") |
 {file: $file, line: .location.start.line, mutatorName, replacement, status,
  reason: (if .status == "Ignored" then .statusReason else equivalent($file; $lines) end)}
] | {
  ignored: map(select(.status == "Ignored")),
  equivalent: map(select(.status == "Survived" and .reason != null)),
  pending: map(select(.status == "Survived" and .reason == null))
}
