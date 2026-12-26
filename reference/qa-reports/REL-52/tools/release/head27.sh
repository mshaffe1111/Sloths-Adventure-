#!/bin/bash
# speaks when a branch on GitHub has moved from the hash given: head27.sh <branch> <hash>
R=repos/mshaffe1111/sloths-adventure-
for i in $(seq 1 230); do h=$(gh api $R/git/ref/heads/$1 --jq .object.sha 2>/dev/null); case "$h" in ""|*message*) ;; "$2") ;; *) echo "$1 at $h"; gh api $R/commits/$h --jq '.commit.message' | head -1; TZ=America/New_York date '+%-I:%M %p'; exit 0;; esac; sleep 30; done; echo "nothing new in two hours"
