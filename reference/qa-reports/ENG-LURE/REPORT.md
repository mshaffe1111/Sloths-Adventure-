# ENG-LURE (R-165.502, R-165.527, R-165.595): REPORT, box 4 (written Sat 11/28 1:31 PM ET; branch t-eng-lure-wip-d, NOT t-eng-w3)
Boxes 1-3: `git show c79f6f098:reference/qa-reports/ENG-LURE/REPORT.md` (out of this file: the 60-line rule). Diff: `node keydiff.mjs base cand`.

## EXACT NEXT STEP (box 5 starts here)
`git fetch origin t-eng-lure-wip-d t-eng-w3 && git checkout -B t-eng-lure-wip-d origin/t-eng-lure-wip-d`; `npm ci --legacy-peer-deps`
(background). ReadNotifications FIRST. Reply to the lead at session_id '@parent' only (the lead's ruling, box 4).
1. THE LOCKS (lead's ruling: both run in box 4): candidate = c79f6f098 (`cand.json`), base = t-eng-w3 4f49571e0 (`base.json`), both
   `--layouts 16`, frozen worktrees. If they are committed under reference/qa-reports/ENG-LURE/, key-set diff them (every key in one
   and not the other, then every part that differs per key); if not, they are UNRUN (D59): re-run both in the background (7200000).
   The skills touch tools/inspect/firsttimer.ts and a test only, so c79f6f098's lock holds for the frozen head. Trace every moved row
   (rule 28); castBots against MAIN on any SHIPPED stage that moves (D170, D132), its classes to the lead before the freeze.
2. baitAndClimb (NOT started): the spec is 3-3.md's beat that names it (not on this branch: find it with `git log --all --oneline --
   '*3-3.md'`). It needs a second toy section in lureHarness.ts: the ocelot's round under a climb (a vine), the stone off the round's far
   end. Skill in firsttimer.ts ringPlan's family: ring, then up the climb while the called animal is drawn (s.drawn) off its round.
   Toy RED with SKILLS.baitAndClimb off, GREEN on, in lureBots.test.ts beside RING TO CALL.
3. THE KID (lead's ruling: every tier ends at the shrine, level.md row 6): give the no-holdQ thumbs (kid AND adult) the on-the-move ring +
   callWait, plant it (kid RED off, GREEN on), re-run all 5 tiers; then the stills (ruling 5), the gates and the landing (rulings 2, 6).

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
- Tiers on the toy, Normal, skill on / off (clear = cleared before he passes its round, 0 hits): child CLEAR / no; kid NO / no (hit 1
  both ways); adult CLEAR / no; middle CLEAR / no; expert CLEAR / no. Clear rate 4/5 on, 0/5 off. One roll (built() returns one).
- Locks: candidate c79f6f098 DONE 1:19-1:31 PM ET, 3264 builds of 102 stages, 0 errors (lock-cand-c79f6f098.json). Base: below.
## Polish check
- No stills this box (ruling 5 not reached): the call has not been looked at on a phone. NOT done, named.

## Pushback
- Easy: the toy is built on Normal only (built()); all 3 Easy tiers ran but met no toy ocelot event (none rang, 0 hits): the Easy roll
  of the plan may drop the dialled socket. Easy clear rates are not measured; box 5 needs an Easy built() before any Easy claim.

## Suggestions
- A `playRow(row, kit)` helper in listed.ts for bot toys on a listed row (today: LISTED[row].kit swapped in a try/finally).

## Unresolved
- The KID, traced (lead's ask, sent): run 1 (committed): his speed never drops under 129 px/s (FT_KID has NO holdQ: the thumb never
  lets go), so the stand-and-ring never fires; he passes the stone as the cloud goes out; the ocelot (hunt 97.9, tell 98.2) takes a heart
  at x 14475, t 98.6. Run 2 (an on-the-move ring, castPlan's run-up): rang, 0 hits, passed 99.03 while it was drawn (cleared 101.07). He MISSES THE WAIT. FT_ADULT has no holdQ either: that block moved the adult's ring too (explained).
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
