# ENG-W6A: the V

Branch `t-eng-w6a`. **Code head: fefd3991fed39faa69681f21dc40df56cfb0482e.** Everything below was CHECKED by me; the head each run stood on is in its log's name, in `logs/`.
For the level builder: `LEVEL-BUILDER-V.md`, one page. Play it: `#fixture=the-v`.

## Since then: the four for 6-2 (0fb16ccdf74b7cb7f00c5b27cc36c87b16f9c621), on the base with the claw
Built 10:46 to 11:01 AM ET. "When the claw joins" below is done, all four of it: going round a root is as good as creeping.
| Asked | Built | Proof |
|---|---|---|
| (a) his check reads marked roots | a height that is neither safe nor clear is refused in words; a fruit may be knocked in from under one | tests |
| (b) he gives the last fruit back | `gives`: up beside Pokey's ear in 1.7 s with no rings, held, sunk, gone; it cannot hurt | test; `v-gives-back`, `v-gives-back-upright` |
| (c) he stopped when I stopped | the moment `v:stops`, once, never for one who only stood there; 1.8 s before his first rings | test |
| (d) a wet underside looks wet | barnacles and drips; the dry one straw | `v-undersides`, `v-undersides-upright` |

16 tests; **23 of 23 planted faults red** (four were green on the first run: tests too weak, tightened). Drawcheck, both shapes: 5.59 of 7.5 screens at worst. Bots, seed 1: 9 of 9.
**Weak spot:** the drawcheck and the bots ran on 9f2441b66; since then a swimmer's thumb at a wall changed, and tests.

## Worst first
- **The 531 test files that import something I touched have NOT been run on the V's code,** only on e7125abd8 before it (`REPORT.md`). The V's own 13 and the other water tests have.
- **The lock and the other five toys' bots ran on 856435ac7,** three commits before the head. Since then only the V's running piece, pictures and tests changed, and a light's `'none'`.
- **The cross pair hardly catches the bots: 3 times in 120 crossings.** They read the first spear and walk on, so the second often finds nobody. A real thumb may differ.
- **No thumb on glass has played it.** The bots say it can be read and crossed. Whether he is funny is Matt's to say.
- **The root he hangs from is still drawn as the green rope.** That is the claw lane's picture.
- **On an upright phone, standing off a wide light, he is out of the picture.** Pokey in the middle of 540 px of lit water sees no V. Held sideways he does.
- **Most put-backs on the toy are plain hops, not him,** as on every water toy.
- **The prod at somebody else has a test, no still:** there is nobody to prod until the manatee is painted.

## What it is
| Part of the brief | How it plays | Where |
|---|---|---|
| 1 Stroll | 165 px/s against a run of 285; 0.4 s to turn; stops where Pokey stops, 84 px behind; never out of his stretch; one of him, never in two stretches | `theV.ts` V, `pieces/theVPiece.ts` walk, behind |
| Him | half a second before the rings he RUNS IN under Pokey; a dark otter's head comes up under the rings, two green eyes looking up; then it is his arm with the spear | live, `theVArt.ts` drawLurk |
| 2 Poke | rings a second (Easy half as long again), the spear where it rang, a rest of 1.1 s (Easy 1.9). Dry bark: every 3.2 s, and it stops under the root | live, poke |
| 2 Cross | the second spear is up 1.2 s after the first is gone; never on Easy | poke |
| 3 Thick or dry | mud: he stands at the empty end nearest, his spear 29 px off it | `theV.ts` standFor |
| 4 Feed | a punch or a kick; he hurries, eats, burps; his next rings come 2.3 s after the burp begins, or later | fruits, live |
| 5 An inch short | still for a tenth of a second and the toes are up; the spear stops 8 to 20 px under them. Creeping on through the rings, it has him | hurts, `heroRope.ts` drawRopeTuck |
| 6 Light | he never comes in; a light that falls on him sends him out by the nearest side | walk |
| For 6-3 | he prods a named somebody twice and goes; `prodAt(name, x)` moves them | prod |

