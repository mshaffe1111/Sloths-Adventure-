# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 10:32 AM ET.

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

## Lanes now (FOUR of four; base origin/t-eng-reds eeab43867; started 8:34-8:41 AM). State at 9:18 AM (CHECKED = the lead opened it)
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high), t-eng-31fix, `briefs-1205/eng-31fix.txt`. Head b86556088: A(1)-(3), B
   lureBots + w1Chain, C head-room + seam rule landed. 9:15 AM rulings (CHECKED: tower.ts, 4 test diffs, logs): :85 ACCEPTED (Worlds
   1->2 and 4->5 now read whole, both pass; steps 2->3, 5->6, 8->9 judge nothing, as before: a named hole, left); lureBots OLD-FACT
   (it played the direct 3-2 since DIRECT-32) and w1Chain OLD-FACT (copies World 1's pit painter) ACCEPTED; head-room `under` and the
   <=21 px seam rule ACCEPTED (towerCrack red 2/4 without). 3-1 builds 191 of 200: the 9 that throw (Normal 61 94; Easy 11 44 50 73 76
   91 99, 'blind walk-off/drop') ACCEPTED as refused by name; the re-prove replaces them and prints seeds tried before/after; Easy 11
   44 73 76 99 are one spot (x~930-1110, y~2550): its own engine job later. :180 (ruled 8:39, resent 9:15): no global count; each
   old-builder stage held to the generator's own fork rule; `reversed >= 8` kept. Next: D, E, F, darkBots, the lock, STOP for the
   lead's word. Budget to the lock ~1:34 PM; hard stop ~6:34 PM.
2. ENG-33A session_01FhBbYMQAoP21NcErPDnZw3 (Fable high), t-eng-33a, `briefs-1205/eng-33a.txt`. Head 674819eca: K3 thread + K4 eyes
   built on the piece hook (thread 17/17, eyes 6/6, lock CHANGED 0 REPORTED); found and fixed: the level check called a dark fused
   climb unreachable (Vine.wakes, planted) ACCEPTED. Stills CHECKED: threads GOOD; eyes SENT BACK twice (a note sent before 9:07, then 9:16): far back on a
   slower layer, a third of his head, dimmer. Its 9:15 checkpoint missed the beat ruling: told again 9:16 to push footBeat.ts's 8
   fields FIRST. Budget ~12:04 PM; hard stop ~12:34 PM.
3. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-33b, `briefs-1205/eng-33b.txt`. Head 030ca80ac: K5 built (gait 21/21,
   gaitRow 7/7, gaitFlight 5/5, gaitBots 2/2 REPORTED; the flights found 3 faults, fixed in the piece). CHECKED: gait.ts's head, the
   engine.ts/gates.yml/generalitycheck/perf diffs (host setBack/respawnAt/shake ACCEPTED; gaitBots added to CI; its files ADDED to the
   generality list), stills (stand-in silhouette reads; ~3.3x his height, the brief says ~5x: K6 sizes it; framing is K6's camera).
   9:17: NO to PieceHost.footfalls (its checkpoint missed the 8:42 ruling): deletes footfalls.ts and moves to footBeat.ts when 33A's
   hash lands. An 18 MB PNG commit is in its history: SQUASH ON MERGE. Note for 3-3's builder: a stride over ~1/5 of the giant's
   height reads as crossed sticks (the toy: 56 px a footfall on 300 px). STOPS after K5 (lock, suite, drawcheck 3-95, report).
4. ART-33 session_01FhBbYMwoKfxfqBzMPJGh66 (Opus high, tag art), t-art-33, `briefs-1205/art-33.txt`. Head d886b9275: the giant's
   paste-up start redrawn to the lead's notes (pillar legs, belly, claws, shaggy fringe, thick tail; Pokey's head for the face);
   spec 3 lit + 2 dark takes; no sandbox run yet. 9:16: the eye-blink job also cleans the catEyes pose's purple edge. STOPS at the
   giant's first takes: the lead looks, then SHOWS MATT before cutting. Cap $9 (giant $7). Budget ~11:41 AM; hard stop ~12:41 PM.
9:31 AM: 33B read the lead's notes only at 9:29 (they sat ~50 min behind its long foreground waits); it is switching to footBeat.ts
now (footfalls.ts and the engine.ts beat lines go; its lock/suite runs stopped, to rerun on the final head). 33A was still in a
500 s wait: INTERRUPTED (priority now) to push the 8-field footBeat.ts first. New rule to all four lanes: no foreground wait over
4 minutes.
9:45-10:01 AM (CHECKED): 33A pushed the 8-field footBeat.ts 3897f2545 (file + its test only); 33B took the file byte for byte
(blob 87b1eb2a9384 on both), deleted footfalls.ts, engine.ts keeps only setBack/respawnAt/shake; head e8dab7e18: gait tests 42/42,
lock two runs CHANGED 0 (REPORTED), drawcheck toy row 'played 2 of 2' (pre-file tree); suite on the 9:33 tree ACCEPTED with the
one-file difference named (the release run covers the exact head). 33A eyes: a veil hole made a pale disc that drifted 8 px;
(A) APPROVED 9:45: a general 'glow' piece layer drawn after the dark veil, before the HUD (one engine.ts call, lock CHANGED 0,
planted); eyes drawn on it, picture on 'under'. ART-33 BLOCKED: every Hugging Face call (its create x3, the lead's own status
call) waits on a human approval that no one answers, then is dropped at a worker restart. $0 spent. Put to Matt: an allow rule
for the two HF sandbox tools in .claude/settings.json (recommended), or he approves by hand, or the painting waits. ART-33 told
to stop retrying and prepare every start, the cut script and the catalog rows meanwhile.
10:08 AM (CHECKED): 33A K3 + K4 DONE and ACCEPTED (head e98f66e62, code d5e744460): 'glow' layer one call at engine.ts:8309, planted;
eyes retaken (two small amber points far back; half/shut match); thread+eyes+pieceHook 33/33; importers 411/412 pass, 0 fail, 1 todo
(REPORTED); lock CHANGED 0; drawcheck 3-96 'played 2 of 2' PASS; generality list now holds its 7 files. Its batch's 12 fails are the
base's own (darkBots 3, lureBots 6, w1Chain 1, stageQuality 2: ENG-31FIX's). K7 THE FROG LINE MOVED from 33B to 33A
(`briefs-1205/eng-33a-k7.txt`), go at 10:08, budget 1.25 h, hard stop 12:34 PM. 33B keeps K5 and K6 only.
10:25 AM (CHECKED stills; counts REPORTED): 33A K7 built in 16 min (af8d9e0e7): frogLine + a body-less 'beat-script' walker
(ACCEPTED as general, on condition the lay refuses two writers on one beat name, planted); hops 40 on footfall frames, 0 on any
other, 0 in stops, stamp bounce 43.8 px on its own print, scatter; frogLine 9/9; importers 420/421 0 fail; drawcheck 'played 4 of
4'. ACCEPTED once its lock reads CHANGED 0; then 33A STOPS for the day. Frogs are a pale poison-dart stand-in: a painted pale cave
frog (2 takes) added to ART-33's spec, under the $9 cap.
10:32 AM check-in (CHECKED): 33A's 'glow' call read at engine.ts:8308 (after the veil and the lantern gauge; the HUD draws
later). Named, not a job today: engine.ts's own World 3 watcher eyes (watchEyes, :8310, the old builder's) still exist beside K4;
they go when World 3's old stages are replaced, and K4 is the eyes from now on. 33A c52618eb4: one writer per beat
(claimFootBeat + the lay's writers list, planted). 33B 10:31: one creature = one writer 'gait', ACCEPTED on condition the lay
refuses two giants on one name whose stretches overlap; after K5's report 33B merges 33A's final head into t-eng-33b (one 3-3
pieces line), then K6 on the lead's word. 33B K5: tools tests 497/498 (todo the base's), tierBots 9/9, lock run 2 CHANGED 0, the
walking flag pinned (REPORTED). 31FIX: E (drop column kept clear, towerDrop red before on seeds 225 Easy / 12 Normal) and F (hollow
glow baked, drawcheck layout 9 gradients 3.00 FAIL -> 0.00 PASS) pushed; D probes (tools/engine/starved.ts); checkpoint due ~10:42.
ART-33: blocked, $0; spec 33 takes ~$2.8 incl. the cave frog (when it lands, frogLineArt must point at the new sheet and drop its
wash: a line for whoever drops the art in). Matt's answer on the Hugging Face approval: NOT YET.
THEN: one REL session (Opus xhigh), the whole suite once on ENG-31FIX's merged head, each shard its own job; the lead plays 3-1 and
3-2 to the exit; Matt's link republished; his "push". It waits for a free lane (33A's budget ends ~12:04 PM).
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
