#!/bin/bash
# speaks when t-eng-w6mud-27 stands on GitHub, or when it has moved from the hash given
R=repos/mshaffe1111/sloths-adventure-; W=$1
for i in $(seq 1 115); do h=$(gh api $R/git/ref/heads/t-eng-w6mud-27 --jq .object.sha 2>/dev/null); case "$h" in ""|*message*) ;; "$W") ;; *) echo "t-eng-w6mud-27 at $h"; gh api $R/commits/$h --jq '.commit.message' | head -1; TZ=America/New_York date '+%-I:%M %p'; exit 0;; esac; sleep 60; done; echo "nothing new in two hours"
