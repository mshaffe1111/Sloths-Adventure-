# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 2:49 PM ET.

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

## Lanes now (4 of 4). Before 2:35 PM: `reference/archive/status/2026-12-05-afternoon.md` (and -morning, -midday)
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high). Pushed 73facf419 (D's draw as `ratedDraws: 'leaveOne'`): 1-1 --check
   PASS 161, lock cmp-identical to bcc1e31dc (REPORTED). GitHub test (5) then showed D also moved 3-2's DRAFT roll (w3Level.test.ts:152,
   ocelots 1 !== 2; REL CHECKED green on 0721eec5e, red on the merged head): the field sat in w3Manifest, which kitLib31 AND kitLib32 share.
   RULED 2:48: kitLib31's manifest alone. Second commit 4da270b5f (local): w3Level batch, the brick/row files, lock cmp, 1-1 --check,
   then push. 3-1's own files skipped locally (3-1 unchanged; GitHub runs them). DUE 3:30 PM. REL merges the TIP, never 73facf419 alone.
2. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-draw31 3258bec99 pushed (lead read the diff, 2:49 PM: the ground ring
   paints the squares just outside the view with the budget left, taking the oldest far square's room when the cap is full; spore glitter
   from the glow copy nearest its drawn size; the glow fix brought over). Layout 4 and 6 drawcheck PASS (REPORTED, log read by the lead:
   3-1-sky gradients 0.00). 3-1-sky upright drawImageScreens 7.24 of 7.5 before and after (the layout's own). Bar running; ~3:25 PM.
3. ENG-COV31 session_01FhBbYJn7ZyC6uGoi6WDpyR (Fable high), t-eng-cov31 from bcc1e31dc. 2:43 PM it found the red is BIGGER: the meter
   throws at the first unpriced piece, so behind zone:dark stand zone:spore (3-4 clouds a roll) and lights on the puff's clock. Plan
   ACCEPTED: dark stops (deadlineBits from dark.ts's reaction and stop), the spore cloud as a crossing on its own clock (windowBits),
   a clock-lit rim as a wait; bots exist (firsttimer.ts glowWait :5038, the spore patch :5373, drowse :5536). Creep: a row, no channel
   (ruled: stop at the dark; named as the next engine job). Hash 4:45; a slip told by 4:00.
4. REL-31 session_01FhBbYMz5jhQ7sbzjuEERcL (Opus xhigh), release-0.10.6 c5018680a. Local, ready to push when 47558867538 ends: timecheck
   fbb69af83, candidate.yml on release-* + t-* b211cd62f, 5 stale paint ids b9cc3764c (part 0 PASS), gates.yml `!cancelled()` f4a37da38
   (ciTests + chunkGate 8/8). roadmapcheck PASS, timecheck PASS; clipcheck + kbdcheck running (REPORTED). What's New: Dot's climb-down tip
   still met (20+ trunks every listed 3-1 layout, climbDownLesson.test 2/2); every 3-1 layout has spore puffs.
ART-33 archived 2:33 PM ($5.41): painting held until 3-1 and 3-2 are out (the HF allow rule needs Matt's own words).

GITHUB RUN 47558867538 (c5018680a), CHECKED by the lead 2:49 PM: green: test 2, 4; drawcheck; seedplan; seedlists 2, 3, 4; paintcheck 1.
RED: gates (coveragecheck; the job stopped there), seedlists (1) (1-1 throws: D), paintcheck 0 and 2 (stale ids), test (5) (w3Level
3-2 draft: D). Running: test 1, 3, 6, rolled, seedlists 5. Every red has an owner and a time.

MATT 2:15-2:30 PM: "real progress today"; "just make decisions"; "100% urgency ... put expectations out there and meet them"; "scrap
the engine" rather than perfect it; "solve the WHY"; "use Fable 5.2". The lead decides; only "push" is his.
THE WHY (CHECKED today): (1) 3-1 is on the shared level maker, so 3-1 fixes moved other stages (D moved 1-1; the lock builds 4 layouts,
the lists hold 100); (2) the full set ran only at release, ~6 h in one box, so reds came days late, round after round; (3) time went
into polishing the level maker. FIXES: (1) a world's change is its kit's choice; (2) the full set on GitHub in ~1 h on release-* and
t-*, every check reporting every run; (3) no level-maker polishing; new levels built direct, as data (like 3-2).
Rules since this morning: a ruling a lane is blocked on goes with priority 'now'; no helper foreground wait over 4 minutes.

## Promised to Matt (today)
3:15 the 1-1 fix; 4:30 the draw fix; 4:45 the meter fix; ~5:45 the GitHub rerun all green; ~6:30 PM played, link updated, ready for
"push". Next word to Matt: 3:15 PM. MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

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
Sat 2:31 PM: the 2:25-2:33 notes to 31FIX and REL carried '2:32' and '2:33', typed (date read 2:31): logged. Fix: date in the same turn.
