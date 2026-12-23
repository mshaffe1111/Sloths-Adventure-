# ENG-W6CLAW: under a root, back on top, round its end, from one to the next

## The afternoon and evening of 12-23, newest first
Take the hashes, never the branch: t-eng-stepfoot's own tree is World 7's toy.

| Hash | What | Picture | Checked |
|---|---|---|---|
| 7116f0a10 (on ENG-W6A's e66184f62) | The moss on a great trunk is tufts, not a stack of lobes, and in a dark hour it is green and no paler than the bark: in 6-9 it was a gray plume (READ-2). A test holds the tones for every hour | `moss-on-the-trunks.jpg` | tsc, generality, 37 clawRoot tests. Seen: 6-9 upright, 6-2 upright. Drawcheck, lock and whole suite NOT RUN on it: one baked picture changed, not how often it is stamped |
| 7ebdf1992 (two commits on 112f92b07) | The sea bed's sand and the murk over it stop at the bank's painted rock: the soft gray smear on the roots is gone. `tools/engine/sandCuts.ts` now names any end that lies on rock, with a plant in `sandCuts.test.ts` | `sand-stops-at-the-rock.jpg` | tsc, generality, drawcheck 12 of 12, the four sand and water test files. The smear check on 6-1 to 6-8 as their branches stood at 6:12 PM: none. Seen: 6-6, 6-4 (sea in and out), 6-1, 6-2. Lock and whole suite NOT RUN |
| 5f4a24443 | The great trunks lean, with a hollow, broken boughs, moss and knots; a root's end curls a toe where it was cut square | `trunks-before-and-after.jpg` | 113 tests, drawcheck 12 of 12. Seen on 6-2 only |
| 58dc3bb1f | The same trunks at about half the cost: 6-2's frame beside one 20.4 to 16.5 ms and 21.3 to 17.5 | same picture as before | 78 tests, lock 102 of 102, drawcheck 12 of 12 |
| 76ae6ae97 | No strip of sand ends on a ruled line; the mud laps on over the sand's foot | `sand-no-ruled-cuts.jpg` | 102 tests, lock, drawcheck 12 of 12 twice |

Known, not cured (SCOUT-W6, 6-9 on Easy, x 5,630 and 17,454): where a floor steps down 12 to 18 px the shade under the higher turf ends on a faint upright line about 40 px deep. It is the shared ground painter's (`protoArt.ts`), so every world's low steps have it; a cure needs its own before-and-after round over the shipped levels. Picture: t-w6-scout, `reference/qa-reports/DIRECT-69/stills/easy-small-steps-close.jpg`.

Rough, and known: under the gray a gap of 2 to 5 px of murk stands between the sand and the rock; it reads as shade. 6-3, 6-5 and 6-7 were read by the check and not looked at.


STATE: FROZEN at 86f9e3bbf0e5f2358e6f47012dc3052e316134b8, moves 1 to 4 (the commits after it are this report and its logs only). The look accepted by
the lead at 11:03 AM ET, 12-23.
Base 9dc08cb3: the World 5 join 77d35594 with t-eng-w6a 04b98392 merged in. Published on t-eng-stepfoot (this session pushes nowhere else).

WHAT IT IS: src/game/clawRoot.ts (the rules, pure), engine.ts clawMove (he is `hanging` all the while), clawReach.ts (the level check's flights),
pieces/clawRootPiece.ts (a code-drawn stand-in), direct/clawRootHarness.ts (toy 6-65), tools/inspect/clawSkill.ts (the bots),
tools/difficulty/clawHand.ts (the shared hand). A level's page: LEVEL-BUILDER.md.

| bar | result | log |
|---|---|---|
| src/game/clawRoot.test.ts, clawRootPlay.test.ts | 23 of 23, both settings, clear and gray | |
| planted: the arriving thumb drops him | red | |
| planted: the same root takes him back | red | |
| planted: the root's top runs on under its tree | red (the Easy bug below) | |
| planted: Dot's line stays as he hangs | red | |
| the five bots, plain input and touch | 27 of 27 and 27 of 27 | logs/bots-fake.txt, bots-touch.txt |
| the bots with the skill off | 0 of 9 | logs/bots-control-noclaw.txt |
| the shared hand | LEVEL-BUILDER.md, at the top | logs/hand-normal.txt, hand-easy.txt |
| lock, 16 layouts, against 9dc08cb3 | 86f9e3bb: 102 of 102 stages unchanged, 3264 builds, 0 moved (f43fb267 and d9f7a47c the same) | logs/lock16-*.txt |
| drawcheck, alone: the toy, 6-5, 1-4, 4-1, 5-5, both shapes | played 10 of 10 asked, PASS (229 s); not the gate's whole list | logs/drawcheck-86f9e3bb.txt |
| tsc, generalitycheck | clean, PASS | |

STILLS: stills/moves-1-2-*.jpg, moves-3-4-*.jpg, upright and sideways, looked at.

THE MERGE's one conflict (engine.ts, the walls): both lines kept. The narrow top's is covered by w5NarrowTop.test.ts (red without it). The open
water's changes nothing I could find: 256 set swims and 26,628 random swum frames came out the same without it, so it has no test.

ROUGH
- His turn is the double jump's tuck, and the tucked toes are ENG-W6A's stand-in: neither is a drawing of its own.
- The leaf is shut at a catch on a marked root only. On an ordinary rope it still counts as open after the catch, as it is live: changing that changes
  how live levels play, and the lock compares what is laid, not how it plays, so it could not have shown it safe.
- The level check flies no second jump to or from an underside, so it may refuse a place a double jump would reach.

FOUND, NOT MINE: `passX` takes a line away only once he stands on the ground past its spot. Any line about something he does while hanging stays up.

LEARNED
- A floor laid on under something solid is a way into it: the kinder landings of Easy find it. Lay floors only where he can stand.
- When three different hands miss the same number, the measuring is broken, not the thumb: every second try began still hanging from the last.
- Wait for a check before the commit it guards: once I published with the bots at 0 of 27.
- Look for an existing file before writing one: `clawHarness.ts` was World 4's.

## A ROOT IN MID-CLIMB (written 11:39 AM ET, 12-23)
New: `grows` on a root and `stiltRoots` in a beat (LEVEL-BUILDER.md). 26 of 26 Claw tests (3 new, on the real engine). The five bots on toy 6-66: 108 of 108 plain, 108 of
108 touch (logs/bots-midclimb-*.txt); skill off, 52 of 108 reached the end and 3 of 108 cleanly. Planted: "any end counts as fastened" turns the refusal test red.
Stills looked at: mid-climb-glide-*, mid-climb-storeys-*, and stilt-foot-water-and-wall-sideways (a stilt on ground, in clear, in gray, and a root out of a cliff: laid for
the picture only, on no toy).
Rough: code-drawn, like the rest of the Claw. A stilt's foot spreads about 80 px each way: near a bank's edge its toes hang over.
Lock, 16 layouts, b7955e15c against 9dc08cb3: 102 of 102 stages unchanged, 3264 builds, 0 moved (logs/lock16-b7955e15-vs-9dc08cb3.txt).
Found, not mine: toy 6-63, the kid bot, Easy, seed 7 fails here and on 86f9e3bbf alike (one rescue, at x 4179).

## THE TREE AND ITS ROOT ARE ONE BODY, AND NO SPIKES IN THE SKY (12-23)
Drawing only: one file, pieces/clawRootPiece.ts. A tree's foot runs out into the root both ways over about its own width, its bark's lines turning into the root's; the root
is up to 9 px thicker under a tree. The spikes the lead saw in 6-2 were stumps 300 px tall: over 200 px a stump is now drawn as a tree, out of the picture; under it, broken
off with pale wood on top. Before and after: stills/one-body-before-after-*.jpg (stumps laid for the picture only; no toy has them). moves-1-2-* and moves-3-4-* shot again.
A tall stump's wood now goes as high as its picture: into the first floor over it, or to the top a trunk has (y -600). Never through a storey.

## THE LEVEL CHECK AND THE BOTS, FOR 6-8 (12-23)
- A chain of lianas is read on hand-made stages, right and left (levelCheck.ts 3a); a wall across the whole leap shuts it, a lower one is not looked at. lianaChainDirect.test.ts, 8 tests.
- A second jump to and from an underside (clawReach.ts), held against the engine at 30 places. A bot still never does one to an underside, and tools/inspect/route.ts does not ask it to.
- Off a swinging liana to a root (lianaRoots; the bots' `swing` in clawSkill.ts). 216 of 216 home on 6-67 and 6-68, 206 cleanly; skill off, 25 of 72.
- Stilts over a tide stood on its highest mark, so 6-8's ended in the air (DIRECT-68 saw it): now they ask the water where it stands.
- A tree that goes up into a storey is drawn behind it: stills/tree-into-a-storey-both.jpg (laid for the picture; no toy has it).
- On the brushstroke every part of the Claw is in ink where he has not been, stilts too: stills/stilt-in-ink-both.jpg (a stilt, a tree and a tide laid on toy 6-83 for the picture only).
  Its last hand's breadth in gray water too: stills/stilt-foot-in-ink-both.jpg. Rough: a leg in CLEAR water stays in colour on bare paper.

## THE WHOLE ROUND ON 209b79f76 (12-23)
- Lock, 16 layouts, against 9dc08cb3: 102 of 102 stages unchanged, 3264 builds, 0 moved (logs/lock16-209b79f7-vs-9dc08cb3.txt).
- Drawcheck, alone: 6-65, 6-66, 6-67, 6-83, 6-5, 1-4, both shapes, 12 of 12, PASS (logs/drawcheck-209b79f7.txt). Not the gate's whole list, and no toy has a stilt in ink.
- Every toy's bots: 1803 of 1836 home (logs/bots-all-toys-209b79f7.txt). The 33 that failed are on 6-73 (23), 6-74 (8), 6-76 (1) and 6-63 (1, the kid, Easy, seed 7, x 4179), and the same
  toys give the same lines on e87fa94c0 without this work. The Claw's four: 432 of 432.
FOUND, NOT MINE: the ink stamp's flat 40 px squares show as hard bands on tall wood (stills/ink-hard-bands-for-stroke-upright.jpg; strokeArt.ts stampInked).
FOUND, NOT MINE: World 6's thin plank looks sawn along its underside. It is the kit's picture of a whole stump standing on the ground (assets/kits/w6.webp), squashed into a shelf.

## AFTER THAT ROUND (12-23)
- The bots' let-go from a liana: a press that did not take him off was never made again, and the thumb left on Jump climbed him to the liana's top for 20 s (6-8, adult and kid). Now it is
  made again after 0.4 s. On 6-8 itself (899f54320, TIDE_SKILL off): 32 of 32 to the door, nobody lifted on: 26 Normal, 6 Easy. No test of its own: my small copy of the row never showed it.
- A tall stump under another marked root is broken off as high as it was laid: grown into that root it stood where he hangs.

## THE WHOLE ROUND ON d0fd23c00 (12-23)
- Lock 102 of 102 stages unchanged, 0 moved. Drawcheck alone, the same six, both shapes: 12 of 12, PASS. Every toy's bots 1800 of 1836; the 36 are on 6-74 (23), 6-73 (11), 6-72 (1), 6-63 (1),
  line for line the same on World 6's base b91195a24 without this work. Logs: *-d0fd23c0*.txt.
- World 6's thin floors: stills/world6-thin-floor-candidates.jpg, three looks in the real 6-1 and on toy 6-66, drawn by the game (a trial, not in any commit). 6-1 lays the squashed stump about
  20 times; 6-3 has a painted hung board of its own. My pick: the deck planks.

## WORLD 6'S OLD WOOD, AND DOT AWAY (12-23, afternoon; the rows are in WOOD.md)
- 77aa866bd deck planks for every thin floor (stills/world6-deck-planks*.jpg). 6-3 does not change: its thin floors are hung boards with their own painting.
- 03b69649f while Dot is away a find opens without her words (stills/find-while-dot-is-away.jpg). My first version passed its tests and failed on the real screen: a save that never cleared 4-D
  or 5-M, levels added later, counted as standing in World 4. The test had left those two levels out.
- 686778e06, f8a260025 the stilts: no joints, a rope that ends, feet that fade (stills/world6-stilts-*.jpg). 6-5's pictures drawn over 2.5 times too big: 46 before (GitHub's run), 4 after; limit 32.
- 6fa22e17c a post under a sea that has risen over its planks (it was not drawn at all: DIRECT-64 saw it), and the order: pictures, posts, floors (stills/world6-stilts-in-the-sea-6-4.jpg,
  world6-decks-before-arches-6-1.jpg).
- 49877478a the old rope; 06a60e2c1 the wet root; 14ca1f1df a broken walk leaves its own rope (stills/world6-old-rope.jpg, world6-wet-root-6-3.jpg, world6-rope-snaps-6-4.jpg).
- Lock 102 of 102, 0 moved, on 77aa866bd, 03b69649f, 686778e06, 6db2b27b1, 6fa22e17c and 4cfe7c9d5. Drawcheck, six scenarios, 12 of 12, on 77aa866bd, 686778e06, 6fa22e17c and 4cfe7c9d5.
- RED BEFORE ME: artUse.test.ts on World 6's base 769a23259 (World 5 pieces nothing draws). NOT RUN: the whole unit suite.

LEARNED: a green test that filters its own data proves nothing: ask the game's whole list. And look at the thing zoomed in, at its edges and its ends: the post cut off in the air at a bank's
end, and the one cut off under the water, were both in stills I had already called good.
