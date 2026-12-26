# DIRECT-62: 6-2 "Flat Water", the report

**State (7:18 PM ET, Thu 12-24): the words against the picture, 1 to 8, 10 and the carving are in, for after World 7.** The list: WORDS-AND-PICTURES.md; before and after: words/. READ-1's words are a commit of their own (928271245). What we own and never show: OWNED-NOT-USED.md.

| What | Files |
|---|---|
| the small ones (squirrels, sign, snail, carving, the Queen without her collar) | storySmall.ts, storySmallWho.ts; cast codes SQ SG SN CV QU |
| Dot white with flour | storyFlour.ts; DF |
| tea at four | plate tea-four, made of two paintings of ours (tools/story-delivery/tea_at_four.py) |
| which part of a painting an upright phone shows; a plate's own floor sideways | plateX (story.ts), groundWide (plateData.ts) |

Open: the little table for two (World 5's opener): none owned, waits. Not run: the full suite, a real phone, clipcheck.

The state before it:

**State (5:32 PM ET, Thu 12-24): the story pictures of the other worlds, for after World 7.** World 7's part ended with cf5421108 and is in the freeze.

**Two faults of mine, both told to the lead:** (1) with the gray gate gone, World 7 fell through to World 1's sun shafts: light bars over 22 pictures from d454c52ad to cf5421108. The list has no last case any more, and a test holds it. (2) My tool drew the scenes without the step in which the player gives most of them a painting of their own, so I called things live that nobody sees, and said 30 for World 7 where it is 22. `npx tsx tools/story-delivery/unpainted.ts` counts them as the player does.

| World, without a painting of its own | Pictures | Now |
|---|---|---|
| 4: a white block for a waterfall | 1 (prologue 57) | its own cliffs and falls (stories/worlds-3-and-4-in-the-player.jpg) |
| 3: flat cones, dotted lines | 8 (the horn memory) | its own painting, and 3-4's painted glow threads from the ceiling (storyThreads.ts) |
| 8: a drawn moon, the second in the sky | 83 sideways, 2 upright | out; the painting's own stays, upright it stands big behind the trees (stories/world-8-one-moon.jpg, world-8-all-83.jpg) |
| 9: a drawn volcano | 49 | out; the painting's own stands there upright (stories/thornbark-and-world-9.jpg) |
| 2: a drawn river, bright blue where the words say brown | 39 sideways | out; the painting's own river (stories/worlds-2-and-6-as-they-are-and-a-trial.jpg) |
| 6: drawn sticks for hanging roots, and upright too big | 9 | out; upright the painting at its size (the same picture) |
| 5: webs of straight white lines in the corners; upright, one leaf filled the screen | 11 upright, 24 sideways | out; upright the painting at its size (stories/w5-garden-upright-before-over-after.jpg) |
| 10: upright, bare rock: the castle stood over the top of the screen | 12 | the castle and the moon whole, fitted between the top of the screen and the ground (castleSprites.ts `tall`; stories/w10-castle-upright-before-over-after.jpg). Sideways as it was |
| the ending, "Home was exactly the way they'd left it" and the three after it | 4, both ways | stood in the rain before the General's castle (the hill before it is World 10's, and a place goes on till the next is named). Now World 1 at dusk, on the painting it has; a test holds it (stories/home-upright-before-over-after.jpg) |
| 7: Thornbark's nights, upright | 10 and 2 after the ending | a lighter veil and moonlight, as the storms got on 10-30 |
| all: leaf strands swaying from the top edge (life.ts, code-drawn) | every picture without a painting | none in a story picture any more; the LEVELS of Worlds 1 to 5 and 8 to 10 still have them |

Seen in World 5's own paintings, not mine to mend (ART): in w5-mid.webp the orchid high on the left has lost its top petal to the cutting out, and the crown of its tree fades to nothing; in w5-near.webp a single leaf hangs in the empty sky. The levels show them too.

