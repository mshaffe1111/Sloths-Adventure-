# ENG-LURE (R-165.502, R-165.527, R-165.595): REPORT, box 4 (written Sat 11/28 1:31 PM ET; branch t-eng-lure-wip-d, NOT t-eng-w3)
Boxes 1-3: `git show c79f6f098:reference/qa-reports/ENG-LURE/REPORT.md` (out of this file: the 60-line rule). Diff: `node keydiff.mjs base cand`.

## EXACT NEXT STEP (box 5 starts here)
`git fetch origin t-eng-lure-wip-d t-eng-w3 && git checkout -B t-eng-lure-wip-d origin/t-eng-lure-wip-d`; `npm ci --legacy-peer-deps`
(background). ReadNotifications FIRST. Reply to the lead at session_id '@parent' only (the lead's ruling, box 4).
1. THE LOCKS: DONE (below): 0 moved, so no castBots and no seed list. HEAD merges t-eng-w3 44e0bbbdb by hash (9a8c9c2de, no conflicts,
   tsc 0); `git diff --stat 4f49571e0 44e0bbbdb -- src ':!src/**/*.test.ts'` is EMPTY, so both locks hold for the head; box 3's base
   JSON (t-eng-lure-wip-c f5d57807) is byte-identical to box 4's (two containers, one answer). Read darkBots +
   lureBots on the merge from box 4's last message; if absent, UNRUN: re-run them first. Then freeze, the lead's 6 shards, the gates.
2. baitAndClimb (NOT started): the spec is 3-3.md's beat that names it (not on this branch: find it with `git log --all --oneline --
   '*3-3.md'`). It needs a second toy section in lureHarness.ts: the ocelot's round under a climb (a vine), the stone off the round's far
   end. Skill in firsttimer.ts ringPlan's family: ring, then up the climb while the called animal is drawn (s.drawn) off its round.
   Toy RED with SKILLS.baitAndClimb off, GREEN on, in lureBots.test.ts beside RING TO CALL.
3. EASY: DONE in box 4 (below) but for one trace: middle Easy clears with NO ring (its ocelot walks into the patch on its own round at
   88.83 s): trace two runs, then add `rang` to the Easy test's check. Then the stills (ruling 5), the gates, the landing.

## Done-items (box 4)
- SKILLS.ringToCall, firsttimer.ts `ringPlan` (called beside castPlan): a stone of cast.sounds on his ground, ahead <= 260 px, whose
  animal (picked by its ROUND, not where it stands now: on the toy it stands 719 px off at its far end, past NOISE.bellHear 680)
  fears a lure post on the stone's far side. He walks into the stone's reach, holds back while the animal is on his side of it, and
  rings with a punch when he sees the patch's cloud come in (zoneEffect >= DROWSY_MIN, within 0.9 s, after his hesitation) and the
  animal can hear it; then stands until it is cleared or home at rest (12 s cap). Any stage by its data; a humming stone is never a goal.
- Toy: lureBots.test.ts "RING TO CALL" on lureHarness built() (3-2's draft row, seed from built()), played through firstTimer in the
  real engine with the row's kit swapped for the toy's for the run (withTestStage and withFixtureConfig both refuse a listed row).
  Skill ON (adult Normal): rang, ocelot cleared 107.90 s, he passed its round 111.43 s, 0 hits. PLANT skill OFF: no ring, no clear
  (RED as the plant, in the same test). File: 2/2 in 12.5 s. tsc 0. generalitycheck PASS 26/26. Commits a6f759d41, ba817402c.
- THE KID (lead's ruling, 0c5eba005): a thumb with no holdQ (kid AND adult) tries to stand first; once carried past the stone he backs
  off a run-up, rings on the move as the cloud is in, then backs off until the call ends. lureBots "every tier": clear (cleared before he
  passes its round, 0 hits) child, kid, adult, middle, expert = 5/5 on Normal; PLANT skill off: 0/5 ring or clear.
- EASY (lead's ruling): callRun reads the toy off the Easy build (13695; Normal 13749). Child Easy traced: a hop carried him over the
  stone (airborne 13342-13789), so a stone up to 200 px behind stays his goal. Easy 5/5 clear (child, kid, adult, expert ring; middle
  clears unrung); PLANT off: 0/5 ring. lureBots 4/4, tsc 0.
- LOCKS: base 4f49571e0 (1:30-1:43 PM ET) and candidate c79f6f098 (1:19-1:31 PM ET), 3264 builds of 102 stages each, 0 errors: key sets
  equal, 0 stages moved, the files BYTE-IDENTICAL (keydiff.mjs; it names a planted 3-3 change). The drafts' purge count shows in w3Level.
## Polish check
- No stills this box (ruling 5 not reached): the call has not been looked at on a phone. NOT done, named.

## Pushback
- none (the Easy 'no toy' I first suspected was my harness reading Normal's positions on an Easy run; fixed, Unresolved has the numbers).

## Suggestions
- A `playRow(row, kit)` helper in listed.ts for bot toys on a listed row (today: LISTED[row].kit swapped in a try/finally).
## Unresolved
- Middle Easy clears with no ring (step 3). One roll per setting only (built()'s seed); more rolls need built() to search per setting.
- baitAndClimb, the stills, castBots, the CI tool line, tierBots, the 6 shards, the landing: NOT done.
## Method update
- methods/level.md bot-toy pattern: a toy on a listed draft row plays through firstTimer with the row's kit swapped; pick a skill's
  target by its ROUND, never by where it stands this frame (the animal walks out of the ring's reach at its round's far end).

## Lessons applied
D57 (ReadNotifications at each push: the lead's base-lock ruling followed at once), D59 (both locks in the background, none waited on
in the foreground), D128/D30 (stamps from date), D134 (pushed before the line), law 3 (the tier miss traced by printing what the bot
saw, not guessed: two ocelots, the toy's 719 px off), law 22 (the kid's miss named, not routed round).

## Learned
- A bot skill's target is chosen by its patrol, then timed by its position: choosing by position failed 3 of 5 tiers silently.
## Turnover note
- reference/handoffs/engine-core.md is rewritten at the landing box (not this WIP box); this REPORT carries the open items.
