# DIRECT-55: 5-5 "The Golden Dare"

**Newest: `LOOK-AGAIN.md` (12-22 night, on J7).** What follows is the afternoon level, head `f38cba80b` on `t-direct-55` (J6 `edf69962` merged in). Data only: `src/game/direct/level55.ts`,
its test `directLevel55.test.ts`, `fallEnds.test.ts`, its rows and words. Accepted as a level by the lead (12:39 PM), then the last dare added at
the lead's yes (2:43 PM). Times are ET, 12-22.

## Added after the stop (5:49 PM on, base `4cda5837c`): level head `bda281b0b39a72970343ffe98b6084dde69a0c5b`
Petals over the bare stretch from x 14843: one off the lookout's lip, two up each pot's steam at the height he flies. The bare tree stays bare.
The third pot's and the lift's petals were moved to that height too. 73 petals in all.
- petals.test: 5-5 is no longer named (still red on 5-9, not mine). zones.test green, my test 14 of 14, tsc clean.
- drawcheck 5-5, both ways up: PASS. The real page, Normal: adult sideways 153 s, kid upright 232 s, both to the shrine, no life lost, no page error.
- Not run on it: the lock, frame time, castBots, a full set of stills. The tables below are from `f38cba80b`.

## The level
Pick the golden orchid and that resting place is gone. What he took he can plant again at two wilted posts, where it is worth more.
1. First post on flat bark, two hollows. 2. Pot, baskets over a basin. 3. Second post, two breathing pots, the full leap.
4. Three notes, soft moss, baskets over nothing. 5. Third post with a full leap right behind it, pot, notes, liana, the lamps, a leap onto a
breaking bough, two lianas. 6. Lookout, the bare tree, the first wilted post. 7. Pot, flag, pot out of step, second wilted post, **the crux: two
full leaps in a row with a breaking bough between them**, then **the last dare**: a golden post with no bare post left for its orchid, a breathing pot,
one breaking bough, one more full leap. "They're for somebody." comes once he stands safe on the far side, only if he picked it.
8. Baskets, the tune come back, the glide home, the orchid rows.
Light: gold, dusk by the first leap's flag, lamps from the tree's flag to the door. A drop costs one heart (Easy: nothing) and puts him back at his last rest.

## The numbers (Normal)
Leaps in order: 570, 585 (behind the third post), 580 (breaking bough), 605 and 605 (the crux), 605 (the last dare). Longest flown by ENG-W5H: 640.

| tries lost a play, median, seeds 1-12 | kid | adult | child | middle | expert |
|---|---|---|---|---|---|
| Normal | 0 | 0 | 0.5 | 0 | 1 |
| Easy | 0 | 0 | 1 | 0 | |

Everyone got there, nobody put past. 40 seeds (kid, adult, child): the same, slow child at most 4 tries.
**This is under the page's target (kid 3 to 4, adult 1 to 2).** Earlier counts of kid 1 to 2 came largely from a bot fault at the pots (cured by ENG-W5F,
60ca7f818). The lead's three ways to raise it were tried: the hold changes nothing, half a bough is refused by the steam rule, the pour is the
piece's own. These bots hardly ever miss a leap 5% inside the longest; whether a person does, only a person can say.
Longest at one place: kid 20 s on both settings (bar 25). Slow child once 48 s (Easy). Log: `logs/levelcost-final-human-error.txt`.

