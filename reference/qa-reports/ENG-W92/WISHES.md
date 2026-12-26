# 9-2 Rising Heat: wishes for ART-W6 (ENG-W5G, Sat 12-26)
**See it move:** `python3 tools/testlink/build.py --toy w92`. Every moment as a still: `level/all-upright.webp`, `level/all-sideways.webp`. All of it is code-drawn gray in `src/game/riseArt.ts`; each line below names its function.
**Sizes** are the game's px. **Pokey standing is 89 high.** Upright a px is 0.75 of the screen's, sideways 0.91: judge at that size. Painted at 2x.
**Nothing is ruled yet:** the level is still being read cold, so sizes may move. 1 to 3 are safe to begin, whatever the reader says.

## First: without these three nobody understands the level
| | What | Size (wide x high) | It must say | Pictures |
|---|---|---|---|---|
| **1** | **The ocelot** (`drawCat`). Round as a pillow, seen from the front, light as a balloon. The painted ocelot we have is long, and from the side: it does not fit a hole | 112 x 90 with ears (as high as Pokey, wider than he); in a hole of 120 he fits like a cork | he was never wicked, he was stuck | 6: cross in the hole (code swells him by 14%); startled, flying, round mouth; glad, sitting; at the edge of a hole, looking in; glad IN the hole; waving, one paw up |
| **2** | **The crust** (`drawCrusts`, `drawGrown`), tiles laid side by side | each 140 x 30, and 12 more of ragged underside | from below, at one glance: "that breaks" or "that holds" | thin: pale, cracked. Solid: dark, whole, no line in it. The hole in thin crust: 120 wide, a rim of 10 at each side. Too thick: solid, lighter, one great dent (only the ocelot, or the ring, gets through). Grown back: see the note. Teeth that close in from both rims, 46 long at the most |
| **3** | **The smoke shapes** (`smoke`, `drawAsk`, `drawAnswer`): somebody up there practices | ring 116 x 44; sausage 92 x 48; square 64 x 48; egg 80 x 60 | badly made with great care, and each a little better | the 4 shapes, flying; the egg lying flat (92 x 27) as a mark on the floor, and as a pale mark in the roof |

**A note on 2, please look at it first:** World 9's law is "black and flat holds, cracked and ticking: soon". Crust that has grown back is black in my gray, and it does NOT hold. So it should look cracked, thin, warm from inside, never flat black. Thin and solid must also differ in shape, not only in color.

## Then: what moves him
| | What | Size | It must say | Pictures |
|---|---|---|---|---|
| **4** | **The heat** (`drawHeat`) | a column 108 wide. Out of one hole about 200 high, slow, round motes. Out of two in line 590 high, a white rush, long streaks | one: a warm breath. Two: jump in! **Never like lava: lava costs a heart, this never does.** So steam and light, no red, no orange flame | 2 textures that run upward without a seam |
| **5** | **Daylight through a thin place** (`drawDay`) | 40 wide at the roof, 76 on the floor, up to 590 high | "there", without a pointer | code may do: a soft beam, dust sinking; heat climbs, day falls |
| **6** | **Steam out of the last hole** (`drawPlume`) | 108 wide, 190 high, leaning over to Pokey | hot, a nuisance, no danger | 1, running; it is cut off as the ocelot sits down |

## Then: who needs it first
| | What | Size | It must say | Pictures |
|---|---|---|---|---|
| **7** | **The chick** (`drawChick`) | 34 across, beak 12 more: less than half of Pokey | "Mama!" | 4: calling, looking up; in the rush, delighted; flapping (2) |
| **8** | **The nest** (the same): a bag nest on a cord, the mother looking out | 96 x 130, on a cord of 26; her head 38 | she can't leave, and it hangs in the very way | 3: she calls; the little one beside her; empty side, for the way up through the roof |

## Then: the place
| | What | Size | It must say | Pictures |
|---|---|---|---|---|
| **9** | **The shaft** (`drawBack`, riseHarness.ts) | inside 420 wide, the whole level about 6,760 high; side walls 44 | an old chimney in the mountain, dark, so that all light is a sign | a back wall that repeats (420 x 1,024), a side wall that repeats, the open top with its rim (236 high) |
| **10** | **The low wall, the gap, the lamp** (`drawWalls`) | wall 20 x 135; torn stumps 13 wide at both sides of a gap of 140; lamp 24 x 28, its light 184 wide at the top | the wall: not a ladder, please no joints across. The gap was always there, he did not make it. The lamp: "it is all right down here" | wall, two stumps, lamp. DIRECT-59 and SCOUT-W7 may still change the lamp: SCOUT-W7 did not know what the blue light was |
| **11** | **The rest** (`drawPractice`) | balcony 296 x 60; stairs 60 x 45 and 140 x 90; a trunk or rock 60 x 760 nobody gets past; far treetops about 260 x 80, his practiced rings on them at 0.44 | breathe. And: somebody has been practicing | balcony with stairs, the trunk, the treetops |

## We have it already, nothing to paint
World 9's dawn backdrop (`w9dawn`; the level is in the morning), flag, petals, the door, Pokey's poses (look up, look down, cheer, fanning himself).
