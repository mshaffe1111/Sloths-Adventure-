# DIRECT-51 (a): what I found, and 5-1's drawn row

Measured on a draft I have laid locally only (not pushed as the level). Logs: `logs/draft-cast-s1-6.txt`, `logs/draft-beats.txt`.

## A. The four lessons the old 5-1 teaches (gen2/worlds/w5.ts:153), and where a new player now meets each first
| lesson | first met now | said there? | owed |
|---|---|---|---|
| still (soft) | new 5-1: the rug (x 8050), the bed in the hollow (x 15000) | yes, `w5.soft` as his eyes droop, `w5.sat` if he sits | nothing |
| chair (it tugs) | live 5-2, x 16,109 to 21,616 by layout | yes: W5Play says `W5_TEACH.chair` 480 px before the first chair on any stage (w5Play.ts:377) | the table row only |
| spider (awake) | live 5-2, x 14,859 to 47,774 by layout | yes: `W5_TEACH.spider` 1,300 px before the first awake one (w5Play.ts:571); its sleepers have `s52doze` first | the table row only |
| double | taught in World 1 (`hint.1-1.double`); World 5's first is 5-2's first wide gap, x 14,987 to 21,541 | yes, 760+ px before it, and no tall stump comes before it | WORDS: it says "Another wide one." and "Tall stumps again" (w5Lines.ts:59, :54), and there is no earlier one in World 5 now |
Engine line: `w5.ts:153` should name '5-2' for chair, spider and double (pinned by gen2/doubleTaught.test.ts:41). `w5Stages.ts:217` is already right for 5-2.
(Sampled: layouts 1 to 4, both settings.)

## B. What the old 5-1 carried
- Finds: none (`findForStage(5, 1)` is null). Golden petals: the code has no such thing. No medal or badge names 5-1.
- It fed counters any stage feeds: stomps (its 10 to 14 spiders), Silk Shaker (a sit still counts on the new rug and bed), petals (171 to 192 there, 31 here so far).
- The journal's spider card: met in 5-2 now. A save that has it keeps it (`seen`).
- `stageSheets.ts` '5-1': ['foe:spider'] goes (no animal). `levelSeeds.ts` 5-1: 1 -> 0, as every direct level.

## C. Tests that pin the old 5-1
Red now, measured with the draft in place: dotStuckHelp (2), dotBox ("A wide gap" on 5-1), medalStats ("5-1: wiggling free of a soft chair's seat").
Also naming 5-1 by id, their runs still going as I send this: w5Order, w5Fair, w5QA5, w5SpiderView, w5Play, w5Teach, w5RealReach, w5Stages, artDress, stageQuality. Each is re-found by property (throwing when nothing is found) or moved to 5-2, named in the REPORT.

## D. The row (Normal; seconds: adult, a hopping seed / a waiting seed)
| beat | x | floor y | what he does | flags | s |
|---|---|---|---|---|---|
| 1 glide in | 0-1500 | 900 | lands on bare bark; Dot's rule | | 5 / 5 |
| 2 first tree | 1500-3800 | 900 | the carving (x 2000); then four shy orchids shut as he passes | 2250 | 8 / 8 |
| 3a small hops | 3800-5800 | 900 | pot, cup, pot, a walk between each | 3930, 5500 | 9 / 9 |
| 3b up three terraces | 5800-7600 | 855, 810, 765 | the same hops going uphill, the last a pair | 7110 | 9 / 9 |
| 3c the rolled rug | 7600-8700 | 765 | the first soft thing on the road: hop it | 8450 | 5 / 5 |
| 4 stand to find | 8700-10200 | 810 | the bare stump with its sparkle, on the road | 9950 | 7 / 7 |
| 4b up the vine | 10200-11900 | 810 | a ledge over the road, a vine to it, the second stump on it | 11780 | 7 / 7 |
| 4c-d the old tree | 11900-14100 | 810 to 490 | climbs 320 and strolls along the bough: orchids, a pot | 12750 | 10 / 10 |
| 5 the soft bed | 14100-16000 | 760, hollow 950 | hop a 110 px gap and stay on bark, or drop into the hollow with the bolster and its petals; steps out | 14200, 15800 | 7 / 7 |
| 6 the pond | 16000-18580 | 900 | a bloom over the teaching pool | 18060 | 9 / 9 |
| 6c the pond that lifts | 18580-20000 | 900 to 805 | the bloom throws him up to a higher bank; two cups; also a teaching pool | | 7 / 6 |
| 7 the polite trolley | 20000-22300 | 900 | hop it or wait on bark | 20200, 21600 | 12 / 14 |
| 7b-c two of them | 22300-24950 | 930, 960 | one a terrace; petals in an arc over the last | 23510, 24650 | 12 / 28 |
| 8 dusk | 24950-26650 | 900 | the firefly, one orchid | 26400 | 6 / 6 |
| 8b last easy run | 26650-28750 | 900 | hops in pairs, a rug between | 27850 | 10 / 10 |
| 8c one sparkle more | 28750-30350 | 855 | the third stump, up a step off the road | 30100 | 8 / 8 |
| 9 the set table | 30350-31850 | 855 | up onto the broad stump, the table and "Do sit." before him; the exit | | 4 / 4 |

Easy: one hop fewer in 3a, 3b, 8b; 40 px more bark at each end of every trolley; a heart by every flag; he stands up from soft by himself.
Bots, seeds 1 to 6, both settings: 54/54 reach the exit, 0 lives, 0 hits, 0 rescues, shortest run 128.0 s.
