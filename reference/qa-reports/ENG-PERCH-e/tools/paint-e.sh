#!/bin/bash
# ENG-PERCH-e: paintcheck (the whole sweep) at commit $1 in clean worktree $2, log to $3
C=$1; W=$2; L=$3
cd "$W" && git checkout -q --detach "$C" || exit 2
(npx tsx tools/engine/paintcheck.ts > $L/paintcheck-$C.txt 2>&1; echo "EXIT $?" >> $L/paintcheck-$C.txt)
