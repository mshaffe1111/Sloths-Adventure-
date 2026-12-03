# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-03 6:54 PM ET.

Rules: `reference/RULES.md`. Marks below: CHECKED = the lead saw it himself; REPORTED = a helper said so.

## Scoreboard
- Levels live on the new maker: World 1 and World 2 except 2-8 (REPORTED by the old handover; the lead has not counted them yet).
- World 3: 0 live. 3-1 in release work since 11-23.
- Hours and dollars per level: no true totals. The last measure is 11-27 (2-6: 37 h / $399; 2-7: 31 h / $393; 2-8: 22 h / $237;
  3-1: 26 h / $259 before its build), and work went on for a week after it. A fresh measure is owed with the first clocked level.

## Promised to Matt
- FRI 12-04 9 AM ET: yes or no on the 1 PM time below.
- FRI 12-04 1 PM ET: release 0.10.6 (3-1) ready for his "push". UNLIKELY (told Matt 6:48 PM): the suite had never been run in
  full on the 3-1 line; shard 1 of 6 alone shows 12 reds (CHECKED: the lead counted them in the pushed log).
- FRI 12-04 noon ET: the World 3 page: which levels can be built from finished pieces, what is missing, the team setup.
- MON 12-07 6 PM ET: the decision point: 3-1 live, World 3's missing-piece list, one level built with the clock on and its real
  hours and cost.
- NOT promised any more: 3-2 on his link Fri 6 PM (told 12-03 6:12 PM); the stump fix on his link tonight (tomorrow morning).

## Lanes (4 at most)
1. ENG-DROP-a session_01FhBbYLz2ymKMLKnT8mGAMu (Opus xhigh; started under the old brief form). Base t-rel-0106-w3scope 519b26859,
   branch t-eng-dropair. A test-flown stage credits a jump down's extra air (pipeline.ts gapFor); real flights at the limit; every
   live level's lock identical or STOP; then 3-1's lock and yield. No list rebuild.
2. READY-31-a session_01FhBbYJZERRfYE8Jp56p4Eh (Opus high). Base release-0.10.6 0721eec5e, branch t-ready-31. The suite's red list;
   the dark-bot tests lay 3-1 as listed; World 3 art at drawn size and 3-1 into the speed check; a before/after pair for the lead.
3. READY-32 session_01FhBbYMrCyMbdduA8uvceYK (t-build-32 40f99065a). Writes 3-2's missing-piece list by 8 PM ET and stops. Fixes nothing.
4. PERCH-e session_01FhBbYM6QhtHnXRguchd4nj. The trunk-top fix 6b0455673 (CHECKED: the lead opened the before/after sheet for
   1-4, 5-8, 3-1, 4-2, 9-1, 10-1). Finishing its checks (463k context, $20.26 at 6:53 PM), then FREEZE. Lands on the engine line Friday morning.
- Idle, not archived: REL-0106 session_01FhBbYMi3aZjUgJfEFzVQDJ (its record says unpushed work; its three heads ARE on the remote,
  CHECKED: release-0.10.6 0721eec5e, t-rel-0106-w3scope 519b26859, t-rel-0106-notes 51860c6bb). About 100 older idle sessions.

## What stands between 3-1 and the live game
- Jump-down gap (lane 1): ENG-DROP-a's shape RULED GO 6:39 PM: one FLOWN table for a single down a drop over 20 px, read by the
  builder's gap check and the judge; gapFor's value untouched; every stage's lock identical. My first bar (credit inside gapFor
  from maxGap) was wrong: it would have moved 1-1 and 1-3 and credited more than he can do on Normal (REPORTED, with flights).
- Speed check (lane 2): R-165.649 was measured at the wrong screen scale; at the check's own measure 3-1's worst is 18 of 32
  (REPORTED). RULED: no resize; 3-1 and 3-1-sky are in limits.json (CHECKED on de0033a02); drawcheck alone still to run.
- The suite on 0721eec5e, shard 1 of 6 (CHECKED in the log): rootBots 356; sporeBots 367-373; towerBeds 377 (draft row, fix
  ruled); w3Sig31t 439; rollGuard 605 ('7 s for a quick player, needs 100' on every sampled 3-1 roll); stageModes 655.
  RULED: let all 6 shards finish; no edits; one table by class OLD-FACT / REAL / UNKNOWN; trace rollGuard and rootBots first.
- darkHarness's 12 pinned roll hashes: RULED removed (a snapshot of a left-behind base; the lock owns roll movement), only if every
  test that plays the toy is green first.
- Then: one release session merges lanes 1 and 2, rebuilds 3-1's layouts once, runs the full set. The lead plays it. Matt pushes.
- In the candidate already: the cave entrance at 3-1's start as a data row (CHECKED: stills, lock part diff 101/102 unchanged),
  What's New 'Down into the dark'; the world scope 'normal-w3' on 519b26859 (REPORTED: the 'flown' miss gone).

## 3-2 is not ready (REPORTED by READY-32, 6:08 PM; its full list due 8 PM)
Engine: an empty second root den on every layout; the pacing tool skips a creep along a root (RULED: it is a beat); a hurting
thing in the teach stretch 6 of 16; Easy lays Normal's 8 ocelots. Kit: the dark shelves strand him 900 px from the way up; a climb
section has no floor (455 px pit). Kid bot 6 of 10 on Normal.

## Next (in order)
1. 3-1 to the live game (above).
2. Friday: every remaining World 3 level through the readiness checks; one list of every missing piece for the world.
3. The engine line (Fable, high) clears that list; World 3 is then READY and frozen.
4. A tool that refuses to start a level whose world is not READY (RULES rule 2).
5. The first clocked level; hours and dollars to Matt.
6. After 0.10.6: take the process checks that guard the old paperwork (roadmapcheck, timecheck) out of CI; move the retired
   files into `reference/archive/`; land this page, RULES.md and the cards on every working line.

## Held, not landed
The wall band trim d581d2576 (breaks listed 3-1 seeds 4 and 7); the intro rise work cca4cf441 (9 false Easy refusals).
4-2's pillar strip and 10-1's post (named for those worlds' own passes).

## The lead's own misses (12-03)
Typed a time before reading the clock (fixed next commit). Three commits outside the commit script. A brief that named a branch
that already existed (corrected by message in two minutes; now: check the name is free before starting a helper).
Showed Matt the 11-27 measure as if it were the total.
