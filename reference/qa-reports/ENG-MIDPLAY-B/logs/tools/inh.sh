#!/bin/bash
S=/tmp/claude-0/s/245656564734/scratchpad
for t in tools/validate/validate.test.ts tools/validate/world1.test.ts tools/inspect/padRide.test.ts; do
  for tree in b91 head; do
    out=$(cd $S/wt/$tree && timeout 1800 npx tsx --test $t 2>&1 < /dev/null); ex=$?
    echo "$tree $(cd $S/wt/$tree && git rev-parse --short HEAD) $t: $(echo "$out" | grep -E '^# pass' | tail -1) $(echo "$out" | grep -E '^# fail' | tail -1) EXIT $ex"
    echo "$out" | grep -E "^not ok" | sed 's/^/    /'
  done
done
echo DONE
