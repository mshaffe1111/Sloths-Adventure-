#!/bin/bash
# each of tower.ts's test readers ALONE in tree $1, list $2; one line per file: pass/fail counts
cd "$1"; while read f; do
  [ -f "$f" ] || { echo "MISSING $f"; continue; }
  out=$(timeout 1500 npx tsx --test "$f" 2>&1); rc=$?
  echo "$f rc=$rc $(echo "$out" | grep -E '^# (tests|pass|fail|todo)' | tr '\n' ' ')"
done < "$2"
