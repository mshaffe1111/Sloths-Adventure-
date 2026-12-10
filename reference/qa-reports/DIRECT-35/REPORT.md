# DIRECT-35: 3-5 "Sleeping Vines", the whole level as data (report)

**Start 5:40 PM ET, end 7:52 PM ET (12-09): 132 min against my 1 h 30 (90 min): **42 min OVER**; the lead moved the hard stop to 8:10 PM for the last fixes** (hard stop 2 h 15, moved by the lead).
**Cost:** get_session for this session gives no cost or usage figure (CHECKED 6:36 PM), so it is **not reported here**.
**Branch:** t-direct-35, from 710135d8e, with t-eng-35 merged at 24fcbbe7e, 426d681e8 and bc9f07dc6 (the frozen pieces).
**Code head 627fbf902.** The commits after it are this report and its logs.
Every claim is CHECKED by me on 627fbf902 unless it says otherwise; older heads are named where a number comes from one. Logs are in `logs/`, stills in `stills/` (2x). The stills tool is `shoot35.mjs`; the lead's page bot is copied to `pagebot.mjs`.

## What it is
- **Files:** src/game/direct/level35.ts (the level), its line in direct/registry.ts, directLevel35.test.ts, and 3-5's row in stageSheets.ts (props2).
- **Text rows:** none added. dotLinesData keeps 3-5's six approved rows (the test holds them), and the name, goal and journal are untouched.
- **Size:** 29,100 px, one floor at y 770.
- **Water:** only beat 7's gap. It is soft: a splash, and back on the near lip.
- **Heads:** six Old Thorn heads, one per stretch between lanterns. Their sleeping loops are 2,000+ px apart, so two are never on one screen.
- **Checkpoints:** 7 lanterns, plus 9 plain flags where the flag test needs them. Every flag is 200+ px off every loop (levelCheck).
- **The words:** Matt's seven, in one table, LINES_35, held verbatim in the test.
- **Spacing:** about 12 s of quick play after the start's dark card and after each line (the lead's ruling C, 6:20 PM).

| beat | x | what |
|---|---|---|
| 1 the last warm hollow | 0-3800 | glowworms awake (one asleep by the border), a flag, nothing hurts (the dark card at the start, then about 12 s of walk); **World 3's keepsake (w3_keepsake) at x 2700, by a fern at 2620** |
| 2 the border | 3800-4600 | the hush line at 3900; Dot at 3950: "Nope. I'll be right here..."; lantern L1 4200 |
| 3 hear it first | 4600-7700 | head 1 drifts in asleep along its rail and comes over curtain C1 (7400) as he reaches it; Dot at 7250: "In the moss! Hold still!" |
| 4 noise brings it | 7700-12400 | L2 8100; a curtain on the way in, another a step before the leaves; leaves 10150-11550, wholly under head 2's loop (10250-11200), with curtains at 10350, 11000 and 11650; Dot on the leaves at 10500: "Don't. Move."; L3 12100 |
| 5 the first chase | 12400-14600 | a watched crossing by a curtain, a curtain a step before the chase (13000), then leaves 13100-13900 across the floor, wholly under head 3's loop (13200-13700); L4 14350, 450 px on; Dot there: "It stops at the light! ...Can we live here?" |
| 6 hollow B | 14600-16400 | a heart, a flag |
| 7 the pebble | 16400-17700 | the pile at 16850, Dot at 16710: "It goes where the noise goes. So give it one."; head 4 asleep right over the 90 px gap (loop 16900-17090); a curtain on its far lip, then a crossing |
| 8 the curtain gallery | 17700-23950 | half A: 12 curtains, 230 px apart, over leaves, under head 5; L5 18500 at the start; L6 21400 between the halves; half B: 10 curtains under head 6 |
| 9 the run home | 23950-24350 | leaves across the floor; L7 at 24350 (Easy: one more curtain halfway) |
| 10 the last lantern | 24350-29100 | head 6 settles behind him; Pokey at 24400; Dot's reply 3,250 px on at 27650; the shrine at 28800, 1,150 px past her reply |

Easy has the same pieces, one more curtain on the run home, and a heart 120 px past every checkpoint (easyMode.test).

Also laid:
- Petal rows of two, at most 1,600 px apart (petals.test).
- Three dark stretches, each with a sleeping glowworm, so the start's card is 3.dark.fallback. Proof: dotTips zoneLine on the built stage, `logs/zone-line-pick.txt`.

