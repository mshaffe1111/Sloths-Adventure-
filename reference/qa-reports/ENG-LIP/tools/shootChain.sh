#!/bin/bash
# usage: shootChain.sh <tag> <places.jsonl> ...  each places file: base (with the nudge search) then fix, logs shoot-<tag>-base/head.txt
S=/tmp/claude-0/s/969138841218/scratchpad
cd /home/user/Sloths-Adventure-
while [ $# -ge 2 ]; do
  tag=$1; pl=$2; shift 2
  rm -rf $S/pics-$tag $S/off-$tag.jsonl
  LIPSHOOT_OFFSETS_OUT=$S/off-$tag.jsonl timeout 1750 node tools/engine/lipshoot.mjs $S/build-base base $pl $S/pics-$tag 5411 > $S/shoot-$tag-base.txt 2>&1; echo "EXIT $?" >> $S/shoot-$tag-base.txt
  LIPSHOOT_OFFSETS=$S/off-$tag.jsonl timeout 1750 node tools/engine/lipshoot.mjs $S/build-head head $pl $S/pics-$tag 5411 > $S/shoot-$tag-head.txt 2>&1; echo "EXIT $?" >> $S/shoot-$tag-head.txt
done
