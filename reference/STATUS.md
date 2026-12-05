# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 2:35 PM ET.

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
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high), t-eng-31fix head bcc1e31dc. DUE 3:15 PM: ONE commit making D's draw
   (min(3, live-1)) a WorldKit manifest field World 3 declares; every other kit builds byte for byte as before D (proof: seedlist 1-1
   and 3-1 --check, lockall --layouts 4 cmp equal, every list --check, w3Tower). Then REPORT.md and STOP by 4:00 PM.
2. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-draw31 from bcc1e31dc: the draw breaches on 3-1 listed layouts 4 and 6
   at the root (ground-chunk prepaint, the glow fix fdfc2bf64 brought over, glitter picked by size). Hash by 4:30 PM, stop 5:00 PM.
3. ENG-COV31 session_01FhBbYJn7ZyC6uGoi6WDpyR (Fable high, GO 2:33 PM), t-eng-cov31 from bcc1e31dc: coveragecheck's 10 reds (zone:dark
   priced from its rule, a channel, a bot, rows for zone:dark, beat:dark rims, move:creep; 8 old since 0721eec5e, 2 from 31FIX). Size:
   MEDIUM (one channel + rows; the gate and the pattern exist). Plan 3:15 PM, hash by 4:45 PM, stop 5:15 PM.
4. REL-31 session_01FhBbYMz5jhQ7sbzjuEERcL (Opus xhigh), release-0.10.6 head c5018680a (pushed; candidate.yml on it). Merges 31FIX,
   33B and COV31 by hash --no-ff as the lead sends them. Holding: timecheck fix fbb69af83, the 5 stale paintcheck ids, candidate.yml
   widened to release-* and t-*, gates.yml's check steps `if: !cancelled()` (one red must never hide the next). Pushes when run
   47558867538 ends (a push cancels it). Running now, locally: roadmapcheck, timecheck, clipcheck, kbdcheck (skipped on GitHub).
ART-33 archived 2:33 PM ($5.41): painting held until 3-1 and 3-2 are out (the HF allow rule needs Matt's own words).

GITHUB RUN 47558867538 (c5018680a), read by the lead at 2:35 PM (CHECKED, job logs): test (2) green; seedplan, seedlists 2 and 4,
paintcheck (1) green. RED: gates (coveragecheck FAIL 10: lane 3; the job STOPPED there, so roadmapcheck, timecheck, clipcheck and
kbdcheck never ran: REL runs them locally now), seedlists (1) (1-1 throws 'no section fits node n8 (ketsu)': D, lane 1), paintcheck
(0) and (2) ('1' and '4 fixed ids still listed': REL). Running: tests 1 3 4 5 6, drawcheck, rolled, seedlists 3 and 5.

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
