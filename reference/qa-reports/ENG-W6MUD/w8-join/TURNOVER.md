# World 8's real tree: where it stands (ENG-W6MUD, Fri 12-25, 5:30 PM ET)
**The tree: a82d1e46384a40779a1b9adc8e6ad3109e18f0ca**, on main f4ea3b3b5 (0.10.25). On GitHub through t-eng-w6mud: take that hash, never the branch's own tip. Its twin is /root/w87, branch `w8real`. **0.10.26 is not in it yet.**

## What is in it, and what each still owes
| | In the tree | Owes |
|---|---|---|
| 8-1 | ENG-W5T 4ba3352c4da54b2cc6db31a83030f6f3ecb630e5 | **red on the joined tree:** the level check cannot reach the door (it does not know the throw off a leaf, nor the way out); a slot at x 12374 to look at; flags too far apart. ENG-W5T has it word for word |
| 8-6 | ENG-SWIM ede38f0639c3f603c3b6b64caaa5b75aa7f88090 | their next hash (READ-1's finds, the Monarch's one outline in five places); a hand of its own for the two minutes; **red:** "last flag too far from goal" |
| 8-7 | ENG-W6HERD 52ad021b09abda648a44cd16cd73347e59081f98 | nothing. Played by touch to its card both ways up, three stars; 126 s Normal, 134 s Easy; draw check passed one hash earlier (40e696362) |
| 8-8 | ENG-W6LIGHTS 2a8314d9fd5df668da8bca677306b2c3d8d9ddcf | nothing. 137 s Normal, 130 s Easy; draw check PASS |
| 8-2, 8-3, 8-4, 8-5, 8-9 | the old ones | see the order below |

Also in it: `direct/world8.ts`, the map's own words and pictures, no best time on a level without a clock, the Monarch's one outline (`herShade.ts`), the map without its ten hidden pictures (495 KB less for everybody who opens it).

## Known red, and why
1. `wayside.test.ts`, "plants and payoffs": the bow on the net goes from 8-8 to 8-5. Red on purpose until 8-5 is laid; the lead: cure it no other way.
2. `levels.test.ts` and `zones.test.ts`, the reach of 8-1; `levels.test.ts`, the flags of 8-1 and, hidden behind it, of 8-6.

## CHECKED and NOT
- CHECKED on the tree before 8-1 (cccee92f4): the lock, all 100 stages, only 8-6, 8-7 and 8-8 moved; the draw check on those three, both ways up; build, chunkcheck.
- CHECKED on 8-1's join: types; 114 tests, the 4 reds above; its pictures both ways up.
- NOT run on this hash: a build, the lock, the draw check, the full test list (the first full run found a red nobody had seen, `weatherDrift`, cured), clipcheck, paintcheck, a phone.

## Tomorrow, in this order
1. **Merge 0.10.26** once it is on main. Clashes to expect: `bossFx.ts`, `stageFiles.json` (theirs, then World 8's levels recorded again), `WorldMap.tsx`. Then take the exception for 1-1 (`MAPS_OWN`) out of `recordfiles.mjs`, and let `filelist.mjs --walk` see that the map asks for no boss sheet.
2. **The full test list, once, on that tree,** before the next level goes in.
3. **8-1**, ENG-W5T's cure. **8-6**, ENG-SWIM's new hash.
4. **8-4**, DIRECT-68's next hash (one flag at the turning point, a last flower in the dark). Not 41e7d46ba.
5. **8-2**, when DIRECT-65 calls (the general check has to learn its two worlds). Look at its `helped` switch with my own eyes; 8-9's older woodVoice files stay out.
6. **8-3**, after the fault Matt found in the wide throws is cured (ENG-W5E). It brings its hint: "Long Swings. The pale one throws highest. He's up there."
7. **8-9**, only when ENG-W89 gives the real level (the painted page is c32e8a31ee0b34bebae9ebb1875ba31f40bb5c39). **8-5** (ENG-W5F), which also ends red 1. **8-10** (DIRECT-62 and DIRECT-65); with it her old picture goes from the map, the boss card and beside her words.
8. After the last one: the test that no card of World 8 names a thing its level does not have; one row for the haze and glow switches; the old generated World 8 out (mind: `sideWall.test.ts` still builds an old 8-1 with it); all lists recorded; lock; draw check of all nine.

What every level needs before it is laid: `PATTERN.md`, 19 points. Who shows the Monarch: `HER-SHADOW.md`. Which tests count hearts: `HEARTS.md`. The shrine's gold line in Worlds 1 to 7: `last-words-worlds-1-to-7.jpg`.
