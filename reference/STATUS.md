# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 9:16 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Friday evening in full: `reference/archive/status/2026-12-04-evening.md`; Friday until 5:25 PM: `reference/archive/status/2026-12-04-log.md`.

## Matt's rulings (12-04, standing)
- WORLD 3 GOES ONE LEVEL AT A TIME, each released when ready: that level's new pieces, then the level, then its release. No whole kit
  up front. RULES.md v3 says so (committed Sat 8:31 AM).
- 3-3 NEXT; its pieces start SATURDAY MORNING. 3-3's exit: THE GIANT'S LAST STAMP BREAKS THE PACKED MUD WALL (no lying-down ramp).
- Each level is inspired by ONE game (picks in `reference/plans/W3-ONE-GAME.md`); 3-3 = Inside, the board's mix (t-board-33 3-3.md s6).
- 3-1 stays on the level maker; 3-2 is direct. Matt played the link 8:40 PM: "looks like it can be deployed". The lead said NOT YET:
  the suite has named reds; release only after all green + one full suite on the exact head + the lead's play + Matt's "push".
- Every new Dot/Pokey line needs Matt's word. Painted art: Hugging Face first, the lead decides each job (the giant included).

## Where the line stands (t-w3 code 7b07986ea = Matt's test link, version 1796427361-457f)
- STEP 5 DONE on 7b07986ea (REL-W3, every shard alone or capped; REPORT.md on t-w3 4dc540914): 30 failing tests, every one labelled.
  World 1's shipped stages did NOT move on t-w3 (80 builds identical, REPORTED). t-w3 rides on release-0.10.6's line 0721eec5e (never
  on main, CHECKED): the next push also carries its 1-4 and 1-8 changes; list them in the release notes.
- ENG-REDS (t-eng-reds; engine code that lays a stage UNCHANGED, so lock CHANGED 0): GREEN with diffs read and accepted by the lead:
  1 drawcheck now fails on fewer results than asked (REAL); 2 finishProbe (by property); 3 w3Sig31/31t; 4 libstage (one keep rule,
  tools/engine/listKeep.ts); 5 zones; 7a stageSheets :24 REAL / :48; 8 w3Teach32; 9 sporeBots; 10 dark :481. FINAL HEAD eeab43867
  (stopped 10:05 PM). NOT APPLIED (ENG-REDS stopped first): red 5's 'world's own kind at least once', red 8's loop over every direct
  layout, :85's whole-world read: ENG-31FIX lands them. `seedlist 3-1 --check` CUT at 70 min: finish probe 0/100 refused, NO final
  PASS line, so 100/100 is NOT checked on this head.
