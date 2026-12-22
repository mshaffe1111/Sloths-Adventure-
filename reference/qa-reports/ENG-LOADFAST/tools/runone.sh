#!/bin/bash
# one test file, one process: prints "file rc=N pass=P fail=F seconds=S"
f="$1"; t0=$(date +%s)
out=$(timeout 1800 npx tsx --test "$f" 2>&1); rc=$?
p=$(echo "$out" | grep -E "^# pass " | tail -1 | awk '{print $3}'); fl=$(echo "$out" | grep -E "^# fail " | tail -1 | awk '{print $3}')
echo "$f rc=$rc pass=$p fail=$fl seconds=$(( $(date +%s) - t0 ))"
if [ "$rc" != 0 ]; then echo "$out" | grep -E "^not ok|error:" | head -6 | sed 's/^/    /'; fi
