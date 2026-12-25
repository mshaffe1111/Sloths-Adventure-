#!/bin/bash
# pub.sh <merge commit>: waits for its publish and APK runs; says the APK's end at once in the file, then the publish and GitHub's pages
R=repos/mshaffe1111/sloths-adventure-; M=$1; said=
for i in $(seq 1 130); do s=$(gh api "$R/actions/runs?head_sha=$M&per_page=20" --jq '.workflow_runs[]|[.id,.name,.status,.conclusion//""]|map(tostring)|join("|")' 2>/dev/null); echo "$s" | grep -qE "completed\|(failure|cancelled|timed_out|startup_failure)" && { echo RED; echo "$s"; exit 0; }
 [ -z "$said" ] && echo "$s" | grep -q "APK|completed|success" && { said=1; echo "APK DONE"; }
 echo "$s" | grep -qi "publish.*|completed|success" && { sleep 100; echo "PUBLISHED"; echo "$s"; /tmp/claude-0/s/814435744300/scratchpad/tools/live.sh; exit 0; }; sleep 50; done; echo "not finished"; echo "$s"
