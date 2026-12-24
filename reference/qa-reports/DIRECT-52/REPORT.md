# DIRECT-52: 5-2 "Manners"

**STATE:** done and handed over. The level to join is d62ff0775 (the crux's climb, the lead's last change, 12-22 1:31 PM ET).
The lead played 9120efe87 and 3ad1fda34 on the built page, both ways, and said yes to it as a preview for Matt; the climb came after that.

## The level
One idea: the chairs creep up when you're not looking; never sit down. `src/game/direct/level52.ts` (the row of beats heads the file).
- The first laugh (inside 15 s): he stops to read the card and the chair he walked past creeps up behind him.
- Beat 3's queue: a sparkling stump just past the three chairs stands him still with his back to them; two queue up behind him.
- The dining room: tables and wooden backs, a seat in every gap. Its first gap takes two jumps; Dot says so, and a moss bed lies under it.
- The turn: petals hang where the chair's wooden back will stand, a stair with no stair in it. Upstairs one chair comes to the edge when he
  is not looking (far back, over plain ground), then one that only bows.
- The crux (79% through, right after its flag): a bough, one that crumbles, an island over the drop; bring a chair, with one up on the ledge
  that comes to the edge the moment he looks back; then off the ledge onto boughs with chairs after him that carry him back.
- The curtain call: four chairs bow in a rhythm before the last one holds out the card.
- The light: dusk to past the middle, then the lamps are lit from the crux's flag to the door.

