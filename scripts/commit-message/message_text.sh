# Reads a commit message the way git stores it: comment lines are stripped.
# Sourced by each commit message rule; defines commit_message and commit_subject.
commit_message=$(grep -v '^#' "$1" || true)
commit_subject=$(printf '%s\n' "$commit_message" | sed -n '1p')
