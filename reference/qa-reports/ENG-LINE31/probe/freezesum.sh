#!/bin/bash
# ENG-LINE31-a: one line per finished freeze log (EXIT, totals, count line), then each red's test name and file:line (from 'location:')
F=${1:-/tmp/claude-0/-home-user-Sloths-Adventure-/c1fc1295-9ddd-5b43-9c94-327df97f3001/scratchpad/freeze}
for f in $F/*.log; do
  n=$(basename $f .log); grep -q '^EXIT' $f || { echo "$n: RUNNING"; continue; }
  echo "$n: $(grep -E '^files:|^EXIT|^lock: [0-9]|PASS \(|FAIL|refuse|^# (tests|pass|fail)|^(drawcheck|paintcheck)' $f | grep -v '^not ok' | tail -n 6 | tr '\n' ' ' | cut -c1-260)"
  grep -E "^not ok|^\s+location: '" $f | grep -B1 "location" | grep "location" | sed -E "s#.*/(Sloths-Adventure-)/##; s#:[0-9]+'\$##; s#'##" | sort | uniq -c | sed 's/^/    red /' | head -n 30
done
