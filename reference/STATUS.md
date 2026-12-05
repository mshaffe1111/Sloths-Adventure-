# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 11:37 AM ET.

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

## Where the line stands
- Matt's test link = t-w3 code 7b07986ea (version 1796427361-457f). Step 5 on it: 30 failing tests, all labelled (REL-W3 REPORT.md on
  t-w3 4dc540914). t-w3 rides on release-0.10.6's 0721eec5e (never on main, CHECKED): the next push carries its 1-4 and 1-8 changes;
  list them in the release notes. ENG-REDS's accepted test fixes: t-eng-reds eeab43867 (every lane's base today).
- The reds now belong to ENG-31FIX (below). After its lock and the 3-1 list re-prove: ONE REL session (Opus xhigh) runs the whole suite
  once on the merged head, each shard its own job; the lead plays 3-1 and 3-2 to the exit; Matt's link republished; his "push".

## Lanes now (base eeab43867). State at 10:33 AM; the morning's log in full: `reference/archive/status/2026-12-05-morning.md`
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high), t-eng-31fix, `briefs-1205/eng-31fix.txt`. DONE and ACCEPTED (9:15, CHECKED):
   A(1)-(3); lureBots and w1Chain OLD-FACT; head-room `under` + the <=21 px seam rule (red 11). :85 reads a fragment world whole (steps
   2->3, 5->6, 8->9 judge nothing, as before: a named hole). :180: no global count; each old-builder stage held to the generator's fork
   rule. 3-1 builds 191/200: the 9 throws refused by name; the re-prove replaces them and prints seeds tried before/after; Easy 11 44
   73 76 99 (one spot, x~930-1110 y~2550) are their own engine job later. PUSHED since, not yet read by the lead: E (drop column kept
   clear, towerDrop red before on 225 Easy / 12 Normal), F (hollow glow baked: layout 9 gradients 3.00 FAIL -> 0.00 PASS), D's probes
   (tools/engine/starved.ts). 10:35 AM rulings (checkpoint 2): F ACCEPTED (gradients 3.00 FAIL -> 0.00 PASS; the screen moves only inside
   the hollow's box, 3/255). E ACCEPTED (drop column into keepOut; red 3/7 on the old lay); 200 builds -> 188 built, 12 throw (C's 9 +
   Normal 28 69 96 'a catch passes its storey'), all refused by name, the re-prove replaces them. D = (c): the evidence says the pick
   starves ONE brick in 18 kits (w3-root-down) and, when laid, 3-1's list refuses it 8 of 8; w3-cap-down is refused by the tower on
   every Normal roll (base too). So: the general pick change lands (w3Tower 4 and 5 green on the toy; any shipped stage but 3-1 moving
   = STOP); root-down and cap-down leave 3-1's POOL only (shipped list lays them 1 and 0 of 100; 3-1.md beat 2 still dealt by
   two-roots); two named engine jobs: root-down's introduce-proof 3-1 shape, cap-down's Normal lip. :180 ruled a THIRD time (its
   checkpoint still listed it open). 10:42 AM: LOCK on d2f285f59 (C+E+F, before D) ACCEPTED: two runs byte-identical, lockdiff vs
   eeab43867 CHANGED 8 = 3-1 normal/easy 1-4 only; 3-2 and every other world identical (REPORTED, logs named). Raw seeds 14 -> 9 kept,
   0 'no way'; 5 refused 'first climb-down is not an introduce' (root-down: should go with D). Because D changes the lay: the lock runs
   AGAIN after D + :180 (only 3-1 may move), then ROLLSEEDS + starved.ts for 3-1, then STOP for the lead's word on the re-prove.
   11:06 AM (CHECKED, read by the lead): dropColumns ACCEPTED (general); c068ff3c8's test edits: towerWallNormal ACCEPTED (new fixture
   still has Easy lay 4d and Normal none; the old walled storey kept as a refusal by name: stronger), towerBeds ACCEPTED OLD-FACT
   (nearest lip each side), towerMend NOT YET (re-pinned list only: the test must compute FIRST with the mend off and assert OUT == FIRST). Checkpoint ~10:42; to the lock ~1:34 PM; hard stop ~6:34 PM.