- STILL RED, RULED: red 11 towerWallOn x2 REAL (tower.ts `cramped` reads a piece's top only; the engine walls him on blocks 50 px+:
  wood laid closer than his body under tall pieces; option A, a fixture swap, REFUSED); red 6 w3Tower x2 REAL (root-down laid on 1 of
  100 listed rolls, cap-down 0 of 100: the pick, nearest difficulty first, starves a tied brick); :85 whole-world read ACCEPTED (lands
  with both reads printed); :180 '>=' REFUSED (count every stage's forks, strict '>').
- NEW REDS from shards 5-6, not yet worked: darkBots :611 :680 :706 and lureBots x6 (green on b14816cd2, red from t-w3's first thorn
  merge fa4c9269e); w1Chain :171 (a toy from World 1's chain sections; first bad 411f3f598, ENG-THORN: Normal loses the thorn hollow).

## Lanes now (FOUR of four; all Fable 5.2 high, tag engine-fable, base origin/t-eng-reds eeab43867; started 8:34 AM)
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA, branch t-eng-31fix, brief `briefs-1205/eng-31fix.txt`: A the rulings ENG-REDS did not
   apply (zones own kind, w3Teach32 every layout, :85 whole-world read, :180 every stage's forks, strict '>'); B the thorn-born reds
   (darkBots x3, lureBots x6, w1Chain); C red 11 head-room (+ the entry-79 fixture); D red 6 the starved brick; E the drop column;
   F the gradient breach. STOPS AT THE LOCK for the lead's word before the 3-1 list re-prove. Checkpoint ~9:19 AM, then every 90 min;
   budget to the lock ~1:34 PM; hard stop ~6:34 PM.
2. ENG-33A session_01FhBbYMQAoP21NcErPDnZw3, branch t-eng-33a, brief `briefs-1205/eng-33a.txt`: K3 glowworm thread -> K4 amber eyes.
   Checkpoint ~9:19 AM; budget ~12:04 PM; hard stop ~12:34 PM.
3. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ, branch t-eng-33b, brief `briefs-1205/eng-33b.txt`: K5 giant pacer, then stop and report;
   K6 body + camera -> K7 frogs on the lead's word. Checkpoint ~9:19 AM; K5 budget ~1:34 PM; hard stop ~2:04 PM.
8:39 AM rulings: :180 (ENG-31FIX CHECKED gen2 and direct stages carry no fork data; every stage counts 35 ordinary / 36
reversed): RESTATED as the generator's own promise on EVERY old-builder stage and variant (2+ forks alternate starting ordinary;
lone forks reversed on at most half), `reversed >= 8` kept, population numbers printed, planted once. The global strict majority is
GONE, named plainly: the old builder's stages leave that population one level at a time. Beat shape between 33A and 33B APPROVED:
src/game/footBeat.ts (33A's file only) {steps, at, x, weight, walking, next, every, flashes} (8:42 AM, 33B's fields folded
in; no engine.ts hook for the beat); the giant (kind 'gait') writes it, the thread reads it. 33B's fairness readings approved.
9:07 AM check-in (CHECKED, the lead opened the work): 33A pushed K3 + K4 (thread, eyes, toy row 3-96, fuse wait), stills looked at:
threads GOOD; eyes sent back (they stand on Pokey's plane at his size: must be far back, smaller, dimmer; the cut's purple patch edge
shows). 33B pushed K5 (1)-(6) in ~20 min (gait.ts 464 lines, gait/gaitRow/gaitFlight/gaitBots tests, engine.ts +10, direct/lay.ts
+24) but built its OWN footfalls.ts before the 8:42 ruling: told to switch to 33A's footBeat.ts (33A told to push the extended shape
first). ART-33 pushed paste-up starts (giant from Pokey's head + moss): notes sent (a ground sloth, shaggy, big curved claws, pillar
legs). 31FIX: nothing pushed yet. Its checkpoints are due ~9:19 AM; 33B's speed gets a close read at its checkpoint.
9:15 AM, ENG-31FIX checkpoint (b86556088), the lead read tower.ts, 4 test diffs and the logs (CHECKED): A(1)-(3) green; :85 ACCEPTED
(Worlds 1->2 and 4->5 now read whole, both pass; steps 2->3, 5->6, 8->9 judge nothing, as before: a named hole, left); lureBots
OLD-FACT (it played the direct 3-2 since DIRECT-32, not the thorn) and w1Chain OLD-FACT (copies World 1's pit painter) ACCEPTED;
head-room `under` + the <=21 px seam rule ACCEPTED (towerCrack red 2/4 without). 3-1 builds 191 of 200 (was 185 with head-room
alone): the 9 that throw (Normal 61 94; Easy 11 44 50 73 76 91 99, named 'blind walk-off/drop') ACCEPTED as refused by name; the
re-prove replaces them and prints seeds tried before/after; Easy 11 44 73 76 99 are one spot (x~930-1110, y~2550): its own engine
job later. :180 ruling resent (it still listed it as waiting). Next for it: D, E, F, darkBots, the lock, STOP.
Then: one REL session, the whole suite once on ENG-31FIX's merged head (each shard its own job); the lead plays 3-1 and 3-2; Matt's link.
4. ART-33 session_01FhBbYMwoKfxfqBzMPJGh66 (Opus high, tag art), branch t-art-33, brief `briefs-1205/art-33.txt`, started 8:41 AM:
   the giant first (dark rim-lit + fully lit, cut in parts with pivots, head turned, lying down; prints; mud wall whole/broken), then
   the thread (dark/lit/gold, plain/knotted), then the eye blink. The lead's cap $9 (giant $7), one sandbox at a time, every row in
   HF-SPEND.md. STOPS at the giant's first takes: the lead looks and SHOWS MATT before cutting. Checkpoint ~9:26 AM; budget ~11:41 AM;
   hard stop ~12:41 PM. The release suite waits for a free lane (33A's budget ends ~12:04 PM).
RULES.md v3 (committed 8:31 AM): the flow is one level at a time (CLAUDE.md and the release card aligned).

## Promised to Matt
- 3-1 + 3-2 release: not before Saturday evening; more likely Sunday or later now that shard 6 added 10 reds. A new estimate once
  ENG-31FIX has read them. MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## Cost (CHECKED from session records)
REL-W3 $61.77 (12:09-9:47 PM, Opus xhigh, archived 9:58 PM). ENG-REDS 8:11-10:05 PM (Fable high), archived 10:05 PM: its session record
shows no cost line (not read; at $16-20 an hour about $30-40, a GUESS). Earlier Friday: see the evening archive.

## The lead's own misses (Friday)
9 AM yes/no missed; out 2:42-4:21 PM; typed times at 5:24, 8:37 and 8:51 PM (each corrected). Rule now: a time is written only from
`date` in the same command that writes it. Sat: the 9:05 AM notes to 33A, 33B and ART-33 carried
'9:06' and '9:09', typed (sent before 9:07 by date): logged at 9:07 AM. Fix: run `date` in the turn, before every message.