The state before it:

**State (4:30 PM ET, Thu 12-24): three story pictures of World 7.** The statue (cc862293f) is accepted and with ENG-W6A. The other two wait for the lead's eye, not joined.

| What | Now |
|---|---|
| Pokey asks a statue the way, and none was there | 7-7's standing stone (storyStatue.ts), in the three pictures he speaks to it (7-7/the-statue-said-nothing.jpg) |
| The ending: "all ten chairs were full" over empty ruins | the Golem, his eyes on them, and 7-3's ten friends on their chairs, all looking up at him (storyTen.ts; 7-7/ten-chairs-full.jpg) |
| Upright, every World 7 story picture stood before a flat brown wall | the same painting, cut wrongly: it was fitted to the tall screen, 1,558 high. Now it ends its trees at the top of the screen (storyTall.ts); all 30 before and after: 7-7/upright-before-and-after.jpg |
| Other worlds' story pictures | SEE BELOW: what was written here ("live in the game") was mostly wrong |
| For after World 7 (ART-W6) | the ending cards' straight cut edges: fade some 60 px, the mask made once (storyArt.ts drawEndCard) |

The state before it:

**State (3:59 PM ET, Thu 12-24): SCOUT-W6's sweep for what hangs in the air is answered on f555e80fb** (base t-eng-w6a cce42c3c7).

| What | Now |
|---|---|
| the stone post by the Thorn Gate ended 70 px over the ground | a leafy creeper over the slab's end (hungVine.ts, `Climb.hung`; 7-7/the-gate-creeper.jpg). It begins over his head so that nobody climbs to the gate by accident; what he climbs has not moved. It was the only such post in World 7 |
| the flat gray door frame behind Thornbark | gone, and from every World 7 story picture without a plate of its own: 30 counted, the Golem's farewell and five of the ending's among them (7-7/the-gray-gate-gone.jpg, all 30 before and after, each looked at with its words: none needed a door). OPEN, not mine: the ending's line about the Golem and the ten full chairs stands over empty ruins; and in the middle chapter Pokey asks a statue the way ("The statue said nothing.") and none stands before him. It carried a glowing cross |
| Checks | levels.test.ts whole, 7-7, stones, 7-2, story: 263 green; slotcheck 3,264 builds, 0 slots; lock: only 7-7's own 32 of 3,200 changed; draw check PASS |

The state before it:

**State (2:48 PM ET, Thu 12-24): 7-7 "Heavy Sleeper" is PAINTED, JOINED and in its real place** (the one World 7 tree, t-eng-w6a 22391befc, is in this branch). The lead played it whole on 22283f0c4 and counts it; the four things they asked for after that are in. 6-2 is accepted whole on 882f5717a3b0f21b0e80707795f612c2ddf48ee1.
**Exact next step:** ENG-W6A joins the hash; ENG-BOTS2 reads the pace again. Nothing else is waiting in 7-7's files.

