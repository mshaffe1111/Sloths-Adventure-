# DIRECT-62: 6-2 "Flat Water", the report

**State (1:30 PM ET, Wed 12-23):** the lead accepted the level at f4491cb2c, then ordered changes (his own, and DIRECT-57's reading). All of them are in at code head
c866a7f2f8212178107e264b5309133e03984d7b, on World 6's third push 9c329d67d plus two single commits of ENG-W6A's (`bump`, `near`).
**Exact next step:** ENG-W6A's fourth push (2:30 PM): merge, look at every place again, then the whole bar once on that head. Then the lead plays 6-2 whole.

## The orders, and what became of each
| Order | Done | Shown by |
|---|---|---|
| The first fruit in the arc of a hop he must make | Yes. Fed in 13 of 13 of the reader's plays and in 36 of 36 more; the fruit given back in all of them | logs/fed-13-plays.txt, fed-36-plays.txt |
| The low hops cut to half | Yes: 1,760 px to 896. The black-water line moved to after the inch: it stood in the way of "just walking" | logs/lines-130pm.txt |
| Two of the pale roots different | Yes: beat 7's has a row of petals all along under it; beat 8's is short and he is cross all the way under it, behind the moss arch | stills/orders-1-28pm-upright.jpg |
| One harder place, both lessons together | Yes, at the end of beat 9: down on wet bark, off it, up and still, down again. ENG-BOTS2 on 34d5d8505: child 0.42 there (0.15 before), ordinary 0.05. The lead keeps the full warning | their reading |
| Five lines | Yes, word for word | the level's test |

**Two faults found on the way.** He left for the bank 900 px before giving the fruit back, so the last 450 px of hanging had no spear in them (`gives.ahead`, now set on Normal).
And he gave it only to one who landed within 60 px of the lip: 30 plays of 36, now all (`gives.near`, ENG-W6A's).

## What it is
`src/game/direct/level62.ts`, ten beats, about 20,300 px, heights written as px over the water. Test: `src/game/directLevel62.test.ts`. Stills: `tools/engine/d62shoot.mjs` (stands him
anywhere, waits for the V to ring, reach or give). Words: `dotLinesData.ts`, `say.6-2.*`, one row each. Its goal is a sprint now, no longer stealth. The letter (`w6_note`) lies on the last
bank until 6-7 ships.

| Beat | He does | Seen nowhere else |
|---|---|---|
| 1 | over, under, round, above clear water | the sunken arch and the fish |
| 2 | springs the jackfruit, hops a hollow | the fruit leaving through the top |
| 3 | dry roots; somebody keeps step | reeds in flat water |
| 4 | steps to the mud half | lantern flowers: where they stand he cannot reach |
| 5 | feeds him, in the arc of a hop; the low road is his | a fruit he flies into |
| 6 | the first root cannot cost (192); the second asks him to be still (172) | nothing but two green eyes |
| 7 | over, round, under | three knobs; a heart on the mud |
| 8 | two pokes in a row | the old landing's posts and fallen boards |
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
- Who never stops walking may miss "Not afraid of black water" or the jackfruit's line (2 of 8 plays each).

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

## Hours and cost
From 10:26 AM; laid whole and played end to end by 10:54 AM; the head to play at 12:18 PM. About $25.60 so far (get_session, 12:22 PM).