## The bar (each counts line copied from its log)
- **tsc:** clean.
- **directLevel35.test:** 8/8 green on 627fbf902. "bots to the shrine: 20/20; the quickest 221.4 s". findsPlaced, levels, petals, easyMode and zones are green with it.
- **castBots 3-5 seeds 1-40, both settings** (`logs/castBots-3-5.txt`):
  - `kid    normal PASS 40/40; under the floor 0; time median 224.3 s (min 220); hits 11 lives 0 (tangle 11)`
  - `kid    easy   PASS 40/40; under the floor 0; time median 233.7 s (min 223.5); hits 0 lives 0 (none)`
  - `adult  normal PASS 40/40; under the floor 0; time median 227.5 s (min 221.4); hits 0 lives 0 (none)`
  - `adult  easy   PASS 40/40; under the floor 0; time median 242.9 s (min 241.4); hits 0 lives 0 (none)`
  - `child  normal PASS 40/40; under the floor 0; time median 467.4 s (min 414.6); hits 37 lives 0 (tangle 37)`
  - `child  easy   PASS 40/40; under the floor 0; time median 343.8 s (min 301.3); hits 0 lives 0 (none)`
  - `middle normal PASS 40/40; under the floor 0; time median 261.8 s (min 241.8); hits 5 lives 0 (tangle 5)`
  - `middle easy   PASS 39/40; under the floor 0; time median 275.5 s (min 259.3); hits 0 lives 0 (none)`, plus `fail 1: shrine rescued x1 (seeds 32)`
  - `expert normal PASS 40/40; under the floor 0; time median 252 s (min 231.6); hits 8 lives 0 (tangle 8)`
  - **Result: 359/360 to the shrine on their own feet, 0 lives in every tier, 0 under the floor.**
  - **Quick median** (kid, adult): Normal 225.9 s (3:46), Easy 238.3 s (3:58). Both are over the 2:20 bar.
  - **Catches** (tangles cost no life):
    - child Normal: 37 in 40 runs, under 1 a run;
    - kid Normal: 11 in 40.
  - **The one rescue: middle Easy seed 32. NOT met: "0 rescues" is 359/360.** It does not reproduce in a single firstTimer run (`_resc35`: shrine at 275 s, 0 rescues; its only put-back is a soft-water splash at the gap at 135 s, x 17019 back to 16860). So I have no WHY for it.
  - **How the rescues came down:**
    - 2413f4448 had 10, 369eb79d6 had 1, and 64f660fe2 (the leaves fix) had 10.
    - Each traced cause was a layout fault in beats 4, 5 and 7, and each was fixed (see "The last fixes").
    - On 627fbf902 the rescued seeds re-run pass.
- **The child on Normal, catches per head** (seeds 1-6, on 038358544): per run 0, 1, 2, 0, 2, 0 (median 0.5, max 2). They fall on heads 2, 4, 5 and 6; none on heads 1 and 3. Lives 0.
- **The lock:**
  - Against the frozen pieces bc9f07dc6 (`logs/lock-vs-bc9f07dc6.txt`), on 627fbf902: `lock: 101/102 stages unchanged`, 3-5 intended, EXIT 0. **Only 3-5 moved.**
  - Against 710135d8e (`logs/lock-vs-710135d8e.txt`), on 2413f4448: the same, `lock: 101/102 stages unchanged`, EXIT 0. Every commit since then changes only level35.ts.
