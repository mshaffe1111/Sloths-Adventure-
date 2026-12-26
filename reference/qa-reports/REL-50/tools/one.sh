#!/bin/bash
# one.sh <worktree> <outdir> <test file>: one test file in its own process, counts and EXIT in its own log, one line to results.txt
cd "$1" || exit 9; o="$2/$(echo "$3" | tr '/' '_').txt"; t0=$(date +%s)
{ echo "HEAD $(git rev-parse HEAD) $3"; npx tsx --test "$3"; rc=$?; echo "EXIT $rc"; } > "$o" 2>&1
rc=$(tail -1 "$o" | sed 's/EXIT //'); echo "$rc $(( $(date +%s)-t0 ))s $3 $(grep -E '^(#|ℹ) (tests|pass|fail|todo) ' "$o" | tr '\n' ' ')" >> "$2/results.txt"
