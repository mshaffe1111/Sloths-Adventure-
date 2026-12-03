#!/bin/bash
# ENG-PERCH-e: the full unit suite once, alone (CLAUDE.md's list), at commit $1 in clean worktree $2, log to $3
C=$1; W=$2; L=$3
cd "$W" && git checkout -q --detach "$C" || exit 2
npx tsx --test src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts > $L/unit-full-$C.txt 2>&1; echo "EXIT $?" >> $L/unit-full-$C.txt
