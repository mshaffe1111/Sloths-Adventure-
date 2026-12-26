#!/bin/bash
# waits for 0.10.27's pull request to be merged, and says at once if main moves by anything else
R=repos/mshaffe1111/sloths-adventure-; n=; M0=b1670be5fa1bc4610ffd698127ad79426233b890
for i in $(seq 1 115); do
  n=$(gh api "$R/pulls?state=all&per_page=10&sort=created&direction=desc" --jq '[.[]|select(.number>103 and .head.ref=="t-eng-w6mud-27")][0].number//""' 2>/dev/null)
  if [ -n "$n" ]; then m=$(gh api $R/pulls/$n --jq '[(.merged|tostring),.merge_commit_sha//"",.state,.head.sha]|join(" ")' 2>/dev/null); case "$m" in true*) echo "PR $n MERGED $m"; exit 0;; *" closed "*) echo "PR $n CLOSED $m"; exit 0;; esac; fi
  M=$(gh api $R/git/ref/heads/main --jq .object.sha 2>/dev/null); [ -n "$M" ] && [ "$M" != "$M0" ] && { sleep 20; m=$(gh api $R/pulls/${n:-0} --jq '.merged|tostring' 2>/dev/null); [ "$m" = true ] && continue; echo "MAIN MOVED to $M without PR ${n:-none}"; exit 0; }
  sleep 60; done; echo "PR ${n:-none yet}: not merged after two hours"
