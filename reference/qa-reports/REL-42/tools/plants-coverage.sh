#!/bin/bash
# REL-42: plants for the rewritten coveragecheck.test.ts real-stage test (the lead's ruling 12-15, 4:03 PM by date): each must turn it RED;
# the baseline before and after GREEN. Run in the main tree's working copy with the new test in place; every plant is undone after its run.
cd /home/user/Sloths-Adventure- || exit 2
N='the first stage the meter refuses'
run() { echo "== $1"; npx tsx --test --test-name-pattern="$N" tools/difficulty/coveragecheck.test.ts 2>&1 | grep -E -A2 "^not ok|^# (pass|fail)|^  error:" | grep -vE "^--$|^  ---|duration_ms|^ok" | head -5 | cut -c1-260
  git checkout -q -- tools/difficulty/score.ts; cp /tmp/claude-0/s/062640158831/scratchpad/cov-new.ts tools/difficulty/coveragecheck.test.ts; }
pl() { python3 -c "
import sys; p,a,b=sys.argv[1:4]; s=open(p).read(); assert s.count(a)==1, (p,a); open(p,'w').write(s.replace(a,b))" "$@"; }
echo "head: $(git rev-parse HEAD) + the new test (working copy)"; TZ=America/New_York date
run "B0 baseline"
pl tools/difficulty/score.ts "  if (!k) throw new UnpricedPiece(piece, where);" "  if (!k) return { bits: was, note: '' };"
run "P1 the meter's refusal broken: unpriced() prices any piece flat (never refuses)"
pl tools/difficulty/score.ts "for (const sg of route.segs) if (!MOVE_CHANNEL[sg.kind]) unpriced(" "for (const sg of route.segs) if (!MOVE_CHANNEL[sg.kind] || sg.kind === 'jump') unpriced("
run "P2 the meter refuses a PRICED piece (move:jump) on a stage it otherwise accepts"
pl tools/difficulty/coveragecheck.test.ts "laid.includes(e.piece) && TABLE.pieces[e.piece]?.channel === null && " "laid.includes(e.piece) && "
run "P3 the check loosened: the channel clause dropped (a priced piece would pass)"
pl tools/difficulty/coveragecheck.test.ts "laid.includes(e.piece) && TABLE.pieces" "TABLE.pieces"
run "P4 the check loosened: 'the stage lays it' dropped"
pl tools/difficulty/coveragecheck.test.ts " && !COVERAGE_KNOWN.some((k) => k.id === e.piece && k.missing.includes('channel'));" ";"
run "P5 the check loosened: the known-list clause dropped"
pl tools/difficulty/coveragecheck.test.ts "  for (const id of ids) { const e = refuse(id); if (e) return { id, e }; }" "  for (const id of ids) { const e = refuse(id); if (e || id) return { id, e: e ?? new UnpricedPiece('move:walk', 'plant') }; }"
run "P6 the picker takes a stage the meter accepts"
run "B1 baseline again"
TZ=America/New_York date; echo EXIT 0
