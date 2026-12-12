#!/bin/bash
# REL-1210 (from REL-0109): fetch every job log of a candidate run into <dir>, plus jobs.tsv and summary.txt. usage: cifetch.sh <run_id> <dir>
R=$1; D=$2; mkdir -p "$D"
gh api "repos/mshaffe1111/Sloths-Adventure-/actions/runs/$R" --jq '"run \(.id) head_sha \(.head_sha) status \(.status) conclusion \(.conclusion) created \(.created_at) updated \(.updated_at)"' > "$D/summary.txt"
gh api "repos/mshaffe1111/Sloths-Adventure-/actions/runs/$R/jobs?per_page=100" --jq '.jobs[] | [.id, .name, .status, (.conclusion // "-"), .started_at, .completed_at] | @tsv' > "$D/jobs.tsv"
while IFS=$'\t' read -r id name st co a b; do
  f="$D/$(echo "$name" | sed 's/[^A-Za-z0-9]\+/_/g')-$id.txt"
  gh api "repos/mshaffe1111/Sloths-Adventure-/actions/jobs/$id/logs" > "$f" 2>/dev/null || echo "LOG FETCH FAILED" > "$f"
  c=$(grep -E 'Z # (tests|pass|fail|todo) ' "$f" | sed 's/^\S*Z # //' | tr '\n' ' ')
  echo "$name | $co | $a -> $b | ${c:-}" >> "$D/summary.txt"
done < "$D/jobs.tsv"
cat "$D/summary.txt"
