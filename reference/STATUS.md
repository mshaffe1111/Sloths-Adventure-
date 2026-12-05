# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 4:19 PM ET.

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

## Lanes now (2 of 4). Before 2:35 PM: `reference/archive/status/2026-12-05-afternoon.md` (and -morning, -midday)
1. REL-31 session_01FhBbYMz5jhQ7sbzjuEERcL (Opus xhigh). FROZEN HEAD c57fcac6f (release-0.10.6): 31FIX d9edd9857 + COV31 + What's New
   (8 lines APPROVED) + the gates fixes + 33B's draw fix + the minutes-weighted shard plan (3-1 alone in seedlists 1 of 6; cap 45 -> 90,
   every seed still checked). RECORD RUN 47565268323, head_sha c57fcac6f CHECKED by the lead, started 3:25 PM. GREEN by 4:06 PM (REL, from each job's log): gates
   (every step, clipcheck 'PASS (83 known)', kbdcheck PASS), drawcheck, seedplan, paintcheck 0/1/2, seedlists 2-6, ALL 6 TEST SHARDS
   (4,760 tests, 0 fail, 3 todo). Running: rolled, seedlists 1 (3-1 alone; the lead's uncut backup of the same check on his idle box
   since 3:59; REL's local one was CUT at 90 min on a loaded box, not a result). 3-1-sky upright drawImageScreens 6.90 of 7.5 (REL).
   ALL GREEN but seedlists 1 (rolled SUCCESS 43.9 of 60 min). castBots 3-2 PASS, 9 rows, 0 under 120 s (REL). castBots 3-1 (REL,
   CHECKED on 3 trees): 180/180 runs (9 rows x 20 seeds) at the shrine, every harm a pit, none under 2:00; its 0-rescue PASS is 0/20 per row on the frozen head
   AND on Matt's played link 7b07986ea (Normal lives 169 vs 165): the bots do not wait for the glow. ACCEPTED 4:18. funcheck FAIL 22:
   identical on main, World 1 only, in no workflow: ACCEPTED 4:04 as known-red, named in the PR.
   AFTER THE RELEASE (logged, not this release): castBots gets a glow-waiting bot; trace 3-1's 9 new stuck lines (level.md rule 28);
   split 3-1's one list check (its CI time is near the cap). COV31's docs-only 97d190d5c stays OUT (ruled 3:33: nothing touches the frozen head unless
   a red needs a fix). Watch: drawcheck's 3-1-sky upright screens (7.24-7.4 vs the 7.5 limit) and seedlists 1's time.
2. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high): its draw fix is in the head (ring of ground squares + cloud glitter on the
   cached glow). Held until the record run ends (a drawcheck red comes back to it); then archived.
ENG-31FIX and ENG-COV31: DONE and ARCHIVED. ART-33 archived 2:33 PM: painting held until 3-1 and 3-2 are out.

THE LEAD'S PLAY on the frozen head (CHECKED, built page, tools/testlink/tapeplay.mjs): smoke OK; 3-1 Normal layout 0 upright DOOR
REACHED 79.4 s, 0 hearts, 0 lives, drift 0; 3-1 Easy layout 1 sideways DOOR REACHED 94.6 s, 0 hearts, 0 lives, drift 0 (stills sheet
looked at: dark, glows, puffs, Dot's lines, the door). 3-2 (direct level, real key presses on a dev
server of the frozen head), ALL FOUR AT THE EXIT, 0 deaths, 0 page errors: Normal upright 0 hits, Normal sideways 0 hits, Easy
sideways 1 hit, Easy upright 1 hit (stills sheets looked at: crystals, roots, prowlers, the glow, Dot's lines, the door).

FIRST RUN 47558867538 (c5018680a): every red fixed in the frozen head (coveragecheck, 1-1 list, C beat, finishProbe, paintcheck stale
ids, timecheck, seedlists time cut, the 3-1 draw breaches on layouts 4 and 6). Known reds NOT in CI: validate.test/world1.test (12
old), mixer/stumps.test (inherited): named in the PR.

MATT 2:15-2:30 PM: "real progress today"; "just make decisions"; "100% urgency ... put expectations out there and meet them"; "scrap
the engine" rather than perfect it; "solve the WHY"; "use Fable 5.2". The lead decides; only "push" is his.
THE WHY (CHECKED today): (1) 3-1 is on the shared level maker, so 3-1 fixes moved other stages (D moved 1-1; the lock builds 4 layouts,
the lists hold 100); (2) the full set ran only at release, ~6 h in one box, so reds came days late, round after round; (3) time went
into polishing the level maker. FIXES: (1) a world's change is its kit's choice; (2) the full set on GitHub in ~1 h on release-* and
t-*, every check reporting every run; (3) no level-maker polishing; new levels built direct, as data (like 3-2).
Rules since this morning: a ruling a lane is blocked on goes with priority 'now'; no helper foreground wait over 4 minutes.

## Promised to Matt (today)
Said this afternoon: 3:15 the 1-1 fix; 4:30 draw; 4:45 meter; ~5:45 GitHub rerun; ~6:30 ready for "push". Updated since: meter DONE 2:59
(two hours early); draw bar ~3:25; the 1-1 fix grew twice (3-2's draft, finishProbe's seed 7): tip by 3:45; ONE GitHub run ~3:45-4:45;
ready for "push" ~5:15-5:45 PM (told Matt 3:16). MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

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
Sat 2:40-3:16 PM (logged 3:14 PM): several of the lead's notes said '(date)' but carried a time guessed from the turn's clock line, up to two
minutes AHEAD ('3:14 PM' sent at 3:12-3:13; '3:09' at about 3:07). And at 3:14 the lead told 33B GitHub runs mixer/stumps.test: wrong
(outside the globs), corrected 3:16. Fix: a `date` call in the same step as every message that carries a time.
Sat 4:19 PM: the lead told REL and Matt '360/360' castBots runs on 3-1; it is 180/180 (9 bot/setting rows x 20 seeds; REL's
correction). Corrected to Matt the same minute. Fix: count rows x seeds from the table before writing a total.