## Checked on the level head
| check | result |
|---|---|
| tsc | clean |
| my test, fallEnds, wayside, dotLines | all pass; my test 14 of 14 |
| castBots 1-12, both settings, exact keys and touch, with ENG-W5F's 60ca7f818 beside the head | 108 of 108 on each; fastest 135 s; adult median 153 s Normal, 163 s Easy; two single lives lost (expert and child, one pit each) |
| lock against J6 edf69962, 4 layouts (not 16) | NOT RUN on this head; on `bc057c4bb` against J6a: 101 of 102 stages unchanged, only 5-5 moved |
| stills, every beat, both ways up, 2x | NOT RE-SHOT whole; the last dare is new and looked at (`stills/last-dare-*.jpg`), the other sheets are from before it; their second leap petals now hang elsewhere |
| four plays on the real page | TWO OF FOUR on this head: adult Normal upright (153 s) and kid Easy sideways (231 s) reached the door, no life lost, no rescue, no page error. The other two were stopped; all four passed on `bc057c4bb` |
| drawcheck 5-5, both ways up | NOT RUN on this head; passed on `bc057c4bb` |
| frame time against 4-3 (on b6eb2536, before the last dare; not re-run) | 1.05, 1.16 upright, 1.10 sideways; bar 1.2 |

seedlist does not know 5-5 (a hand-made level is not on it). timecheck could not run: this clone is shallow.

## Open, in order (stopped at the lead's word, 12-22, the week's usage)
1. J6.1 closed with `2930ac673`. Take the level head above first when release B goes on: it carries the petal fix and the 1.4 s hold.
2. On that head: the other two page plays (adult Normal sideways, kid Easy upright), all stills, the lock, drawcheck, the frame time.
3. The lead has not yet judged the last dare's stills by eye, nor said yes to 1.4 s (1.8 is one number away).
4. `w5RealReach` below: look at ENG-W5D's `cf1b6d0bdc` (t-eng-w5d) first; ENG-W5F thinks it may be this. Then ENG-W5E (the pads).
5. `levelCheck.ts:1608` measures a petal's reach with one jump and the leaf, not two: with it cured, each leap can have a third petal in the middle.
6. The crux and the last dare want one real person's tries. The count cannot say how hard they are.
7. ENG-W5C may want adult Normal's median, about 153 s, for `STAGE_SECONDS` '5-5'. Not sent to them yet.

## Red, and not hidden
- `w5RealReach` on 5-5: its search stops at the two notes after the third pot, which every bot walks. ENG-W5F: probably not theirs.
- Tests that look for the old 5-5: list sent to ENG-W5C, who delete `w5Stages.ts`. `bloomRow` planted case, `artUse`: sent to them too.
- The whole unit suite was not run on this head (the lead: once, in the join).

## Left out
- Upright, on the last breaking bough, the far wood is not in view; the first petal is. A full leap is wider than the view.
- "Pokey had picked her orchids. He didn't say for whom." is not laid: a story row can only be Dot or Pokey.
- Five orchid lamps on the last stretch (the lead's offer): left out until their memory cost is known.
- Whether "Don't lick it" still comes after a glide fall was not checked.

## Polish check
- Golden posts stand out, both ways up: `stills/upright-1.jpg`, `sideways-1.jpg` (1b, 3a, 5a). The last dare: `stills/last-dare-*.jpg`.
- Every leap's petals lie on the flight (flown in my test). They used to hang 170 px under it.
- No sawn-off root at a bank's foot any more: 5c, 6d, 7a. The mist hides the narrow pillars' feet.

## Learned (for the next builder)
1. **Put each flag where he LANDS.** Three of mine were flown over; the bots came back 30 s instead of 18.
2. **Never short then long in a basket row, and keep the last gap small.** One held jump clears a basket and falls just short.
3. **Hang a leap's petals on the flight you measured**, and check that a bot picks them up. Mine led to a fall for a whole day.
4. **Before you tune to a count, follow one lost try to its cause.** My crux's "difficulty" was a bot leaving the steam early.
5. **Bots learn a leap after one miss**, so asking for it again costs them nothing.
6. **Measure waits as well as hearts.** 75 s at one pot cost no heart and showed in no count.
7. **A bank with lower ground on its left needs 290 px** or more, or its root wall shows on the far side (pinned in my test).
8. **Check which tool you are holding.** A swallowed patch error, and later a merge that brought an older counter, cost me three measurements.
Rules I propose: 1, 3 and 4 into `level.md`; 3 could be a check (a leap's petal no clean run touches is a fault).
Lessons applied: judge the real screen, check the fact before acting on it, never bend a test to a defect.
