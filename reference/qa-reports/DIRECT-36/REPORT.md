# DIRECT-36: 3-6 "Grandma's Things" ("all ferns look alike"), the whole level as data (report)

**Start 1:44 PM ET (read and plan); GO 2:00 PM by my `date` (the lead's message says 2:02 PM); end @@END@@ (12-10). @@MINUTES@@ min against my 2 h from GO.**
The 2 h ended at 4:00 PM. Checkpoint (c) waited on ENG-36H, the engine line's HUD fix (the lead, 3:09 PM). **Cost:** @@COST@@ (get_session `usage.cost_usd`; it was $4.37 at GO).
**Branch:** t-direct-36, from a8f7e6d27 (ENG-36Z frozen), with ENG-36G merged at d6a4cddeb (2e61b059f)@@MERGE36H@@.
**Level code head @@CODE@@.** The commits after it are this report, its logs and its stills. Every claim is CHECKED by me on that head unless it says otherwise.
Tools are in this folder:
- `shoot36.mjs`: the stills;
- `trace/`: the lead's LEAD-1209 pagebot.mjs and trace.py; says36.mts and traces36.sh are mine;
- `probes/_trace36.ts`: a run's lives, jumps before each, rescues and seconds per beat;
- `probes/_dead36easy.ts`: deadProbe on Easy.

## What it is
- **Files:**
  - src/game/direct/level36.ts (the level);
  - its line in direct/registry.ts;
  - src/game/directLevel36.test.ts (13 tests);
  - 9 rows in dotLinesData.ts (`say.3-6.*`);
  - 3-6's row in stagePlan.ts: goal 5 → 2 with `count: 2`, the lead's ruling A. The words are unchanged; the map reads "...Find 2 of them." The end card still counts "N of 5".
- **World:** 34,950 x 1,600. Floors at LOW 1400, MID 1100 and HIGH 800; the nook shelf is at 500. Cliffs are 300 px, each with a vine 24 px before it (the lamp toy's).
- **Dot's light:** from x 1,550 to the end. The lamp check passes as the level is laid.
- **The words:** Matt's seven (PROPOSED, his answer pending), held verbatim in the test.
  - Line 1 is two cards, his words unchanged (ruling A, 2:32 PM): one card holds 12 words at most (dotLines.test).
  - The second of each pair, and Pokey's "Hold it steady", are laid where Dot's queue first shows them (the lines trace).

| beat | x | what |
|---|---|---|
| 1 the boot-dark doorway | 0-2000 | a lit glade; the dark from 1200; the glowworm 1450; her light from 1550; "I'm holding the light." 1700, then "Not because I'm brave..." 1950 |
| 2 the confession clearing | 2000-5600 | the wrong fern 3200 (crouch: "Nope. That one's just a fern. Probably."); then 4200-5200, five alike, the THIMBLE at 4700 glinting in her light |
| 3 the first fern door | 5600-6900 | the SPECTACLES' door fern 5736; the hollow 5800-6400 is the way on; Pokey "It's a door." 5900; Dot's reply 6750 |
| 4 vines up into the dark | 6900-11500 | cliffs up at 7500 and 8400; ENG-36G's glowing mushrooms 8700-8860 lead to the nook vine 8900; the nook shelf (y 500) holds the BROOCH fern 9150 (secret 1); a step on the high walk with a wrong fern |
| 5 the glowworm pool | 11500-13000 | down to MID; awake glowworms, a shine, a flag, a heart; THE DEW DECOY, a wrong fern 12700 under a sleeping glowworm; "That was just dew. Dew is a liar." 12900 |
| 6 all ferns look alike | 13000-24200 | ledges every 700 px, up 50 and down 50; 16 wrong and rude ferns; Pokey "Hold it steady..." 13900; the first RUDE fern 15000 ("See? Rude. I told you."); the curtain hollow 23000-23600 (the fern toy's), mouth facing back behind the curtain 23662, the LOCKET 23260 (secret 2) |
| 7 the root bridge | 24200-25200 | a required root over 900 px of soft water (Normal 190 up, Easy 170: 3-4's numbers) |
| 8 the crumbling climb | 25200-29700 | the crumble taught over solid floor (25500); three runs of three level shelves (the lamp toy's), a pillar between runs, a dip under each (Normal 90 px, Easy 50); a vine up the cliff; on the landing the toy's 110 px pit, its rims glowing, soft moss under it (Easy: a floor) |
| 9 the last fern door | 29700-33350 | down twice; the BUTTON TIN's door fern 31586; the biggest hollow 31650-33350, ENG-36G's grotto wall, the way on |
| 10 out | 33350-34950 | "Some! Of... however many..." 33750; the shrine 34550 |

Also laid:
- **Flags:** 21, every gap 1,500-1,900 px, no exception; one just before the climax.
- **Easy:** a heart 120 px past every flag.
- **Petals:** rows at most 1,600 px apart.
- **Ditches:** 15, 80 px wide and 40 deep, never a hazard. 7 sit at the foot of the ferns run's steps down and 8 on plain walks. The test keeps them clear of every fern, flag, petal and heart.

## The bar (each counts line copied from its log)
@@BAR@@

## What changed from the plan, and why (each forced by a run, CHECKED)
1. **The crumbling climb.**
   - Rising shelves over water drowned the kid and the adult; runs of 4 drowned child 104 times in 8 runs.
   - Now the lamp toy's own form: crumbles over dips. Crumbles were never proven over water.
2. **The landing pit.**
   - Every life lost (child 22, middle 12, expert 7, kid 2) was there. Each was a jump from 15-50 px short of the lip that fell short (`logs/pit-deaths-before.txt`).
   - 110 px is ~80% of a jump: it fails the over-water rule and STAGE-RULES.md:362. Soft moss under it now; 0 lives in every tier.
3. **Length.**
   - The first lay ran a quick 105 s. It grew to 37,500 px, then 2,550 px of plain walk was trimmed (the lead, 3:01 PM).
   - The root bridge grew to 900 px, play rather than walking.
4. **Easy's dip.** The first one ran into the cliff and stranded the middle bot. Each dip now has solid ground at both ends.
5. **The goal is 2** (ruling A): the exit is never locked.

## Rough, named
- **Pace.** The quick median is 153.3 s on Normal and 150.9 s on Easy: over the 2:20 floor, at the bottom of the lead's 2:35-2:45 aim (2:34 and 2:31).
- **The secrets.** No bot takes either of the two (the brooch's nook, the locket's hollow), so the castBots finds are the 3 path things in every tier. The secrets are proven only by the stills (04b, 06d) and the level check (reachable).
- **Child Normal.** 430 s against 286 s on Easy. It is the same 1.3-1.5x in every beat (logs/child-time-per-beat.txt): the bot's Normal profile, as on 3-5 (467/344). It is not the dips: 0 soft falls, 0 loops.
- **deadTime (inspector).** The longest quiet stretch was 3.8 s both ways before the trim. Normal's total (91 s) is over the probe's 36 s budget. The lead ruled the probe is not World 3's bar (it does not count crouches or glowworm waits).
- **Ditch scenery.** World 3's ground flora draws tiny bones on some floors, one ditch included. It is not laid by me; the lead says leave it.
- **The landing's pit** is no danger now (soft moss on Normal, a floor on Easy). The climax's crumbles fall into dips. 3-6 costs no life on either setting, as the lead accepted.
- **The trace runs.** These are the adult on Normal upright and the kid on Easy sideways; the others are not traced.
- **Three later cards** are laid where Dot's queue first shows them, not at the moment the lines belong to: lamp2 2100, door Dot 6950, Pokey 14300. The words are unchanged.

## Learned (what would have made this level faster)
1. **Run the lines against dotLines.test before laying them.** Matt's line 1 was 13 words against the 12-word cap. One `npx tsx --test src/game/dotLines.test.ts` right after adding the rows would have shown it in a second.
2. **Read the lamp's rule (dark.ts lampLightsRim: a landing at most 40 px under the rim) before choosing step heights.** All my 50 px steps and dips, and the toy's 55 px stair, failed it. castBots' PASS line does not read dark.unlit, so it hid this. Sum the rows' dark.unlit on every run.
3. **Never edit the working tree while a page run (vite dev) reads it.** One round of stills and traces ran on mixed files and had to be thrown away. Run page tools from a frozen worktree (`git worktree add`), as I did from then on.
4. **Measure the second-card lag before laying a pair.** Dot's queue keeps 3-7 s between cards, so a pair 60 px apart shows its second card 600+ px on. Lay a reply where the queue shows it: about 400 px on at a walk.
5. **Over water, only what the toy proved.** Crumbles were proven over dips, never over water; the toy's pit had no water under it. Both drowned the bots here. Copy the toy's ground, not just its shelves.
6. **Trim against flag gaps.** Every interior cut shortens one flag gap; pick cut windows inside a gap of 1,800+.
