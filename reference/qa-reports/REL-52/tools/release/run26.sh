#!/bin/bash
# waits for the frozen commit's full run: speaks at its end or at the first red
R=repos/mshaffe1111/sloths-adventure-; N=51855490143
for i in $(seq 1 120); do j=$(gh api "$R/actions/runs/$N/jobs?per_page=100" --jq '.jobs[]|[.status,.conclusion//"",.name,(.id|tostring)]|join("|")' 2>/dev/null)
 red=$(echo "$j" | grep -E '^completed\|(failure|cancelled|timed_out)'); [ -n "$red" ] && { echo "RED"; echo "$red"; break; }
 s=$(gh api $R/actions/runs/$N --jq '"\(.status) \(.conclusion) \(.updated_at)"' 2>/dev/null); case "$s" in completed*) echo "$s"; break;; esac; sleep 55; done
echo "$j" | cut -d'|' -f1,2 | sort | uniq -c; TZ=America/New_York date '+%-I:%M %p'
