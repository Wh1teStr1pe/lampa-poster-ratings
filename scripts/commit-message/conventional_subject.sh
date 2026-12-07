#!/bin/sh
# Rule: the subject follows Conventional Commits 1.0.0.
set -eu
. "$(dirname "$0")/message_text.sh"

types='feat|fix|build|chore|ci|docs|style|refactor|perf|test'

# Merges, reverts and autosquash commits keep the subject git writes for them.
is_generated_subject() {
  case $commit_subject in
    Merge\ *|Revert\ *|fixup!\ *|squash!\ *|amend!\ *) return 0 ;;
    *) return 1 ;;
  esac
}

is_generated_subject && exit 0
if ! printf '%s\n' "$commit_subject" | grep -Eq "^($types)(\([a-z0-9._/-]+\))?!?: [^ ].*\$"; then
  echo "The subject must follow Conventional Commits: <type>[(scope)][!]: <description>" >&2
  echo "Types: $(printf '%s' "$types" | tr '|' ' '); the scope is lower case." >&2
  exit 1
fi