2. ENG-33A DONE and ARCHIVED 10:39 AM (CHECKED: idle, no unpushed work; cost $37.33 from its session record, 8:34-10:39 AM, Fable high).
   Final head t-eng-33a 06950a06d (game code c52618eb4). K3 THREAD, K4 EYES (on the general 'glow' layer), K7 FROG LINE (+ the body-less
   'beat-script' walker, one writer per beat via claimFootBeat + the lay's writers list) ACCEPTED: lock 102/102 unchanged, 421/422 pass
   0 fail 1 todo, drawcheck 'played 4 of 4', generality PASS (REPORTED; stills CHECKED). Named, not today: engine.ts's old World 3
   watcher eyes (watchEyes :8310) stay until World 3's old stages are replaced. FREE LANE: three of four now run.
3. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-33b. K5 THE GIANT'S GAIT: on footBeat.ts (33A's file byte for byte),
   lock two runs CHANGED 0, tools 497/498 (todo the base's), tierBots 9/9 (REPORTED); suite and drawcheck finishing; then REPORT.md and
   STOP. One creature = one writer 'gait' (the lay refuses two giants on one name whose stretches overlap). NEXT, on the lead's word:
   merge 33A's final head into t-eng-33b (one 3-3 pieces line), claimFootBeat, the runs; then K6 body + camera (size ~5x his height;
   today ~3.3x). 11:37 AM CHECKED its unit-suite log: 4772 tests, 4753 pass, 16 fail, 3 todo; the 16 are all the base's (darkBots 3,
   lureBots 6, towerWallOn 2, w1Chain 1, w3Tower 2, stageQuality :85 + :180), every one ENG-31FIX's job; none in a gait file. SQUASH ON MERGE (an 18 MB PNG commit). For 3-3's builder: a stride over ~1/5 of the giant's height reads as crossed sticks.
4. ART-33 session_01FhBbYMwoKfxfqBzMPJGh66 (Opus high), t-art-33. BLOCKED, $0: every Hugging Face call (its create x3, the lead's own
   status call) waits on a human approval nobody answers and is dropped at a worker restart. Everything else is ready (starts, cut
   script with pivots + a body-plate take, catalog rows, contact script): spec 33 takes ~61 GPU-min ~$2.8 under the $9 cap, giant
   first, incl. the eye blink's clean edge and a pale cave frog. ASKED MATT (10:01): an allow rule for the two HF sandbox tools in
   .claude/settings.json (recommended) / he approves by hand / the painting waits. NO ANSWER YET. STOPS at the giant's first takes:
   the lead looks and SHOWS MATT before cutting. When the frog lands, frogLineArt must point at the new sheet and drop its wash.
   Hard stop ~12:41 PM.
Rule since 9:31 to every lane: no foreground wait over 4 minutes (33B's notes sat ~50 min, 33A's ~55 min, behind long waits).

## Promised to Matt
- 3-1 + 3-2 release: not before Saturday evening; more likely Sunday or later now that shard 6 added 10 reds. A new estimate once
  ENG-31FIX has read them. MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## Cost (CHECKED from session records)
Sat: ENG-33A $37.33 (8:34-10:39 AM, Fable high, archived 10:39 AM).
REL-W3 $61.77 (12:09-9:47 PM, Opus xhigh, archived 9:58 PM). ENG-REDS 8:11-10:05 PM (Fable high), archived 10:05 PM: its session record
shows no cost line (not read; at $16-20 an hour about $30-40, a GUESS). Earlier Friday: see the evening archive.

## The lead's own misses
9 AM yes/no missed; out 2:42-4:21 PM; typed times at 5:24, 8:37 and 8:51 PM (each corrected). Rule now: a time is written only from
`date` in the same command that writes it. Sat: the 9:05 AM notes to 33A, 33B and ART-33 carried
'9:06' and '9:09', typed (sent before 9:07 by date): logged at 9:07 AM. Fix: run `date` in the turn, before every message.
Sat 10:33 AM: commit a08cef2ae's subject carried a placeholder time ('10:3x'); STATUS itself carried the time from date.
Sat: the 10:39 AM note to 33B carried '10:40 AM', typed (date read 10:39:39 right after): logged.