## Harder on Normal (HARDER.txt), before and after
Plain runs over 700 px, by the list in directLevel52.test.ts ("no straight running"):
- BEFORE (f81f5a8ac): 11 runs, 13,365 of 28,115 px (1265, 770, 888, 996, 1381, 1140, 1020, 880, 923, 923, 3180).
- AFTER: 2, the two named rests: the set table (1265 px, 4.4 s) and the curtain call (1220 px, 4.3 s).
Tries lost a play, levelcost on 891f5d572, Normal, seeds 1-24, median (logs/levelcost-final-normal-1-24.txt): kid 2 (target 2), adult 0 (0 to 1),
child 8 (the lead's bar: 8), middle 5, expert 3. 3 of 120 plays were put past a spot. Most are lost at 8d, off the crux's ledge, 93% through. Easy: 0.
The tool names one plain run more, 1,052 px at x 5405-6465: the sparkling stump and the first cushion are in it, and it counts neither.

What a fall costs: one heart and back on the ledge he left (ENG-W5T's rule); Easy has a floor under every drop and only its ponds put him back.
A toss off the crux's ledge costs time, not a heart: with a gap under that ledge 39 of 40 plays had to be put past it, so its floor runs to the wall.
The brave way: two small boughs up off the backs to the last tabletop, where Pell's note is.

## What changed
- New: `direct/level52.ts`, `directLevel52.test.ts` (24 tests), its line in `direct/registry.ts`, nine rows in `dotLinesData.ts` (say.5-2.*).
- Rows: `stagePlan.ts` (sprint, "Manners"), `pokeyJournal.ts`, `stageClue.ts`, `finds.ts` (w5_note's hint), `stageSheets.ts`, `journalMet.ts`
  (the Butler's card: 5-M alone; `cardMet` still reads a save's own `seen`), `protoStage.ts` STAGE_SECONDS.
- Gone: the old 5-2's plan in `w5Stages.ts`, its lines in `w5Lines.ts`, their two rows in `dotTips.ts`.
- `wayside.ts`: 5-2's "set for two" card at halfway, was at the start (5-2's own first line cut it, and it came back).
- Merged: ENG-W5T 71d5dc0db, ENG-W5C a3fe44a68, ENG-W5JOIN J3 and J4 262b76e18. Cherry-picked: 1c98ac653, 40f45f49e (Say.passX).

## Tests that pinned the old 5-2
- Re-found by property (`w5FindHarness.ts` w5Where, w5Live): cakes, threads and sleepers, the Butler, soft chairs, spiders, flag hearts, dips.
- Raised in place (`raiseStump`): no live stage lays a stump only the second jump climbs any more (w5Fair, w5Order, dotStuckHelp).
- Retired with the thing they tested, for the lead to know: w5Order's "the rules, then the sleeping spiders, then the threads", "before the
  second jump is taught", "the first tall stump after its line", "the second jump's tip and the tall stump's go", "the rules tip names only".
- badges.test: the count before 5-M is 15, was 16 (the Butler).

## The bar, on 891f5d572 (all CHECKED; the list is the lead's, 12-22 12:33 PM ET)
- directLevel52 24 of 24, sayPass 2 of 2; tsc; the level check and the petal check on both settings.
- The shared lists (finds, journal, lines, tips, badges, wayside, the World 5 tests, ciTests and the rest, 26 files): no failure.
- The lock against ENG-W5JOIN J4 262b76e18 (1 layout, both settings): 101 of 102 stages unchanged, only 5-2 moved.
- castBots seeds 1-12, all bots: by keys 106 of 108, by touch 107 of 108. The three: a kid three times off the crumbling bough (x 19655, seed 2 by keys,
  seed 8 by touch), a middle in the moss dell (x 2849, seed 5). No run under 2:00; medians kid 2:45, adult 2:18, child 5:37 on Normal.
- drawcheck, 5-2 both ways: PASS (6.14 screens sideways, 5.80 upright, limit 7.5).
- Four real-page plays (adult Normal and kid Easy, both ways): the door every time, nothing lost, no page error; "set for two" once in each. They
  showed Dot's "You'd be a chair. Forever." dropped when he sits in the first chair; moved on, and heard in a fifth play (kid Easy sideways, 14.5 s).
  The price in that play: "Soft makes you sleepy, Pokey." at the moss dell did not come (he had sat and wiggled free by then).
- The built page's stills, shot once nothing was loading and opened one by one: pics/I-*.jpg (tools/built52.mjs).
AFTER THE JOIN'S FIND (beccb4e22): stageQuality test 17 was red on 5-2, two landings 47 and 50 px wide where 64 is asked. Now 72 and 75. CHECKED on
it: stageQuality 25 of 25, directLevel52 24 of 24, the stage and petal checks; levelcost seeds 1-24, Normal: kid 2, adult 0.5, child 7, middle 6,
expert 3.5, 3 of 120 put past a spot (the log named above is this run's). The cast, page plays, lock and drawcheck were not run again for it.

NOT RUN: the whole unit suite (the lead: once, in the join) and the frame time against 4-3 (not on the lead's last list).

## The last change: a crux a leaf does not solve (d62ff0775)
Played by touch with the double jump and the leaf in hand, the kid lost 0 on 5-2. Normal only, at 8d: the way now goes UP over the drop, from the
bough with two chairs after him to a small bough (92 px) and a long one, 114 px each, 120 px across: more than one jump (108), inside two (151).
A leaf goes only down. The pond at x 18516, where most tries went, is 342 px, was 365. Easy is as it was.
CHECKED: levelcost by touch, leaf in hand, Normal: seeds 1-24 on a43141d8f kid 2, adult 1, slow child 1, 1 play of 72 put past; seeds 1-12 on
d62ff0775 the same, 1 of 36. ENG-WATCH3 counted a43141d8f too: kid 2, adult 1, nobody put past. Without the leaf the kid loses about as many
(52 tries in 24 plays). directLevel52 25 of 25, stageQuality 25 of 25, the stage and petal checks; kid Normal on the page both ways: the
door at 2:46, two hearts lost, no life, no error. Stills pics/J-climb-*.jpg from the built page.
THE LEAD'S WORD (12-22, 1:50 PM ET): a crux may take over half of the tries when its flag is within 10 s (here 8.3 s) and nobody is put past
(here 1 play of 36 on this commit); the climb takes about 80%. Easy's one plain run of 6.8 s (x 10370-11309) stands. It goes into release A.

## Release B only: 5-2 without the note
w5_note is 5-7's in release B (the lead's ruling). On World 5's line B ec13db44c the brave way's last tabletop holds a heart and two petals instead
(`pics/K-brave-prize.jpg`); the lead is asked whether that is the prize. Red on line B with and without this change, so not 5-2's: medalStats 1 and 2,
w5Order 4 and 6, wayside 1. Release A keeps d62ff0775.

"You'd be a chair. Forever." moved from x 2450 to x 3040 (the lead). By ENG-W5E's counter (`logs/lines-said-3040.txt`): up 8 of 8 (was 2), read
whole 7 of 8, every other line as before. The eighth (kid, Normal, sideways, new save) sat down first, so Pokey's line ends at x 3457 and the
"It moved!" lesson at x 4074 cuts Dot's card: 3.5 of its 4 s, in two goes. No place tried from x 2840 to 3990 gave 8 of 8 read whole. On the page
(lessons off): up 8 of 8, 4.6 s or more (`pics/L-chair-forever.jpg`).
Same counter, not changed: "This one takes two. Jump, and jump again." is up 8 of 8 and read whole 0 of 8 (1.5 s): it is taken down once he is across.

Checked with this move: tsc, directLevel52 25/25, dotBox 9/9, dotLines + dotOnTime + dotOnTimeEngine 35/35, the level and petal checks, both settings.
**Open for line B:** (1) ENG-W5C joins a5264ce93 over 5726f04a7: not yet told. (2) stageQuality, wayside and directLevel57 not re-run after the
move (the run was stopped); before it, reds only as on ec13db44c. (3) The lead's word on 7 of 8, and on "This one takes two" (starting it at
the first table would let it be read).

## Owed, and found that is not mine
- A crumbling bough looks exactly like a solid one in World 5 (`pics/fault-crumble-looks-solid.jpg`): ENG-STEPFOOT, J5.
- A real drop looks like a step down (`pics/fault-drop-looks-shallow.jpg`): ENG-LIGHT's gap mist, J5.
- fallPrice.test "10 kid easy" goes red once the old 5-2, which taught the double jump, is gone: ENG-W5T fixed it in cedb3a7b9, J5.
- Sleeping spiders in the live 5-5 have no line of their own until 5-5 is rebuilt (the old 5-2 taught them).

## Learned
- Open the very file you push: two stills went out broken because a second run had written over the good ones.
- A bough whose end meets a lower floor needs a real wall there, or he walks in under it; a pillar 60 px wide lets stray ground art show.
- A gap of about 95 px off a wooden back 30 px wide is far harder than off a table: no run-up. Put the drop after a table.
- A short bank after a high stair is a trap: he lands at its far edge already running. Give a landing 200 px after a 100 px drop.
- An island after a crumbling bough needs its edge near: a running double lands just short of a small one.
- A next floor much lower than the lip reads as "walk down", and the test players walk off. Keep it level or higher where a jump is meant.
- A bough over a low road: at most 220 px up, or the two roads leave each other's screen.
- `RealPlay.stand()` starts every chair stretch again: a test must hop onto a chair's back by thumb.
- To make a child look back, make him stand still first: a find stump past a chairs' stretch does it with no words.
- Proposed for level.md: run `levelcost.ts` from the first draft on (12 s for two bots); it found every bad gap before a still did.
