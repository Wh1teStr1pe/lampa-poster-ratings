# A line directive would also suppress the opposite, observable replacement.
# Only recognize the reviewed statement, expression and replacement together.
def equivalent($path; $lines):
  .location.start as $a | .location.end as $b |
  $lines[$a.line - 1] as $line |
  if .mutatorName != "ConditionalExpression" or $a.line != $b.line then null
  elif ([$lines[] | select(. == $line)] | length) != 1 then null
  else
    $line[$a.column - 1:$b.column - 1] as $expr |
    if $path == "src/infrastructure/external/cub/cancellation.ts" and
       $line == "  if (!register) return;" and $expr == "!register" and .replacement == "false" then
      "The binding already handles an absent registrar. Skipping the fast return only allocates an unused guard."
    elif $path == "src/infrastructure/external/cub/cub_request.ts" and
         $line == "        if (typeof read === 'function') return Reflect.apply(read, response, ['Retry-After']);" and
         $expr == "typeof read === 'function'" and .replacement == "true" then
      "httpFailure catches the non-callable reader and keeps the same 429 without a delay."
    else null end
  end;

[.files | to_entries[] | .key as $file | (.value.source | split("\n")) as $lines |
 .value.mutants[] | select(.status == "Survived" or .status == "Ignored") |
 {file: $file, line: .location.start.line, mutatorName, replacement, status,
  reason: (if .status == "Ignored" then .statusReason else equivalent($file; $lines) end)}
] | {
  ignored: map(select(.status == "Ignored")),
  equivalent: map(select(.status == "Survived" and .reason != null)),
  pending: map(select(.status == "Survived" and .reason == null))
}
