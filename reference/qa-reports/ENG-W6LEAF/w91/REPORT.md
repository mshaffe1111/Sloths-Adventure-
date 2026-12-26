# 9-1 Pepper Air, the full level (ENG-W6LEAF, Sat 12-26)

**Pages:** gray `python3 tools/testlink/build.py --toy w91`, painted `--toy w91p`. Places: `src/game/direct/level91.ts`. Still a toy page: not in `direct/world9.ts`, no pull request.

## The way, and what each place asks
| | Asks | Built on |
|---|---|---|
| Bare feet | one small hot plate before he has a stick | nothing yet |
| The stand, the high step | stay on the glass; pull down once | |
| Three bellies | steer | |
| Three who breathe | **wait** for the full one | the bellies |
| No shade | the stick is a tree; a cub on a hot plate, nobody has to | pulling down |
| The low roof | a **worn** stick is the right one | wear |
| Three under the rock | go while they are **empty**: the same rule, the other way round | the breathing, the roof |
| His own stairs, four of them | a tall tree each; one over a gorge; one after hot ground; one up to somebody who breathes. The hard place | all of it |
| The peak, six bellies down | hold on and look; the cub he helped lies by its mother | the bellies |
| The pool | the last one comes in after him; his last stick stays, small and burnt, with one leaf | |

## Four things the players taught me
- **The gorge** put my pretend children back 13 times a run. It has soft earth now: whoever falls in grows a tree there and gets up on either side. Since then nobody is put back on the stairs.
- **A tree that was too small** at a wall was a trap. A stick pushed in deep on its crown makes it shoot up a bit (8 px). A fresh stick is quicker.
- **Who goes back a step and comes again** counted as not stuck, and was not shown the pull. He does now.
- **Who walked straight on** at the pool never saw the jaguar come in. He wades in the water now, and the picture holds both, upright too (SCOUT-W7).

Also from SCOUT-W7: on foot he no longer walks through who lies there, the paws lift him onto the belly. From a high edge the picture shows who lies below.

## After READ-1's cold read (YES for Matt) and the lead's order of 2:45 PM
- **A flick over soft earth never costs him the stick.** Whoever jumps or walks off as he plants it snaps a fresh one off the tree as it shoots up. The pretend child who flicks twice a second used to end in 9 set-backs and never got out; now it gets out in 139 and 167 s with none and one. A flick burns no more than any landing.
- **The end waits.** Whoever runs straight to the door still sees the splash; the picture opens and holds him and the bathing jaguar for a moment. A tap ends it.
- **The cub stays a cub in the air**, and it is at the first patch now: as he comes it rolls to the edge of the bare earth and waits there, one eye open. Plant, and it sleeps in the shade; later it lies by its mother on the way down.
- One bounce at the foot of a tree takes him up through its leaves. Who only pushes at a wall with a stick in his hands hops onto it by himself after 2.5 s. Whoever is landed on opens an eye.
- Still open: two who breathe against each other in place of the fourth wall, and the seconds that go with it; the camera a fifth lower.

## The half minute more (Sat, after 3:20 PM; state and checks in TURNOVER.md)
The table above is the way before it. New: two who breathe against each other, full after full he goes higher (after the sleepers, and on the stairs in place of the fourth wall); somebody on the earth before the first wall, who goes where there is shade or has had enough after eight jumps; one to be fetched to the first stair's wall; a pillar in the gorge. The quick thumb needs 117 and 127 s now, the child 116 and 140, the late one 172 and 197.

## CHECKED (9ba2df9be, before these)
- Built painted page, real touches, Normal, all out: upright late 140, child 144, holds 134, steady 108 s; sideways late 176, child 113, steady 128, holds 132 s. The two late runs are from just before the door moved 170 px on. Middle: 133 s.
- In the engine, Normal and Easy: a hand that knows all of it 86 s, twelve random children each about 110 s, all out. Who only holds on and never pulls gets there in about 4.5 minutes.
- 28 tests of the stick; tsc, generality PASS; draw check 9-91 and 9-92 PASS (before the pool's last change).
- Full suite: 3212 tests passed, none failed, then stopped by my time limit; not run to its end
## NOT CHECKED
A real child, a phone, Easy on the page, sounds by ear (the knock on the rock is new), the lock of the live levels.
## What I do not trust
- Who knows it all needs under 1:30. The two minutes are a first time's.
- My random children pull often. A real one who never pulls hangs about at each wall.
- The restless thumb is still put back one to three times on the wide field.

---

# 9-1 Pepper Air, third round (ENG-W6LEAF, Fri 12-25)

**Pages:** gray `python3 tools/testlink/build.py --toy w91`, painted `--toy w91p` (ART-W6's 4e1006ea5 is in): one layout, one set of rules.

**Who is he fond of, and what does that one do?** The jaguars he bounces on. A tree beside one gives it shade: it rolls into it and sleeps there. At the end the last one, who threw him into the pool, comes in too and floats on his back; who climbs on his belly now is not thrown, he may lie there and is carried to the far rim. No word, no skill, nothing to lose.

## After SCOUT-W7's cold reads
| | |
|---|---|
| Shade for a jaguar | the nearest within 440 px of a tree. The picture shows both. With and without a tree the way on stays open (tested, both soft places) |
| The thumb while he fans himself | left on the glass, it counts as soon as he is up |
| All of him carries | head, shoulders, hind paws 130 px, the belly 300 and more; walked past on foot, he opens one eye |
| The stick's wear is seen | whole, he rides high over the ground; at the last he hops on a stump. Bits break off, it smokes, the last landing glows and cracks. Normal has 8 landings now (was 7), Easy 10 |
| "Pull down. Higher!" | stays till he is over the wall. A pull by accident had ended it |
| "Flick up and leave your thumb there." | six seconds, once, only on the first ground |
| Soil | leaves come out of it already |
| The haze | World 9's old dark patch behind him; ART-W6 made it light |
| The stairs | one mirrored, one cub (small bounce, no difference in the way). Folded paws and a tail over the nose need a drawing |
| Sideways on the way down | the picture opens 1.55 times at the most, he is 45 px high, the next belly is in it. For that the throws are a little lower: about 366, 409, 445, 475 px |

**A number put right.** Easy's reach of a half worn stick is **877 px, not 1034**: a jaguar had carried him in my measuring. The level is refused over 850 now. Normal stays 692 (refused over 660).

## CHECKED
Built painted page, real touches, Normal, both ways up: late, child, never stops, only holds: all 8 out, 42 to 61 s. Gray sideways, all four, one small merge earlier: 46 to 59 s. In the engine twelve random children on each setting, and the one that only holds, before the last merge: all out. 57 tests on the last state, 223 in 22 files just before it; tsc, generality, artcheck, draw check (both), smoke: PASS.
## NOT CHECKED
A real child, a phone, Easy on the page, sounds by ear, the full suite, the lock of the live levels.
## What I do not trust
- One jaguar only lies near soft earth. Who plants just at the wall gives shade to nobody.
- He sleeps half behind the trunk and half behind Pokey. Small trees cover only his head.
- The restless thumb is still put back three times.
