# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-04 9:58 PM ET for Sat 12-05.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Friday evening in full: `reference/archive/status/2026-12-04-evening.md`; Friday until 5:25 PM: `reference/archive/status/2026-12-04-log.md`.

## Matt's rulings (12-04, standing)
- WORLD 3 GOES ONE LEVEL AT A TIME, each released when ready: that level's new pieces, then the level, then its release. No whole kit
  up front. `RULES.md`'s flow ("a world's whole kit before any level") must be rewritten to this (lead, first job Saturday).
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

## Saturday's lanes (four at most; engine builders Fable 5.2 high, tag engine-fable)
1. ENG-33A: K3 glowworm thread -> K4 amber eyes. Brief ready: `reference/handoffs/briefs-1205/eng-33a.txt` (fill BASE).
2. ENG-33B: K5 giant pacer, report, then K6 body + camera -> K7 frogs. Brief ready: `briefs-1205/eng-33b.txt` (fill BASE).
   Spec: `reference/plans/W3-KIT.md` (93a3470db). Guess for 3-3's pieces ~12.25 h, $196-245; the level after ~3 h, $35-60.
3. ENG-31FIX (brief to write from ENG-REDS's REPORT): red 11 (patches in t-eng-reds probes/, plus the entry-79 fixture as a second
   case) + red 6 (pick or kit number; generalitycheck) + :180 + the new thorn-born reds (darkBots, lureBots, w1Chain) + the gradient
   breach (w3CapsArt.ts:114, list index 9 upright) + the drop column; then ONE 3-1 list re-prove on the lead's word.
4. Then REL: the whole suite once on the merged head (each shard its own job, 2-hour cap, nothing else on the box); the lead plays 3-1
   and 3-2 to the exit; republish Matt's link; Matt's "push".
Art (the lead's own HF jobs): 3-3's thread, eye blink, giant (90-145 GPU-min) against ~$25.6 spendable (~$35.6 balance, $10 reserve).

## Promised to Matt
- 3-1 + 3-2 release: not before Saturday evening; more likely Sunday or later now that shard 6 added 10 reds. A new estimate once
  ENG-31FIX has read them. MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## Cost (CHECKED from session records)
REL-W3 $61.77 (12:09-9:47 PM, Opus xhigh, archived 9:58 PM). ENG-REDS 8:11-10:05 PM (Fable high), archived 10:05 PM: its session record
shows no cost line (not read; at $16-20 an hour about $30-40, a GUESS). Earlier Friday: see the evening archive.

## The lead's own misses (Friday)
9 AM yes/no missed; out 2:42-4:21 PM; typed times at 5:24, 8:37 and 8:51 PM (each corrected). Rule now: a time is written only from
`date` in the same command that writes it.
