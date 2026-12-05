# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 12:41 PM ET.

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
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high), t-eng-31fix, `briefs-1205/eng-31fix.txt`. Head cad903c61 (engine code d2f285f59).
   ACCEPTED (lead read, CHECKED): A(1)-(3); lureBots, w1Chain OLD-FACT; C head-room `under` + seam rule; E dropColumns; F baked glow
   (gradients 3.00 -> 0.00); towerWallNormal (new fixture, old one kept as a named refusal); towerBeds (nearest lip each side); the
   12 throws on 3-1's list refused by name (the re-prove replaces them). First lock (C+E+F): CHANGED 8 = 3-1 only. REPORTED 12:08:
   w3Sig31 4/4, w3Sig31t 5/5, darkBots 40/40 re-found by shape, gate drawcheck PASS (gradients 0.00), 4 w3.test reds wait on the
   re-prove (list entry 10 Easy is a refused build). PROBLEM: at 12:08 it still listed D and :180 as waiting (ruled 10:34, 10:42,
   11:06 unread for 1.5 h): INTERRUPTED (priority now) with all of it in one message: D = (c) (the pick change lands; root-down and
   cap-down out of 3-1's pool only; two named engine jobs), :180 per stage, towerMend FIRST == OUT in the test, darkBots' hop-rim
   plant not live = a hand-built rim toy NOW, then the lock again: if only 3-1 moves, STRAIGHT ON to the 3-1 list re-prove (100/100
   both settings, seeds tried before/after); anything else moving = STOP. 12:33 PM (REPORTED, logs named): head c0707eea3 = D(c) (the
   pick draws one fewer than its live candidates; root-down + cap-down out of 3-1's pool), :180 final form, towerMend FIRST == OUT in
   the test, the hand-built hop toy (the plant that bites is BOTH jump holds off: glowJump alone is covered twice by jumpOver; named,
   not this lane's call). SECOND LOCK: two runs byte-identical, CHANGED 8 = 3-1 normal/easy 1-4 ONLY: the pick change moves no other
   stage. So it WENT ON to the 3-1 list RE-PROVE (100 listed seeds + 72 fresh, then combine, re-pick, --check). Hard stop ~6:34 PM.
   12:41 PM the lead READ the diffs (CHECKED): pipeline.ts (a rated node draws min(3, live-1), at least 1), w3.ts kitLib31 (root-down and
   cap-down out of 3-1's pool, reasons in the comment), towerMend (FIRST computed with a test-only mend switch, restored in finally),
   firsttimer noGlowJump plant: ACCEPTED.
2. ENG-33A DONE and ARCHIVED 10:39 AM (CHECKED: idle, no unpushed work; cost $37.33 from its session record, 8:34-10:39 AM, Fable high).
   Final head t-eng-33a 06950a06d (game code c52618eb4). K3 THREAD, K4 EYES (on the general 'glow' layer), K7 FROG LINE (+ the body-less
   'beat-script' walker, one writer per beat via claimFootBeat + the lay's writers list) ACCEPTED: lock 102/102 unchanged, 421/422 pass
   0 fail 1 todo, drawcheck 'played 4 of 4', generality PASS (REPORTED; stills CHECKED). Named, not today: engine.ts's old World 3
   watcher eyes (watchEyes :8310) stay until World 3's old stages are replaced. FREE LANE: three of four now run.
3. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-33b. K5 THE GIANT'S GAIT ACCEPTED 12:04 PM (report read, CHECKED; counts
   REPORTED): final code e8dab7e18, head 39974a023; gait 42/42; lock 102/102 two runs; drawcheck 3-95 'played 2 of 2'; suite 4753/4772,
   the 16 reds all the base's (ENG-31FIX's); tools 497/498; tierBots 9/9; footBeat.ts byte for byte from 33A; engine.ts adds only
   setBack/respawnAt/shake. GO 12:04 PM: (1) merge origin/t-eng-33a 06950a06d (one 3-3 pieces line; one writer 'gait'; overlapping giants
   on one name refused, planted), checkpoint after it; (2) K6 body + camera (stand-in ~5x his height, foot shadows 0.6 s ahead,
   falling foot = knock-back, camera eases out on the look-back, sideways framing). Budget to 3:03 PM, hard stop 3:33 PM.
   12:21 PM: MERGE ACCEPTED (149b37bc0, two parents; REPORTED: 87/87, lock 102/102 x2, drawcheck 'played 6 of 6', 4 plants red then
   refused; 3-3's pieces K3 K4 K5 K7 now on ONE line). K6 under way: 5x his drawn height (445.5 px), one fixed line of prints, shadow
   0.6 s (Easy 0.9 s). CORRECTED (priority now): the bot skill is 'keep off a SHADOWED print', not 'never stop on a print' (3-3.md
   beat 4: the prints are where the line stops); prove a print behind the hind foot is never landed on again; respawn only there.
   12:37 PM (REPORTED, counted): the four print points hold (0 landings on a left print over walk/look-back/half-step/marking time;
   bots stop on left prints; plant: feet on 5/7 tiers); half-step = a foot back down on its own print (ACCEPTED); camera
   (PieceHost.frame, bossCamera frameWide cap 1.65) 4/4 on the real engine, planted. FROGS now 33B's (33A archived): (A) APPROVED +
   the seats ARE the giant's prints, a frog hops only when a new print is laid, never sits between prints; respawn keeps the line. SQUASH ON
   MERGE (an 18 MB PNG commit). For 3-3's builder: a stride over ~1/5 of the giant's height reads as crossed sticks.
4. ART-33 session_01FhBbYMwoKfxfqBzMPJGh66 (Opus high), t-art-33. BLOCKED, $0: every Hugging Face call (its create x3, the lead's own
   status call) waits on a human approval nobody answers and is dropped at a worker restart. Everything else is ready (starts, cut
   script with pivots + a body-plate take, catalog rows, contact script): spec 33 takes ~61 GPU-min ~$2.8 under the $9 cap, giant
   first, incl. the eye blink's clean edge and a pale cave frog. ASKED MATT (10:01): an allow rule for the two HF sandbox tools in
   .claude/settings.json (recommended) / he approves by hand / the painting waits. NO ANSWER YET. STOPS at the giant's first takes:
   the lead looks and SHOWS MATT before cutting. When the frog lands, frogLineArt must point at the new sheet and drop its wash.
   Hard stop ~12:41 PM.
12:18 PM: ENG-31FIX acked all six points; it says the 10:34, 10:42 and 11:06 notes (priority 'next') never reached its turns.
:180 FINAL (12:21 PM): the per-stage rule does NOT hold (CHECKED by 31FIX: planFork alternates on index + tries, a retry flips the
parity; 32 of 81 two-fork builds off it; 9-5 has three reversed); not fixed (old stages being replaced; named as an old-generator
fault). The test: both ways >= 8, reversed share <= 60% (today 36/71 = 51%), lone forks reversed <= half (6/15), population printed;
planted both ways (never reversing, always reversing).
LEAD'S RULE FROM NOW: a ruling a lane is blocked on, or a correction, goes with priority 'now'; 'next'/'later' only for FYI.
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