- **drawcheck, 3-5 alone** (`logs/drawcheck-3-5.txt`): `✓ 3-5 port`, `✓ 3-5 land`, `PASS (82 s)`, EXIT 0, on 627fbf902.
- **The lines trace, on the real page** (the lead's pagebot, fresh save, on 038358544; CHECKED BY THE LEAD at 6:31 PM, and the same in my own runs, `logs/pagebot-*.txt`):
  - Every line came on screen within 600 px of its spot, except the curtain line, which waits one card behind the rope lesson (allowed).
  - Dot's reply had only about 1 s before the shrine. Fixed: the shrine is now 1,150 px past her reply.
- **The touched tests** (stageSheets, thread, realPlay, and every file that imports direct/registry, stagePlan or HAND_STAGES; on 433768552, `logs/test-touched.txt`): `# tests 846`, `# pass 838`, `# fail 6`.
  - thread.test and realPlay.test are green.
  - Since then fixed in 3-5's data and green: zones ("3-5 is missing its zones"), easyMode ("a heart at every flag"), and 3-5's preload row.
  - **Owned by REL-0109** (the lead's ruling 6:55 PM; not touched on this branch):
    - stageSheets "foe:oldThorn": the rail head has no sprite sheet, but stageAnims names it as one;
    - stageQuality's fork ratio: the old 3-5 proto's lone fork is gone;
    - w3Puzzles' two old-3-5 awake-vine tests.
  - Two TODO tests (R-165.312, 4-3) were red before and are known.

## The last fixes (the lead, 7:29-7:36 PM)
- **REL-0109's rail floor:** a head wakes only to noise, so a perfect player walked silently under heads 2 and 3. Their leaves now lie wholly under their loops. With the gallery's two, four heads force a stop: about 137 s by REL's model. Head 4's floor stays leaf-free: leaves under it would put the pebble pile on leaves and change the throw puzzle. Only its loop moved (below). No head has a silent spot under it now.
- **findsPlaced:** 3-5 is World 3's keepsake stage. w3_keepsake is laid at x 2700 by a fern (2620), past the dark card's moment. finds.ts's hint text is untouched.
- **Rescues:**
  - Curtains a step before beat 4's and beat 5's leaves. The bots, hunted there, ran 460-780 px back to the only cover on their side of the head. Traced: middle Normal seed 9, child Easy seed 2, child Normal seed 14.
  - Head 4's loop is narrowed over the gap. Asleep at the far side, it never heard the pebble, and the bots waited at the pile until rescued. Traced: kid Easy seeds 5 and 7, adult Easy seed 9.

## The stills (stills/, 2x, 390x844 and 844x390, Normal and Easy)

**Taken on 369eb79d6, NOT the final head.** Since then:
- beats 4 and 5 have more leaves and two more curtains;
- head 4's loop is narrower;
- the warm hollow has the keepsake and its fern.
I did not re-shoot them before my hard stop.
| file | what it shows |
|---|---|
| 01-warm-hollow | glowworms awake |
| 02-border-lantern | the border and L1 |
| 03-asleep-over-curtain | asleep, over him in C1 |
| 04-wary-at-leaves | wary, its eye-light down on him |
| 05a-first-chase | the chase |
| 05b-safe-at-lantern | safe in L4's light |
| 06-hollow-b | hollow B |
| 07-pebble-gap | the pile and the gap |
| 08a-gallery | the gallery |
| 08b-gallery-hidden | hidden in a curtain under the head |
| 09-run-home | the run home |
| 10a-it-settles | it settles |
| 10b-pokey-line | Pokey's line |
| 10c-dot-reply-shrine-in-view | Dot's reply, the shrine in view |
| 11-card | at the shrine |

## Rough, said plainly
- **Dark floor:** past the border the floor reads near-black, worst sideways. That is World 3's dark plus the hush's vignette.
- **Lagging captions in my stills:** in `shoot35.mjs`'s stills, Dot's card often shows an earlier line. The tool teleports him and the guide paces its cards. The real lines trace is the lead's page play (above).
- **The dark card:** Dot says the engine's approved fallback "Too dark? Stand still. The glowworms will wake." at the start. Kept, by the lead's ruling A at 6:00 PM.
- **The rope lesson:** "Flick up by the post to grab on." fires at the first curtain's root on a fresh save. lay.ts has no draw-only anchor. On a save played in order, 3-4's creep roots have taught it already.
- **The pebble line shows twice** in the lead's page play: 93 s, then 102.7 s. WHY, from the guide's rule and not traced frame by frame: a card cut short mid-read is brought back to be read in full (dotGuide.ts:640, backReadMs 90 s). It is not a re-armed hint: the pile has no say, and the line is laid once. In the play it was cut as head 4 woke over the gap.
- **Long:** quick runs are about 3:46 Normal and 3:58 Easy (castBots above). On the page at 83b431809 they were 3:31 and 3:42. That is longer than the 3:00 I estimated, because the bots wait at every listening head. The level is about 29,000 px because of the 12 s line spacing (ruling C).
- **Not built:** the brief's "first catch free on Normal" (no data way; the lead's Q2), and the second pebble use (not needed: Easy is over 2:20).
- **11-card:** the still shows him at the shrine. The result card may not be in frame, depending on when the capture fell.

## Learned (what would have made this level faster)
1. **Measure the line spacing before laying the beats.** The guide keeps 10-12 s between cards, so a level's lines set its length: about 3,250 px of walking per line on open moss. I laid the beats first and re-laid twice. A plan line, "the lines at t = 2.5, 14.5, 26.5...", would have set every x at checkpoint (a).
2. **Run levels.test, easyMode, zones and stageSheets right after the first lay.** They found the 4,200 px flag gap, the Easy hearts, the zone count and the preload row. Each is a one-line fix early, and a re-run of the bots late.
3. **A rail head hears along the floor only (300 px walking, 140 creeping),** so its sleeping loop must sit over the leaves it is to hear. My first draft's head never woke.
4. **Put each head's lanterns before its loop is drawn.** A lantern cuts the rail; a flag must be 200+ px off a loop; checkpoints must be under 2,300 px apart. Those three together decide where every head can sleep.
5. **After any change that alters timing, re-run the full bots before saying done.** The leaves fix for REL's model made earlier beats slower, which moved when the bots reach head 4. That brought back 10 rescues that had been fixed (64f660fe2).

Probes I used are in `probes/` (`_trace35`, `_catch35`, `_resc35`, `_b5`, `_tmap35`; run from src/game/direct/).
