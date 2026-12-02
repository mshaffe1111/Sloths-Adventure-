#!/bin/bash
# patch the given firsttimer.ts lines (a moonflower never read as broken there), run the skill-off moon probe, restore
P=/tmp/claude-0/-home-user-Sloths-Adventure-/0ef44f54-1177-59f5-bae1-6f805369c3fd/scratchpad; W=$P/wt
git -C $W checkout -q -- tools/inspect/firsttimer.ts
for n in "$@"; do perl -i -pe 'if ($. == '$n') { s/\b(\w+)\.broken\b/($1.broken && !$1.moonflower)/g }' $W/tools/inspect/firsttimer.ts; done
echo "lines $*: $(git -C $W diff --stat | tail -1)"
(cd $W && timeout 200 npx tsx moonoff.mts 2>&1 | grep 'skill false')
git -C $W checkout -q -- tools/inspect/firsttimer.ts