| What the lead asked after playing it | Result |
|---|---|
| Something for the thumb on the long way down (8.0 s on Normal, 9.3 on Easy with nothing to do) | two petals 95 px over the ground: walking under them he has neither, a jump under each has both. ENG-BOTS2's reader: whole on both settings, longest quiet stretch 3.6 s (4 allowed) |
| The card over the bear | It was worse than I had told him: sideways and on a short phone it lay there most of the time. Now 0 of 519 looks on four screen sizes (7-7/the-card-off-the-bear.jpg): the piece names the bear's box and every card keeps off it |
| The last flag behind the pole | 43 px on, clear of it. ENG-W6LEAF's thingsee: all 18 things seen whole, both settings, both ways up (7-7/things-seen.txt) |
| Clip check; trap finder | clip: no new breach (its one stale entry was 7-10's and is gone from the tree). Traps: every place tried, nothing he does not get out of, both settings |
| Does it say "Heavy Sleeper"? | seen on the map's card, the title and the start card, both ways up |

| Checked | On | Result |
|---|---|---|
| Whole road by thumb in the real game | 22283f0c4 | Normal 325 s upright, 336 sideways, 5 hearts, no page error, all three lines read whole. Easy on a343a1533: 335 and 354 |
| The end alone by thumb | 83c72b09d | both ways up, no fault |
| Lock | 22283f0c4 | 3,200 builds, only 7-7's own 32 changed |
| Draw check 7-57; types; generality; every room looked at in paint, both ways up | the head | PASS; clean |
| Tests: 7-7, stones, arms, finds, Dot, petals, reach, levels | the head | 498 green; one red, 7-1's petals |
| Scripted hand | 83c72b09d | 24 of 24, 191 to 211 s |

**NOT RUN:** the full suite on t-direct-62, a real phone, the whole road by thumb since the two new petals (only its end); nobody has listened to it in this lane (ENG-W5T has).
**Waits for Matt:** the carved statues in the soil; the name.

## The last round: its lines, and the shallows in paint (882f5717a)
| What | Result |
|---|---|
| Story lines read whole, a phone's press (logs/lines-882f5717a.txt) | all of them 8 of 8, no word cut. Three more seeds: "just walking" 21 of 24, its three misses 4.8, 5.8 and 5.9 of 6 s |
| Why two were not | on a fresh save "Flick up to hop up or over" cut into the jackfruit's line, and that one stood where "just walking" belongs. The hop is one bank sooner now (a step on the bank after the claws) and the jackfruit's line some steps later, only if the fruit flew |
| Tried and thrown out | "just walking" after the fruit: whole in 8 of 8, and untrue: he sits 600 px or more behind, eating |
| The shallows, the rings, the splash, the jackfruit and its root (ART-W6 a1caac9fa) | in, looked at both ways up (stills/the-shallows-upright.jpg, -sideways.jpg); frame time unchanged (11.3 / 11.2 ms, 18.1 / 18.2) |
| Checks | types; 423 tests around it; 108 of 108 bots, nobody rescued; draw check 6-2, 6-6, 6-9; art check; generality. NOT RUN by me: the full suite |

## The evening round, after READ-1 and SCOUT-W6
| What | Result |
|---|---|
| 105 s of the same trunks and the same cream picture (READ-1) | **And then it got late:** from beat 8's bank on the hour turns from white to honey over 2,880 px, by where he is (`hours`, ENG-LIGHT). Accepted by the lead from the stills. Watched in motion, both ways up, both settings: no jump from one frame to the next inside the passage beyond what a trunk's edge makes anywhere (stills/then-it-got-late-in-motion.jpg). No long shadows |
| Its cost (logs/roadwalk-6-2-late-light.txt, one walk each) | the turning stretch 0.73 of 4-3 upright, 1.01 sideways; the whole level 0.63 and 0.87 |
| Every story line read whole in 7 of 8 plays (SCOUT-W6) | 8 of 8, but "He's just walking" 6 of 8: on Easy, on a save that has never had the first hop lesson, which nobody has by World 6 (logs/lines-ed2c74760.txt). A near passX had cut them |
| "Hang still. Tuck your feet up." | in, the lead's yes: "he" was read as the otter |
| First flag | at 2,280; the longest way between two is 2,296 |
| On ed2c74760 | types clean; 235 tests around it green, one red that is 6-1's flags (levels.test.ts stops there); 108 of 108 bot plays home, quickest 135 s; drawcheck PASS. NOT RUN on it: lock, the full suite |
| Open, not mine | rings on the moss (ENG-W6A); broken root ends in the air (ENG-STEPFOOT) |

## The otter in paint: 419b82468d111dcb0ddf1eb837652bb31fd86692, one commit on ed2c74760
ART-W6's sculpted Marsh Reaver in place of the flat drawing, wherever the V is laid (6-2, 6-6, 6-9), and the spear wherever it comes up. **He sulks for one second after a poke that had nobody**, inside the pause he makes anyway: when he pokes
has not moved (theV.test.ts). Between two pokes in a row and at night he does not. His picture (166 KB) is asked for only as such a stage starts, not with the game as in the patch.
| Check | Result |
|---|---|
| looks up, spear up, sulks: from one whole real play each way (a kid's bot, Normal) | stills/the-otter-in-a-real-play.jpg. Nothing of the roots shows through his face any more (READ-1) |
| gives the fruit back; by night in 6-6 (eyes alone under a root) and 6-9 (his head on the water) | stills/the-otter-gives-and-by-night.jpg: Pokey was set down there, not played |
| frame time with him in the picture, beside the old drawing | upright 12.1 and 12.1 ms, sideways 20.2 and 19.9 |
| types; 106 tests around him; bots 72 of 72; drawcheck 6-2, 6-6, 6-9; artcheck; generality | green; the one red is artUse, eight World 5 pictures that wait for Matt |
| NOT RUN | lock, the full suite |

## The last round
| What | Result |
|---|---|
| Two mends after a28ade248 | Four of Dot's lines were cut short on the real page (1.5 to 3.4 s of 4 to 6): the old line tool did not take a line down at its place. **So every "read whole" below, from before this, was too kind.** Now whole or within 0.2 s, but the jackfruit's in 6 plays of 8, and the gray's on Easy only 1.5 to 3.9 of 4 s (logs/lines-cf2c8004c.txt). And 2 of 13 slow plays on Easy leapt over the last bank and missed the ending: the first great step is 40 px higher, 59 of 59 get it (logs/fed-59-plays.txt) |
| On cf2c8004c | types clean; 195 tests around the level; 108 of 108 bot plays home, 0 helped on, quickest 135 s; drawcheck 6-2 PASS |
| On a28ade248, not run again | lock 3200 builds, only 6-2 moved; generality PASS; the mud in eight places and the new trunks looked at both ways |
| Frame time against 4-3, a28ade248, three runs | **0.71 upright, 0.93 sideways; worst spot 0.86 and 0.78** (logs/frametime-a28ade248.txt) |
| My own test changed | the gray line must be gone before the root he hangs under, "round" (it said before "over" ends, which cut it off) |

## The lead's last points
| He asked | Now |
|---|---|
| never "black water"; not through a whole hang | "The gray doesn't scare me." (his cut, 5:00 PM). Up as he gets up from the inch, gone before he hangs (traced: adult Normal, kid Easy). On Easy it is never up in 2 of 4 plays: the grown bots are past it before its turn |
| the red smear | the old look of the mud; ENG-W6MUD's gray heap comes with the 6 PM base |
| harder by what he must READ | beat 8 ends in three wet roots, each dry in one place only: ahead of him, where he lands, in the middle. The lantern flower stands on it. stills/which-side-is-dry-fb3dcacf5.jpg |
| the letter to 6-7 | out of 6-2. finds.test.ts is RED here until 6-7 (t-direct-56) is merged: its finds.ts moves World 6's note |

**What a child loses, and what is not measured.** Hand-eye bots, Normal, tries lost a run: before, sure 0.25, ordinary 0.50, child 0.83; with two dry-side roots 0.30, 0.50, 1.17, then child 1.39 on a second set (18 plays); with
three, child 1.17 (18 plays). Those differences are noise: `tools/inspect/vSkill.ts` does not know the mud, it only steps aside from the rings, so a root that asks him to read costs a bot nothing. A child who takes no notice of
the V at all loses 56 a run and is helped on (105 times in 18 plays). A real child lies between; only a child can say where. Leaps and hangs (ENG-BOTS2's readings, about 0.2 each) come on top.

**ENG-BOTS2's reading of fb3dcacf5, whole, Normal, 180 late plays, leaps and hangs counted (theirs, not run by me; `whole-levels/6-2-fb3dcacf5.txt` on t-eng-bots2):**
| tries a run | sure | ordinary | child |
|---|---|---|---|
| one who knows the level | 0.4 | 0.5 | **1.7** (1.3 on 5857beed1, before the three roots) |
| of it, the three wet roots | 0.07 | 0 | 0.53 |
| the crux and after | 0.07 | 0.18 | 0.47 |

Reading the wrong side as dry: NOT MEASURED. Their worst case, one who trusts the place he stands on every single time, loses 4.2 on those roots (child). So a child who misreads now and then lies between 1.7 and 5.4; about 2 is a guess.

## Frame time against 4-3 (bar 1.2x): GREEN with the lighter trunks
| | median | worst spot | runs |
|---|---|---|---|
| 9db5a19ae upright | 1.04 | 1.25, at the door | 3 |
| 9db5a19ae sideways | 1.21 | 0.95 | 3 |
| 31d38ee06 with 58dc3bb1f (ENG-STEPFOOT's trunks) upright | **0.96** | 0.80 | 1 |
| the same, sideways | **0.99** | 0.75 | 1 |

No graphics card. The trunks' one draw took 16 to 21 ms of a 40 to 44 ms frame. Three runs again on the 6 PM base.

## The full suite, stopped by the lead's word (bd8516277: 391 of 1,117 files, three red)
| Red | Now |
|---|---|
| artUse | eight World 5 pictures, waits for Matt |
| fallEnds | cured in the level: the two gaps of beat 1 are 90 px, so he falls in and does not catch the root (162b43ccb) |
| flowerReach | the test did not know that he hangs under a marked root; bots took all 12 of the petals it named. Cured by ENG-W6A (1a1382f89), comes at 6 PM. Red here until then |

## READ-2's eight finds
| # | Find | Now |
|---|---|---|
| 1 | hit again where he is put back, x 7,680 | CURED (916b9c396): put back on the last ground the spear does not reach, and nobody hunts until he moves. The level's test holds the lead's law on every wet root, both settings: had, or fallen in, then 40 s with nobody at the glass. The same test is red without the cure |
| 2 | nobody says "hang still" | the lead's line, to everybody, once, a step before the first hang that cannot cost; Pokey's own line only at the poke |
| 3 | the round-the-end lesson was met by nobody | 17 of 17 traced plays fell in at the first root's tip: only 40 px of bare top past its tree. Now 170; 6 of 6 go round the end, and the card is up in 8 of 8, never to a swimmer |
| 4 | a plain walk, x 2,150 to 3,500 | shorter, a step up and two hollows. The slow child still takes about 13 s there, five of them standing and reading |
| 5 | reeds on nothing | gone |
| 6 | the mud reads as a stain | CURED by ENG-W6MUD, comes at 6 PM: one solid gray heap |
| 7 | the arch in the stump | gone |
| 8 | the great trunks are bare pipes upright | WITH ENG-STEPFOOT |

Stills: stills/read2-fixes-e81117e21.jpg. Bots 1-12, all, both settings: 108 of 108, 0 helped on, quickest 129 s (logs/bots-1-12-e81117e21.txt); again on 0d3970eed, 72 of 72. Lock on bd8516277, before these: only 6-2 moved.

## Quick gates on cc9ce3f88, BEFORE READ-2's finds
| Check | Result |
|---|---|
| types; the level's test; data and pickups on both settings | clean; 7 of 7; clean, 90 petals |
| castBots 1-8, touch, all bots and settings | 72 of 72, 0 helped on, quickest 123 s |
| fed, and the fruit given back | 13 of 13 (child Normal, kid Easy) |
| drawcheck, 6-2 alone, both shapes | PASS (logs/drawcheck-cc9ce3f88.txt) |
| generality, registry | PASS |
| lines | every story line whole in 7 or 8 of 8 plays (logs/lines-final.txt) |
| looks, ten places, both shapes | stills/push4-cc9ce3f88.jpg |
| NOT RUN on it | the full suite, the lock, frame time, held-up |

**"Hop. Grab it from underneath."** is said only to one who has not caught a root from below yet. In the traced plays nobody needs it: all had done it at x 537, over clear water, and again at x 7,177. (I first
told the lead the harder place was the first such catch. That was wrong.)

## The orders, and what became of each
| Order | Done | Shown by |
|---|---|---|
| The first fruit in the arc of a hop he must make | Yes. Fed in 13 of 13 of the reader's plays and in 36 of 36 more; the fruit given back in all of them | logs/fed-13-plays.txt, fed-36-plays.txt |
| The low hops cut to half | Yes: 1,760 px to 896. The black-water line moved to after the inch: it stood in the way of "just walking" | logs/lines-final.txt |
| Two of the pale roots different | Yes: beat 7's has a row of petals all along under it; beat 8's is short and he is cross all the way under it, behind the moss arch | stills/orders-1-28pm-upright.jpg |
| One harder place, both lessons together | Yes, at the end of beat 9: down on wet bark, off it, up and still, down again. ENG-BOTS2 on 34d5d8505: child 0.42 there (0.15 before), ordinary 0.05. The lead keeps the full warning | their reading |
| Five lines | Yes, word for word | the level's test |

**Two faults found on the way.** He left for the bank 900 px before giving the fruit back, so the last 450 px of hanging had no spear in them (`gives.ahead`, now set on Normal).
And he gave it only to one who landed within 60 px of the lip: 30 plays of 36, now all (`gives.near`, ENG-W6A's).

## What it is
`src/game/direct/level62.ts`, ten beats, 20,732 px, heights written as px over the water. Test: `src/game/directLevel62.test.ts`. Stills: `tools/engine/d62shoot.mjs` (stands him
anywhere, waits for the V to ring, reach or give). Words: `dotLinesData.ts`, `say.6-2.*`, one row each. Its goal is a sprint now, no longer stealth.

| Beat | He does | Seen nowhere else |
|---|---|---|
| 1 | over, under, round, above clear water | the sunken arch and the fish |
| 2 | springs the jackfruit, hops a hollow | the fruit leaving through the top |
| 3 | dry roots; somebody keeps step | reeds in flat water |
| 4 | steps to the mud half | lantern flowers: where they stand he cannot reach |
| 5 | feeds him, in the arc of a hop; the low road is his | a fruit he flies into |
| 6 | the first root cannot cost (192); the second asks him to be still (172) | nothing but two green eyes |
| 7 | over, round, under | three knobs; a heart on the mud |
| 8 | two pokes in a row; then which side is dry, three times | the old landing's posts and fallen boards |
| 9 | two long roots; when to spend the fruit; then foot, hang, foot | a tree at the very tip of a root |
| 10 | gets the fruit back | great steps out of the swamp |

## The bar (on e2c3a5d09, BEFORE the orders above, unless a line says otherwise)
| Check | Result | Log |
|---|---|---|
| castBots 1-40, touch, both settings | 360 of 360 to the door, 0 helped on, none under 2:00 (quickest 136.7 s) | logs/bots-1-40-touch-e2c3a5d09.txt |
| the level's test | 6 of 6 | |
| tsc | clean | |
| drawcheck, 6-2 alone, both shapes | PASS | logs/drawcheck-e2c3a5d09.txt |
| castBots 1-40, touch, on 2f1dab804: kid, adult, child, middle on Normal, kid and adult on Easy | 240 of 240, 0 helped on, quickest 123 s | logs/bots-1-40-2f1dab804.txt |
| castBots 1-40, touch, Normal, on 3ea44cc52 | 120 of 120, 0 helped on, quickest 139 s | logs/bots-1-40-normal-3ea44cc52.txt |
| lines | heard whole: just walking, the inch, he's counting and excuse me in 8 of 8 plays; the jackfruit's and black water in 6 of 8 | logs/lines-e2c3a5d09.txt |
| lock | 3,200 builds against 5a02e1901: only 6-2 moved | logs/lock-e2c3a5d09.txt |
| generality, registry, what holds this up | EARLIER HEAD 52266913f: PASS, 0 RED of 128 things a setting | |
| unit suite | NOT DONE: stopped early when the level changed; 0 red in the part that ran. Owed on the final head | |

## Difficulty: not proven
The bots miss no rings, so they lose next to nothing. With the ring habit taken away for one 3-second stretch in five (a GUESS), on 6c971a8d7: a first-timer lost 3, 4, 2, 2, 3, 0, 1, 5, 5, 2
tries over ten seeds (target 4), the crux ten put-backs and beat 7 nine; two of the ten were helped on after three deaths in one place. Grown-up (one in ten) 3, 2, 0, 0, 1. Easy 0 or 1.
The shared hand 1.2 (200 goes a hop): every hop it can read has 0 misses, except the child on Normal, about 18 in 100 on beat 4's narrow dry stub. Six places a setting, all by a root or a
rope, are NOT MEASURED: it cannot read hanging yet. It decides (logs/hand-1.2-*).

**The whole level, read by ENG-BOTS2 with a candidate tool (3ea44cc52, Normal; their numbers, not run by me):** who KNOWS what rings mean loses 0.2 (sure), 0.5 (ordinary), about 1.1 (child)
tries a run; hanging is an estimate from the claw's toy. Bots that never react lose 23 to 49 and must be helped. The lead's aim is child 2 to 3, grown-up about 1: under it for one who
knows, and nobody has measured one who is still learning (about 3 is my guess). His call.

## His score
The petal combo pays 50 x the count with no top (src/game/engine.ts:4368), and petals 2.5 s apart keep it alive: 21 petals in beats 2 to 5 make one chain, 13,600 points in 16 s on a bot's
run. The lead: change nothing.

## Rough, plainly
- The mud is a cut-out brown shape: the V's drawing, with ENG-W6MUD.
- The last high bank: about half an upright screen is earth, as before the view moved.
- Who never stops walking may miss "The gray doesn't scare me." (Easy) or the jackfruit's line.

## Owed
Bots with the fake input; seedlist --check; frame time against 4-3 (bar 1.2x); generality, registry and held-up again on the final head; the hand on the claw; the unit suite, lock, drawing and lines on the final head.

## Found, not mine (each reported)
Mended: the V judged no claw root; he gave the fruit back too late; the jump finder took a tree, then a stump, on a root for a gap; Dot's "Jump, then flick up again" after a spear.
Open: the mud's shape. artUse is red on eight World 5 pictures (the lead: not this level's).

## Learned
- The biggest cost was laying before the claw was frozen: each join moved something (a 46 px landing became a trap, the petal check went red twice).
- One browser at a time. Three, or a browser beside the suite, starved everything and the runs had to be repeated.
- Play the whole level through the lines tool the hour it is laid: it found the ending nobody ever heard.
- What a bot loses here is time under a hungry spear, not the number of trees: measure by beat before moving anything.
- A stills tool that jumps him about shows cards where no player sees them. Check by walking there.

- A line that reads whole in the wrong place is still wrong: look at what stands on the screen while it is up before counting it.
- A bot that knows the way never tries the wall. Let one loose that only wants OUT.

- A proof must run on to the end state, not to the first good sign: mine stopped as the hop began, and the hop could hang in the air.
- Bots that know the way passed the end 600 times. One reader who did not know it stood there 98 s. Have it read cold before calling it done.

## Hours and cost
From 10:26 AM; laid whole and played end to end by 10:54 AM; the head to play at 12:18 PM. About $25.60 so far (get_session, 12:22 PM).
