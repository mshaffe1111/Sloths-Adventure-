#!/usr/bin/env bash
# REL-45: apply one line as ONE change onto HEAD, 3-way from a named base (squash-aware).
# usage: squash.sh <line-head> <base>
# The diff base..head is applied with base as the merge base (a synthetic commit whose only parent is <base>,
# cherry-picked with -n): no line history reaches the branch. Conflicts are left in the index for reading.
set -u
head=$(git rev-parse "$1^{commit}") || exit 2
base=$(git rev-parse "$2^{commit}") || exit 2
S=$(git commit-tree "$head^{tree}" -p "$base" -m "synthetic $head over $base")
echo "squash: head $head base $base synthetic $S"
git cherry-pick -n --allow-empty "$S"
rc=$?
echo "cherry-pick EXIT $rc"
git diff --name-only --diff-filter=U | sed 's/^/CONFLICT /'
exit 0
