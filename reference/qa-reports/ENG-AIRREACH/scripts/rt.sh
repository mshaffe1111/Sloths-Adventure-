#!/bin/bash
# one test file: its summary, failures and the first lines of what is wrong
npx tsx --test "$@" 2>&1 | grep -E "^# |^not ok|^    \+   '|error:|Error" | grep -v "Subtest\|cancelled\|skipped\|todo\|suites" | cut -c1-210 | head -${N:-60}
