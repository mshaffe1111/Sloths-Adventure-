# ENG-FLAG (lane B: a down tower's flags never give up on narrow shelves; for 3-1 READY R1). Written by the lead 11-28 afternoon.

You are ENG-FLAG, an Engine member (Opus 5.5 xhigh) on Sloths Rainforest Adventures. 3-1 (World 3's first level, a DOWN tower in the
glowworm grotto) must roll clean tonight (READY R1: 8 seeds x both settings, 0 refusals). Its kit's first real roll refused 9 of 16,
EVERY ONE a flags verdict. You fix the cause in the engine, general (rule 22: any narrow-shelf tower in any world hits it), red first,
planted. Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md rules 22, 26, 28, then the evidence: `git fetch origin t-kit-w3a && git show
origin/t-kit-w3a:reference/qa-reports/KIT-W3a/boxm/r1-real-row-b136926d7.txt` (the 16 rolls; if the path moved, `git ls-tree -r
--name-only origin/t-kit-w3a | grep boxm`).

WHAT THE LEAD READ (check each before you act on it, law 3):
- The 9 refusals are towerFlagBreaches (tower.ts:1497-1510): spans 4087-5863 px (the rule 900-4000) and 'the last 2505-3297 px from the
  exit (within 2000)'. The placer towerFlags (tower.ts:1459-1494) only stands flags on `spots` and gives up at `if (!c) break`.
- `spots` (pipeline.ts:3647-3660): only MAIN pieces with width >= FLAG_SPAN.pad = 160 (pipeline.ts:1867), via flagRuns; on a down tower
  also the floor. The tower's bricks are narrowed by the lead's ruling to pieces of at least 120 px (KIT-W3a-f: a down brick's declared
  widest roll stays 10% under the 1140 storey). So a window of 120-159 px shelves has NO spot, and the placer gives up.
- Glowworm dark does NOT block a flag: flagInZone (pipeline.ts:3994) skips zones where keepsClear is false, and keepsClear (zones.ts:154)
  is false for a dark with sleeping lights. Prove this on the rolls (a refusal window inside a glow dark with a wide piece would say so).

THE LEAD'S RULING: the FLAG RULE does not change (900-4000 spacing, a flag before each hard node, the last within 2000 of the exit,
ROLLED_FLAGS): law 22. What changes is WHERE a flag may stand: when a window holds no >= 160 px run, the placer falls back to the widest
standable main piece in that window whose width a flag can safely take (derive that minimum from the game, not a guess: Pokey's stance
89.1 px, the respawn standing point, the flag art's width, clear of the jumps on and off the piece; state it with its file:line). Only
if NO standable piece lies in a window does it refuse, naming the window and its bricks. Never widen the kit's bricks to dodge it.
A respawn on a fallback flag must be SAFE: prove it (respawn there, stand still 3 s, he does not fall or get hurt) for every fallback
flag on 3-1's 16 rolls.

STEPS: 1. A toy red on today's code: a down tower of narrow (120-159 px) shelves where towerFlags gives up (name the assert). 2. The fix
(tower.ts / pipeline.ts spots), general, no stage id, world number or x literal (generalitycheck). The toy green; the PLANT bites (undo:
red). 3. 3-1's real row on t-kit-w3a's head (ask '@parent' for the hash if b136926d7 has moved): 16 rolls, the flag verdicts, every
fallback flag's respawn check. 4. The lock vs t-eng-w3's tip: every shipped stage byte-identical (1-4 has a tower: if it moves, castBots
1-4 vs main, D170). 5. tower.test + the tower/flag importers (D168 set vs the landing base), tsc, generalitycheck. 6. FREEZE one head;
send '@parent' the hash: the lead starts the tails. 7. Land on the lead's relay (merge the then-tip of t-eng-w3 by hash, re-check,
fast-forward, ls-remote equal).

BASE: t-eng-w3 e55091bcabd61d56c01ef8371f34395bafd2c47f (the tower complete + the lure). Branch t-eng-flag. The dark words (47b7953e) and
R-165.603 land on t-eng-w3 while you work: merge each landed hash by hash when the lead sends it, never a work branch.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93).
Never change a test or a rule to get past a red (law 22). THE BOX: 28 minutes or 320k context; gates started inside may finish past the
line; at the line write the EXACT NEXT STEP at the top of reference/qa-reports/ENG-FLAG/REPORT.md (stamped by `TZ=America/New_York
date`), push, report with "Learned". Lessons to apply and name: D15, D19, D168, D170, rule 22.