Also cured: **a root in the gray was drawn narrower than its ground**, so near its ends he stood on air. Its picture is wood for only seven tenths of its width where he
stands. It is drawn wider now, two or three side by side on a long one. It touches the roots on every water toy (`openWaterPiece.ts` rootLook).
For two other lanes: a light may be `from: 'roof'` or `'none'`, and a driven light answers ahead (`drive(..., later)`).

## When the claw joins
1. `pieces/theVPiece.ts` hangs(): read `player.clawStill` (a number while he hangs under a marked root), and take `still` from it.
2. `theV.ts` vFaults: check `stage.clawRoots` as it checks ropes now. Their underside has no sag, so there are 12 px more to play with: water to hands = reach + 90.
3. Their tops want bark too: wet or dry from the top's height, as for the roots in the water.
4. **To decide (the lead):** does the spear have him while he turns round a root (`clawTurn`)? I propose yes, as if creeping.

## The proof
| Check | Result | Log |
|---|---|---|
| tsc; generality | clean; PASS, 24 literals, 24 known | |
| Tests | theV 11 of 11; the other water tests 43 of 43 (56 in all, on the head) | `v-tests.txt` |
| Planted faults | 17 of 17 red. Two were green at first: my tests were too weak, and are not now | `v-planted.txt` |
| Lock against the base | **3264 of 3264 builds the same, 102/102 stages unchanged** | `v-lock-856435ac7.txt` |
| Bots, seeds 1-12, both settings, phone's touch | **6-70: 108 of 108 reach the door,** 60 never put back, 89 put-backs in all. The other five toys, 540 of 540, as before (856435ac7) | `v-bots-*.txt` |
| Skill for him off | seeds 1-3, all bots: 7 of 27 reach the door, 159 put-backs | `v-bots-no-skill.txt` |
| The three hands on the cross pair, Normal, 40 runs each | Child: 27 second spears, had by the first once, by the second never. Middle: 9; once; once. Expert: 6; never; never. All 120 got over | `v-three-hands.txt` |
| Drawcheck, both shapes | 6-70, six chosen spots: worst 5.74 of 7.5 screens, 152 of 400 pictures, on the head. All six toys on their own spots: 12 of 12 pass (856435ac7) | `v-drawcheck-*.txt` |

## Stand-ins, for the painting order (Pokey stands 89 px)
| Picture | Size drawn, px |
|---|---|
| **Himself under the water:** looking up; blinking; his arm up with the shaft in his paw | 150 by 104 |
| The V on the water; his hump; a bubble | 112 by 56; 46 by 20; 14 by 14 |
| Fish bones; the burp; the pop | 44 by 26; 74 by 66; 96 by 70 |
| The jackfruit; its vine's foot with two leaves | 46 by 58; 40 by 90, then up out of the picture |
| Barnacles on wet bark (two clumps); dry grass (two tufts) | 104 by 54; 40 by 22 |
| Mud bank, repeating; its sloping end | 160 by 132; 70 by 132 |
| His toes tucked up | his own rope sheet, its legs drawn shorter. A painted one would be better |
| Spear, rings, splash | as in `REPORT.md` |

The words are stand-ins (`V_WORDS`), and so are the sounds: his cough is a kettle's tick, his burp a bounce.

## Stills (I looked at each)
`v-an-inch-short`, `v-upright`, `v-sideways`: he runs in, looks up, the spear, dry bark; the fruit, eating, the burp; rings under him, an inch short, creeping; cross, the light.
In the first upright still he is left of the picture: my script had stood Pokey at its edge.

## Learned
- Shoot by the moment, not by the clock: `swimShoot.mjs` now takes `until`, and every still is the frame it is named for.
- A bot that waits for something needs a way to give up. Mine stood at a fruit for 1200 s because its taps never reached the game.

## Hours
10:02 AM to 10:41 AM ET.
