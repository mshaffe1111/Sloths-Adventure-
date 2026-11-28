# ENG-FLAGFB (lane B box 5: R-165.617, the flag placer falls back inside its own check's window). Written by the lead 11-28.

You are ENG-FLAGFB, an Engine member (Opus 5.5 xhigh) on Sloths Rainforest Adventures. 3-1 (World 3's first level, a down tower in the
glowworm grotto) refuses 15/16 rolls 'flags: none before the hard node n11'. You fix the placer, general (every tower), red first,
planted. Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md rules 22, 26, 28, reference/methods/release.md 4c, reference/methods/dispatch-packet.md (last section), then
the two plans: `git fetch origin t-eng-dypx && git show origin/t-eng-dypx:reference/qa-reports/ENG-DYPX/REPORT.md` (0f5d44c6: its EXACT NEXT
STEP item 3) and `git fetch origin t-eng-flag-b && git show origin/t-eng-flag-b:reference/qa-reports/ENG-FLAG/REPORT.md` (ENG-FLAG-c's
probe and outputs for n11), and the row: `git fetch origin ccr-44890de1-9ymp4v && git show
origin/ccr-44890de1-9ymp4v:reference/ROADMAP.md | grep -E '^\| R-165.617 '`.

THE CAUSE (ENG-FLAG-c's probe, 16 rolls of 3-1's real row with the glow marker): towerFlags places a hard node's flag only in [h-2400,
h-1500] (tower.ts ~1477) while towerFlagBreaches accepts [h-2400, h+150] (~1513); on 3-1 every clear spot before n11 lies in its last
1250 px (the n10 cap-steps' wide pieces: n11 at s 12706, spots at 11457/11848/12220), none in a keep-clear zone; 0 late takedowns (0 of 644
at pipeline.ts:3984). THE LEAD'S RULING: when no clear spot stands 'clear' ahead, the placer falls back to the latest clear spot inside
the check's own window (ENG-DYPX's plan: tower.ts:1477 `?? bestIn(h - before, h + 150)`, ONE shared constant with :1513 so placer and
check cannot drift again); keep-clear zones honoured; the rule's numbers unchanged. NOT the FLAG_FIT narrow fallback (R-165.611, parked).
STEPS: 1. Branch t-eng-flagfb from t-eng-w3's landed tip (ls-remote; 9c01b3cc, or newer: the dark fixes 4c7712a9d and the thorn beds land
now). The glow marker (t-eng-flag-b, not yet landed) is needed to SEE n11 on 3-1: for your 3-1 proof apply the marker's diff in a scratch
tree only (never commit it here). 2. A red toy first (a tower whose only clear spots before a hard node lie inside its 'clear' margin:
today 'none before the hard node'), the fix, green, the PLANT (undo -> red). 3. 3-1's real row (t-kit-w3a's head, ask '@parent'), 16
rolls, full counts (probe/r1count), marker applied in scratch: 'none before n11' 0; every other family counted apart. 4. The lock vs the
tip: every shipped stage byte-identical (1-4 has a tower: if it moves, castBots 1-4 vs main, D170); tsc; generalitycheck; the D168 set; the
CI tool line. 5. FREEZE -> '@parent'; land on the relay (merge the then-tip by hash, re-check, ff, ls-remote equal).
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93).
Never change a test or a rule to get past a red (law 22). THE BOX: 28 minutes or 320k context; gates started inside may finish past the
line (late counts to <branch>-late); at the line write the EXACT NEXT STEP at the top of reference/qa-reports/ENG-FLAGFB/REPORT.md
(stamped by `TZ=America/New_York date`), push, report with "Learned". Lessons: D15, D19, D168, D170, rule 22.
