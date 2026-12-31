0.10.30: Hot feet (World 9's first five hand-made levels: 9-1, 9-2, 9-3, 9-4 and 9-8)

**0.10.30, "Hot feet".** Head: `release-0.10.20`, frozen at `55f250b7e4dc2527f7b3e3e6a57b8fae771c1c79` (tree `360d5bb205f76313cee926cb1295c64dd2dd1f5b`). Its full run on GitHub, [52804814550](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/52804814550): green, 37 of 37 jobs. Built on 0.10.29 (PR #106, main `4b212821e69bde67614bc859b47349aa5072edbd`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **9-1, "Pepper Air":** the ground burns. He bounces on a stick from shade to shade, and plants it where the earth is soft.
- **9-2, "Rising Heat":** he breaks the pale floor over his head and climbs through, floor by floor. Every hole lets the heat in.
- **9-3, "Ember Canopy":** the branches glow from inside. One tap takes him over the fire or under it. The longest branch has legs, and a face.
- **9-4, "The Drake's Doorstep":** he lights his own way to the door with the fire that is thrown at him. Low one, hop. High one, duck. Dot says it when they come from behind.
- **9-8, "Pell's Thread":** a loose thread goes into the old tower, and somebody does just what he did. Who hops under a dark lantern without the knot thinks of it himself: "The knot first, then the lantern."
- **At a rock's edge** he no longer drops in through its side when he comes down fast a little over the end. In every level.
- **Between two vines** he takes the nearer one, or the one he faces. In every level; it is felt in 1-4.
- **Dot's "Lift your thumb. Then push again."** no longer blinks when something bumps him where he stands.
- **What's New:** "Five new stages in World 9! 9-1, 9-2, 9-3, 9-4 and 9-8 are all new." / "9-1: hot, hot, HOT! I bounce on my stick from shade to shade." / "9-2: every hole lets the heat in! 9-3: over the fire, or under it?" / "9-4: low one, hop! High one, duck! 9-8: somebody does just what I did..." / "I don't slip into the side of a rock any more when I land on its edge."

## What changed
| From | In one line |
|---|---|
| ENG-W6LEAF (`5f5e9ef73b`) | 9-1 |
| ENG-W5G (`78528b7a22`, `c413d8ff20`, `b93b5bb073`) | 9-2 |
| ENG-W9FIRE (`e58e285898`, `b73fdb4b3c`) | 9-3, 9-4 |
| ENG-W5D (`55663c2aac`; `3d1076148b`) | 9-8; the nearer vine |
| ENG-BOTS2 (`68f004b68f`) | the rock's edge |
| ART-W6 (`b9a9cfaad5`) | World 9's night sky, which 9-4, 9-7 and 9-9 wear: a cut off wing, its leg and a black shard are painted out |
| REL-52 | the five joined; the lift line; a test that every World 9 level waits for the pictures it draws; 27 tests for what the five hang into shared code; three unused sky strips put away |

**Not in it:** the change to the touch controls of the whole game. It comes in the release after.

**Rules asked in another way:** World 9's old shared idea is gone from five levels, so the test that every level lays its own kind of thing learned the new ones (hot ground, burning branches, the lamp road, breakable floors, who follows him); it still turns red for a level without its own. The list of levels with swinging vines is asked by name now, since two of them were 9-3's and 9-4's old ones. No test skipped, no list of known faults grew.

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The live levels against 0.10.29, four layouts, both settings | `8ae0a60629` | REL-52 | only the five differ (CHECKED) |
| The same thumbs on the 97 other levels: 388 runs, 23,128 s of play | `0d6040a496` | REL-52 | not one run differs (CHECKED) |
| Draw check of the five, both ways up | `0d6040a496`; 9-4 and 9-8 again on `8ae0a60629`; 9-4, 9-7 and 9-9 under the new sky on the head | REL-52 | 10 of 10, 4 of 4 and 6 of 6 pass (CHECKED) |
| Code hidden by a join | `8ae0a60629` | REL-52 | none (CHECKED) |
| What the five hang into the engine and the touch controls, each line switched off one by one | trial trees of 12-28 and 12-29 | REL-52 | a test turns red for every line that can matter (CHECKED) |
| Every picture a level draws is asked for before its title card goes | `0d6040a496` | REL-52 | all five, both settings: nothing late (CHECKED) |
| World 9's tests and those that walk over every level: 91 files | `8ae0a60629` | REL-52 | no red (CHECKED) |
| The rock's edge alone on 0.10.29: draw check 58 of 58, clip check, by finger inside the rock 30 of 312 before, 0 of 312 now | `f96c84a30` | REL-52 | pass (CHECKED) |
| The nearer vine: 80 flicks by touch in four levels | `dc26a42756` | ENG-W5D | only 1-4 takes another vine, the one he faces (REPORTED) |
| Played by touch, each level: a child, a late finger, both ways up | each level's own last hash | the lead | all home (REPORTED) |
| A sloppy thumb, stroke by stroke | the same | READ-1: 9-4, 9-3's face; READ-2: 9-2, 9-3, 9-8 | yes to all (REPORTED) |
| All five on the joined tree | 9-1, 9-2, 9-3 on `0d6040a496`, 9-8 on `8ae0a60629`; 9-4 on its own last hash `b73fdb4b3c` | the lead | all home: 9-1 153 and 172 s, 9-3 149 and 147 s, 9-4 141 s and a hand that does everything wrong 194 s, 9-8 151 and 155 s and a small child on Easy (REPORTED) |
| The whole test list, 1,501 files | `0d6040a496`, the candidate of 12-29 | DIRECT-61, DIRECT-63, ENG-W5JOIN | 501 + 500 + 500 answered, no red (REPORTED) |
| The same list on the frozen head, while GitHub stood still | `55f250b7e4` | REL-52 | 1,149 of 1,501 files answered, 8,826 tests, no red; then stopped, as GitHub's own run had begun (CHECKED) |
| Types, build, file sizes, known lists, picture lists walked, keyboard, version and lists | `55f250b7e4` | REL-52 | all pass (CHECKED) |
| A finished 0.10.29 save (100 stages, 48 finds, 99 trophies) on the store build | `1db8ecec66` with the version | REL-52 | 126 keys, none lost, none changed, no page error; World 9's map shows the five new words (CHECKED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck in run 52804814550: pass, every level's end card in it; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build: "Store build check passed", no tracking, ads, collector, service worker or outside addresses (CHECKED) |
| 5 | Sound stops in the background | all five: silent when away, back with Resume (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | all five, turned both ways, sent away, brought back (CHECKED) |
| 7 | No dead ends | every level played home by the lead; READ-1 and READ-2 looked for places nobody gets out of, and each one found is closed (REPORTED) |
| 8 | Saves survive | the 0.10.29 save, above (CHECKED) |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- For later: seven live levels ask for a picture only once play has begun: 3-9, 5-2, 7-2, 7-8, 8-2, 8-3, 8-8 (not new; not looked at whether it shows).
- `candidate.yml` and `build-apk.yml` still download without a limit.
- 8-10's leftover door high above the room (0.10.29) is still there.
- 9-8: in one room there is no lantern on his floor, so half of the thought does not fit there; the seesaw's right end throws him against a ledge. For the next release.
- World 9's rolled levels fetch 9-1's column sides (14 KB) and never show them.
