# 7-2 "Brown Vines", after Contra's waterfall (DIRECT-52, Wed 12-23). Paper and a gray page; nothing is laid in the game.

**A child says:** "They're climbing with me! And then I stood on his NOSE!"
**Climb it:** `water/index.html` (the first third, 6 storeys). `?all` is the whole wall, 15 storeys, `&easy` is Easy. Pictures: `water/wall.png`, `water/moments-upright.jpg`.
MEASURED = on that page by practice hands, with physics.ts's own hop numbers. It is not the engine, and **nobody here can say how the rhythm feels under a thumb.** That is Matt's.
The heart is SCOUT-W7's first idea, "the same stones, over and over"; the turn is mine. We agreed on it: his page and this plan are the same level.

## AS BUILT (Wed 12-23, 7:50 PM ET). Where the paper below differs, this holds
The level is `src/game/direct/level72.ts`, its tests `src/game/directLevel72.test.ts`; not registered yet (toy 7-52; page `build.py --toy climb`). Matt picked the idea at 5:43 PM; the lead accepted the level, and at 7:44 PM its look.
- **Sixteen storeys**: 1 to 6 the first wall, a garden of six sills outside, 7 to 16 the second wall; the great bird on its gate is the door and flies him past the whole climb in 9 s.
- **Noses** on 6, 12 and 15. On 15 the sneeze sets him on a shelf (READ-2 found that before, asked in the wrong order, it threw him on the nose for ever).
- **A miss** costs a heart only from storey 7 on, only from over 200 px, never on Easy, never after a sneeze.
- **Forks** on 9, 11, 13, 14, 16 (Easy: 11, 16): a cross stone across the water from the right one, as high, leading nowhere; after two wrong tries (Easy one) the right one stirs. All are the first hop off the floor: higher the fall would cost a heart, and a first stone in the middle of the shaft (needed for a fork at the second hop) made a slow child miss 8.5 times on 16 instead of 0.5.
- **How high he is** shows in the water (50 px wide at the foot, 264 at the top), in what stands beside the shaft, and in one painted thing of its own on 14 storeys (6 has the great face, 16 the great water).
- **Counted** (`tools/difficulty/climb72.ts`, 40 climbs, second wall, the wrong stone taken half the time; `level/forks-*.txt`): ordinary hand 91 s, 1.0 miss, 0.1 heart; slow child 133 s, 4.3 misses, 2.5 hearts.
- **Played by touch on the built page** (`tools/testlink/climbplay.mjs`, aaf429a51), path to top, without the ride: upright 130.5 s, sideways 163.4 s.
- **OPEN, for later (ENG-W6LIGHTS, 10:22 PM, their bots; the lead has it, 7-2 stays as passed)**: a light tap on the Jump BUTTON rises 62 px, the stones stand 80 to 95 over each other. A child who never learns to hold it longer loses about 13 hits and lives a run on Normal instead of 1.2, and needs twice as long; on Easy only time. My thumb (`climbplay`, `climb72`) always flicks and so never saw it. `reference/qa-reports/ENG-W6LIGHTS/bots/JUMP-BUTTON.md` on t-eng-w6lights, 9ece93507.
### What the look taught
- A bank open on both sides must be about 200 px wide or more: narrower, its two broken edges cross and nothing is painted, though he still bumps into it.
- A bank right under another's corner gets no painted edge; let it stand out a hand (16 px).
- NEVER MORE THAN 4 S WITH NOTHING TO DO (ENG-BOTS2's pace test, 12-24): two heaves of old paving to hop on (the first bird sleeps on the first) and a worn hollow to hop out of, level72.ts GROUND_72 `heaved`, `worn`, `heavedB`.
- A rock face with a ruler's cut: the painter takes its side for closed when ANY higher bank begins at that very x, or one rests on it. Lay its foot as a piece of its own, 4 px in and 6 px under, and a carved course over the joint. The garden's ground runs 70 px in under the second wall for the same reason.
- The roots painted into the old wall (temple-walls.webp) are thin and gray-brown now: tools/art/w7/dimroots.py.
- EASY WAITS FOR HIM (the lead, 12-24; ENG-BOTS2 measured that over 2.4 s of thinking nobody got up): a stone stays 7 s under his feet on Easy (climbStones.ts STONE.stayEasy); hopped off, it goes on as quick as ever. Counted with `climb72.ts --easy --think 3.5`: up every time, no heart. Normal goes by the breath, to the frame.
- A way up stands clear in front of the wall's corner (vineTop.ts CLIMB_CLEAR, 26 px; handMade.test.ts asks it) and is drawn in green leaf (climbStone.ts, ART-W6). Nothing brown hangs beside it: what is green and leafy is the way up, nothing else looks like one (the lead, 12-24; look/garden-vine.jpg).
- Where the first stone of a storey stands, a wall must be beside it.

## The game
- **The green water** runs down inside the wall, narrow, in the middle, from foot to top. It does nothing to him. World 4's water pushes, carries and hides; ours only runs, and it runs **out of a nose.**
- **Up the shaft, beside the water, three stones with faces:** few hops, quick, and the petals. **Behind the wall, a stair of heavy beams:** in by a lit door on every floor, to the far end, up by a foothold, all the way back, up. Never a double hop, nothing that gives. On some beams a stone bird sleeps at the far end: who runs at once has its petal. Windows show him the stones; the higher ones he can step through.
- **The three stones** each look different. He lands: its eyes open, and two eyes open in the wall where it will come out. **The moment he hops off, it goes in; it comes out three places up when its breath is over, counted from his tread** (2.0 s, and a quarter second). If he stands still, it goes from under him then. While it is in the wall its place swells and fills, and sheds dust just before it comes. **The stone he just left is the one he needs next.** The third is sleepy: 0.8 s.
- **One rule for all the rest:** each stone waits at its own first place over his head (on a nose they all stay where they are). So they come with him whichever side he climbs, they come back for him when he falls, and he may change sides on any row.
- **Every storey has a whole floor under it.** He sees both ways from there. A fall costs that storey, 330 to 825 px, and he always sees where he lands.

## It grows three times, and once it turns
| Storeys | What | |
|---|---|---|
| 1-2 | the three go, and come back higher | behind the wall the first bird |
| 3-5 | **1st: he needs the same stone twice in one storey;** then the Sleepy One twice, so he must know who comes next | |
| **6** | **THE TURN: a great face, and its nose is a ledge. All level he may not stop. Here he must.** The nostrils swell, a breath long, and it sneezes him up a storey. Hop off too soon and it sneezes without him | up into daylight |
| outside | one row: six sills, a bird asleep on each, the whole garden under him | from the old plan |
| 7-9 | **2nd: the sides are changed,** so "right is quick" is no longer true, he has to look. In 8 they cross the water twice | |
| 10-11 | the Sleepy One in the middle. A face again: now the nose is the short way, and he may choose | |
| 12-13 | **3rd: one of the three comes out on the OTHER side of the water** (SCOUT-W7's: harder by looking, never by finer thumbs). The eyes in the wall say so a whole breath before; whoever only follows the beat hops into air. | |
| **14** | **THE CRUX: over the nose the ladder has a gap.** He must first tread on the round stone, then get to the nose, be sneezed up, and the round stone comes out just where he flies. Or take the stair. The sneeze takes him 490 over the floor, 22 short of the stone at 512: at the old 530 one good lean carried him there past the whole question (`water/skip.mjs`, and my thumb on the engine) | |
| 15 | the longest: nine stones, no floor between, two of them across the water | a real climb between the last sneeze and the bird |
| top | the great bird. He takes its feet, one breath, and it goes up. THE | |

## The long way is long, against any thumb (RULED by the lead, 4:18 PM: a third longer, measured with the thumb that cheats)
My plain ledges were not: hopping straight up past every second one took 53 s where the stones take 71. My practice hands took every ledge like good children and hid it; my own thumb on the engine found it. **`water/cheat.mjs` now tries every thumb there is** (every way to steer and hop, a new one each 1/15 s) and says how quickly a storey can be done behind the wall. It found a second hole at once, a window he could climb in by; that one has bars now. **Since 5:15 PM all windows have bars:** the last foothold of a stair stands right beside the open one, and on the engine my thumb drifted out of it at once, down the whole storey. He changes sides by the door on every floor.
| Storey | 1 | 2 | 3 | 4 | 5 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| stones, a sure hand (s) | 2.2 | 3.0 | 4.2 | 5.3 | 5.4 | 2.2 | 6.6 | 5.4 | 4.1 | 3.6 | 4.6 | 5.4 | 6.0 | 9.5 |
| stair, the quickest any thumb can (s) | 4.1 | 4.1 | 7.3 | 7.4 | 7.7 | 4.1 | 9.1 | 7.4 | 7.5 | 7.6 | 7.4 | 7.7 | 8.5 | 13.7 |
| times as long | 1.9 | 1.4 | 1.7 | 1.4 | 1.4 | 1.9 | 1.4 | 1.4 | 1.8 | 2.1 | 1.6 | 1.4 | 1.4 | 1.4 |

Storey 6 has only the nose. With single hops, as people will go, the stair is about twice as long.

## Measured, 30 climbs each (`water/hands.txt`): every climb reached the top, Easy with them
| Normal, whole wall | Stones | Stair | Falls, stones / stair |
|---|---|---|---|
| quick | 71 s | 149 s | 0 / 0 |
| ordinary | 78 | 176 | 0 / 0 |
| child who knows it | 98 | 206 | 0 / 0 |
| **child, first time** | 224 | 243 | **12.7 / 0** (Easy 0.1); each storey as he likes: 4.5 (your aim: 8 on the right, 4 on the left) |

- **The stones are harder than before for a first-timer:** nothing hangs under them any more, so a miss is the whole storey. He never looks and never learns, that is how I made him; a real child has the stair beside him.
- **For a grown-up it is too easy as it stands,** 0 falls. The stones that cross in 8, 12 and 15 cost my hands nothing and may well cost a person something. Let Matt climb it first.
- **He waits** 0.3 to 0.5 s at a time, longest 1.4, and never on a stone that goes from under him with nowhere to go (0 times in 90 climbs of the hands that look).
- **Climbed by touch on the engine** (t-eng-w6leaf 7ad27e97e, 4:35 to 4:45 PM; `engine/storey14-by-touch.jpg`, still with the old throw): three noses one over another, and storey 14, upright, sideways and Easy: all to the top, 5 hearts. The nose throws 2.0 s after his tread, Easy 2.5.
- **THE FIRST THIRD STANDS ON THE ENGINE** (toy 7-92, `?fixture=climb-third`; as a page `build.py --toy third`; `src/game/direct/thirdHarness.ts`; `engine/first-third.jpg`). Not the level: Matt hasn't picked. MEASURED by touch, a thumb that looks for 0.3 s: **the stones 30 s, the stair 64 s,** no fall, upright and sideways; the stones on Easy at 0.5 s 36 s. The page's ordinary hand needs 26 for the same: the engine is slower than my sums, which helps the two minutes. The petals stand where the birds will sleep; stones, nose and beams are stand-ins, the water and the wall are painted.
- Before a storey is changed: `clash.mjs`, `cheat.mjs`, `hands.mjs`.

**In all:** foot 16*, wall 71, outside 16* (9.5 of it counted on the engine for the old plan), bird 18*: **2:01 for the quickest hand, 2:10 for an ordinary one.** * = a sum, 40 s of them. **Thin.** I call it 2:00 only when it is counted on the engine; if it falls short, one more storey after the ninth is ready (`?all&spare`: six stones, 6 s more for a quick hand, and nobody's turn above it changes).

## Kept from the old plan, and not
Kept: the small birds; the row of six sills; the great bird; her note, at the foot, in plain sight on the path. Not kept: ceilings, corks, beetles, the lifting stone, the rolled vine (parked by you).
**The name:** "Brown Vines" has no vine in it now. SCOUT-W7: hang dead brown ones on the plain side, thin and broken off, clearly nothing to hold; they say it was green once, and the water says it still is, inside. If they could be taken for a way up, leave them out. The words are yours.

## Ruled by the lead, 12-23, 3:56 PM
1: a heart from storey 7 on, never on Easy, never after a sneeze. 2: yes, and nobody in the game says a word about the water ("Bless you." at the first nose is about the sneeze and stays, ruled 4:39 PM); if Matt doesn't laugh, it goes. 3: Matt's, asked once for the whole world. Harder by looking, not by finer thumbs, for the whole second half. Over 2:00 on the engine.

## What I had asked
1. **What does a fall cost?** I propose: nothing in storeys 1 to 6, one heart from 7 on (your ruling for the old second wall), never on Easy, and never after a sneeze: the water sets him down.
2. **Water out of a nose, green.** Every child will say it aloud. I think it is the best joke in the level, and we need not say a word. Is it all right for Matt? (SCOUT-W7: ask him with the picture, not in words. In words it is a joke about snot; in the picture it is a very big face that is sorry.)
3. Sideways the shaft is a narrow strip with dark on both sides. More wall, or a look out into the garden? For the art, not for the page.

**The three great faces** (ruled, 4:11 PM): one family of their own, broad, mossy, a cold in the nose. Nobody may take them for the great face asleep in the tree: "THAT'S THE FACE!" belongs to 7-9.

## Pieces (ENG-W6LEAF has the list and has said none is too big)
| Piece | First needed | State |
|---|---|---|
| The three stones, the sleepy one, and the one rule above | storey 1 | built, a4e7e4e52, climbed by touch |
| Green water | storey 1 | built (toy 7-87) |
| The nose | storey 6 | built, a4e7e4e52 |
| The stair's beams, solid from below | storey 1 | HAVE: the plain stone of ENG-W6LIGHTS's ceiling, 71392b261 |
| Footholds, planks, door and windows in the wall | storey 1 | HAVE, thin floors and walls |
| Small bird that wakes as he lands on its beam | storey 2 | drawn (ART-W6); waking: S |
| The great bird | top | M, art |
| A test player who waits for a stone and stands on a nose | before any count | with the stones |
