# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sat 12-05, updated 3:14 PM ET.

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
1. ENG-31FIX session_01FhBbYKVf8wC2jm4FSrEPUA (Fable high). CODE DONE 3:03 PM: tip d9edd9857 (lead read all 3 commits): 73facf419
   ratedDraws on the manifest, 4da270b5f declared on kitLib31 alone (3-2's draft rolls as before D), d9edd9857 finishProbe.test's green
   roll found by its property (seed 3; plant pin 7 gives the 3 reds back). REPORTED: 1-1 --check PASS 161, lock cmp-identical to
   bcc1e31dc, w3Level batch 53/53, brick/row files 30/30, finishProbe 7/7, CI's tools tests 61/61. REL MERGED d9edd9857 (3634a81cb).
   Report at 90f377975. Last: its 3-1 --check (f4b9b3b9b, 2 h in: 0 of 100 refused, every listed roll has its climb down). STOP 4:15.
2. ENG-33B session_01FhBbYKcSSPbNvsR8HNF3DJ (Fable high), t-eng-draw31 3258bec99 (lead read the diff). Layouts 0-7 PASS (4 and 6 too),
   plant 1 (no ring) red as it should be; glows same picture (max 6 of 255); the ring has no pixel proof (two runs never match; paintTile
   untouched: ACCEPTED as said). groundSeams test rewritten to the rule + a new RING test with its plant. RULED 3:14: finish layouts 8-10
   + plant 3, hash ~3:35; GitHub runs the gate drawcheck and the importers. stumps.test: inherited red in a file no workflow runs (the
   lead first said GitHub runs it: WRONG, corrected 3:16).
3. ENG-COV31 DONE, ARCHIVED 2:59 PM (Fable high, 2:33-2:59 PM; $8.95 at its 2:50 result line, later turns not read). t-eng-cov31
   97d190d5c (code 5547b346c): darkChannel (dark stops on dark.ts's reaction + stop, clock-lit rims) and sporeChallenges in score.ts;
   rows for zone:dark, beat:dark rims, zone:spore, move:creep. coveragecheck PASS (19 stages, 34 pieces), meter tests 68/68, the other
   18 stages' 108 readings byte-identical (REPORTED; lead read the diff + the scores log). REL merged b3cf23859 (CHECKED by REL: PASS on
   the merged tree); tip 97d190d5c to merge. FOUND, for a later ruling: creep + ocelot unpriced the day 3-2's draft is listed; no bot
   waits a spore cloud out; Easy reads harder than Normal at a puff-lit rim (2.32 vs 1.97 bits, the 1.6 s Easy read).
4. REL-31 session_01FhBbYMz5jhQ7sbzjuEERcL (Opus xhigh). PUSHED 3:06 PM head 3634a81cb (31FIX d9edd9857 + COV31 2272fbece + What's New
   + timecheck/paintcheck/gates.yml `!cancelled()` + candidate.yml on release-* and t-*). Run 47563445020 (head_sha CHECKED by REL): gates
   steps tsc .. coveragecheck, roadmapcheck, timecheck ALL green; clipcheck, kbdcheck running. Local on 3634a81cb: build:store PASS,
   paintcheck 2/3 PASS. 47558867538 ENDED: seedlists (5) CUT at 45 min with 3-1's list 35.3 min in (a time cut, not a result).
   RULED 3:09 (a)+(b): registrycheck shards by measured CI minutes (3-1 alone in shard 1 of 6) + seedlists timeout 45 -> 90 (a time cap;
   every seed still checked); committed locally, pushed WITH 33B's hash (~3:35) as one push. Found: split 3-1's one list check (later).
   What's New 8 lines APPROVED; step 2 movers ACCEPTED (2-6 stills opened by the lead). Report rides in the freeze commit.
ART-33 archived 2:33 PM ($5.41): painting held until 3-1 and 3-2 are out (the HF allow rule needs Matt's own words).

GITHUB RUN 47558867538 (c5018680a) ENDED failure: tests 1-6 '644/643/0', '893/892/0', '857/856/0', '733/733/0', '820/819/1' (C beat:
fixed), '808/808/0'; drawcheck green; gates (coveragecheck: fixed), seedlists 1 (1-1: fixed), paintcheck 0+2 (fixed), rolled
(finishProbe: fixed), seedlists 5 (time cut: re-sharded). Every red has a fix merged or committed. Next run: one push ~3:35.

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
