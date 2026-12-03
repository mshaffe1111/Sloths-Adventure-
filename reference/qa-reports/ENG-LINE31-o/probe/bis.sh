#!/bin/bash
f=src/game/gen2/lureBots.test.ts
[ -f $f ] || exit 125
grep -q "BAIT AND CLIMB, every tier on" $f || exit 125
out=$(timeout 300 npx tsx --test --test-name-pattern="BAIT AND CLIMB, every tier on Normal" $f 2>&1)
echo "$out" | grep -q "^# pass 1" && exit 0
echo "$out" | grep -q "^# fail 1" && exit 1
exit 125
