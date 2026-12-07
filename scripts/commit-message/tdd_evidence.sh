#!/bin/sh
# Rule from AGENTS.md: a feature or a fix states how its test failed before the change,
# or why no honest test is possible.
set -eu
. "$(dirname "$0")/message_text.sh"

changes_behaviour='^(feat|fix)(\(|!|:)'

printf '%s\n' "$commit_subject" | grep -Eq "$changes_behaviour" || exit 0
if ! printf '%s\n' "$commit_message" | grep -Eq '^(Red before|No test): .+'; then
  echo "A feat or fix commit states how its test failed before the change:" >&2
  echo "  Red before: <test name> failed because <reason>" >&2
  echo "or why no honest test is possible:" >&2
  echo "  No test: <reason>" >&2
  exit 1
fi
