# DIRECT-51 REPORT: 5-1 "Don't Sit", the whole level as data

STATE: level at 31f1e93dcba50a53ec21f5b8ecd9bcf9e8f22282 on World 5's line A 7808b7e8f: 045fd926a's level, and its cups rock. HARDER.txt (12-22) is
in, both settings. The long bars ran on e27de5c57. The lead: no more tuning.
EXACT NEXT STEP: none in the level. When ENG-W5E's cure of Dot's queue lands, play the lines again:
`bash reference/qa-reports/DIRECT-51/trace/traces51.sh <out> 5251` (a brand-new save), and the same with
`SEEN='["gap","climb","bounce","crumble",...]'` (lesson ids, lessons.ts LESSONS) for a player who has done Worlds 1 to 4.

## The level (src/game/direct/level51.ts)
Bark is safe, soft puts him to sleep, standing still finds secrets. The gentlest of the nine, and harder as it goes: 55 things he must do,
never over 700 px apart but for the glide-in. Misses are free pools up to the third trolley (only the pond that lifts is open water), real
drops from there on. THE CRUX is the last pond: flag, bloom, trolley on its island, a drop onto two boughs that give, the moss pier, the last
leap. THE BRAVE WAY: boughs that give, up to the third stump. No jump needs a second jump.
Easy: the same asks, landings 9 px wider at each end, a fall loses nothing.

## Before and after HARDER.txt (levelcost, ENG-WATCH3's)
| | before (678d79ff2) | after |
|---|---|---|
| straight running over 700 px at a time, Normal | 90% of the level | the glide-in, 5.4 s (the lead: leave it); in some plays one more, 800 to 1,190 px, when he takes a low road |
| the same, Easy | 90% (77% in table-1206, a later head) | 4%, the glide-in |
| tries lost, Normal, median | 0 for everyone | kid 0 (mean about 0.5), grown-up 0, slow child 3.5 |
| put past a spot, Normal | none | slow child 0 of 24, kid 2 of 24 |
Where tries go: the last pond, the boughs across, the third trolley's drop, the brave way.
Pieces I could not make hard: the shy orchid (only dressing: w5Kit SHY); the pot, cup and rug (a miss costs nothing).

## The bar (on e27de5c57 unless a line says another; logs/bar-e27de5c57)
| line | result |
|---|---|
| directLevel51.test, stageQuality.test, the walk-under check | 14 of 14, 25 of 25, no slot on either setting, on 045fd926a |
| tsc, generalitycheck, registrycheck 5-1 | clean; PASS; "a hand-made level, its sheets registered" (generality and registry on 80aa4f040) |
| 17 test files the old 5-1 touched | 17 of 17 green, on 80aa4f040 |
| castBots 1-40, both settings, fake input | 360 of 360 reach the shrine, none under 2:00 (shortest 145.2 s); 357 without help: put past a spot kid 2, slow child 1 |
| the same, `--input touch` | 360 of 360, shortest 145.1 s; 359 without help: kid 1; 0 lives |
| medians, Normal, fake | grown-up 2:48, kid 2:49, expert 3:16, middle 3:48, slow child 6:25 |
| lives lost, fake (5 hearts gone) | slow child 16, middle 4, expert 2, in 40 plays each; kid and grown-up 0 |
| the lock against J4, 16 layouts, both settings | 101 of 102 stages unchanged; only 5-1 moved |
| drawcheck 5-1, both ways up | PASS |
| frame time, render and a readback, two rounds each way, the same minutes | **RED against 4-3** (bar 1.2x): median 1.47x upright, 1.23x sideways; slowest twentieth 1.40x and 1.70x. Against the OLD 5-1: median 1.00x and 0.90x, slowest twentieth 0.95x and 1.19x: PASS. So the cost is World 5's look, as the old 5-1 had it, not this level's rows; not traced further |
| the lines, four page plays, brand-new saves | BAR PASS, all four, on adfa4f153. Then "Another one" moved to the third trolley: two of the four again, BAR PASS, on 4e93adcff |
| the built page, grown-up Normal upright, kid Easy sideways | door both times, 156.3 s and 148 s, 0 px drift, 0 hearts, on 80aa4f040 (one 44 px bough more than now). Its sheets are 4e93adcff's |
| hardness meter | Normal 2.9, Easy 2.6 on f103da30c, before HARDER; not run since. **The 41 is dropped for 5-1 (the lead, 12-22): a meter that reads the shipped 4-7 as 0 cannot judge a hand-made level; the lead judges it by playing it.** |

**Played again on 045fd926a, after the four landings (play-045fd926a):** castBots 1-12, both settings: fake 108 of 108 to the shrine, 106
without help (kid 1, slow child 1); touch 108 of 108, all without. The two line plays that were owed: BAR PASS. The built page: door both ways,
148.2 s and 147.2 s, 0 px drift, 0 hearts.

**Not run, plainly:** the whole suite (the lead: it runs once, in ENG-W5JOIN's bar), so also the touched-unreached list; the lock and drawcheck
since the four landings.

## Open, none hidden
- **RED: the pieces' lessons on the page.** The lines bar now holds three (stump, bloom, trolley): up before he reaches the thing. 15 of 16 page
  plays fail it, the 8 earlier ones read again included; the eight story lines pass in all 16. Two causes:
  1. **The stump's line ("A sparkle on bare bark. Stand by it a moment.") is lost most times, on any save**: in time in 1 of 16 plays. The level
     sends it at x 8,950 (6 of 6 headless plays), 550 px before the stump; in the played-save grown-up upright play no card is up from x 8,600 to
     15,974, though he stands by the stump 2 s (lineA-31f1e93dc/lines-played-save). When it does come late it is at the second or third stump.
     WHY is not found: all three lessons are sent by the same call (w5Play.ts:634, 675, 746). "Standing still finds secrets" is a third of the
     level's idea, so it matters.
  2. **The bloom's and the trolley's go late or missing only on a brand-new save** (11 of 12 plays), where World 1's first lessons fill the queue.
     With those already had, both are in time in 4 of 4.
- **The mist does not tell a free gap from one that costs**: the free pools have it too (close-ups.jpg, 03b-boughs against 08-across).
- **One mossy bank still reads as a floor**: beside the pier of the last pond, sideways, seen from the island's lip (close-ups.jpg, 09-lip).
- On a cup his ground shadow is a grey disc about twice the cup's width, hanging in the air (cup-rocks.jpg).
- After a second fall Dot says "That's one heart. You've still got me." with two hearts gone. True of that fall, odd to read.
- World 5's painted backdrop showed a mossy bank in every gap: the mist hides it everywhere I looked but the pier, above.
- The broad stump he ends on is a bark block (art lane: a cut stump, 360 wide, about 55 high, flat top).
- Before a crumbled bough comes back he must fall or leave it: alone, its gap is always one double jump; two in a row are reached by a drop
  too high to hop back up. The test holds it, and goes red on a planted one.

## The old 5-1: where each thing went
- Its plan and its eight lines are gone (w5Stages.ts, w5Lines.ts). 5-2's two reminders lost their "again" and "another".
  gen2/worlds/w5.ts lessons: chair, spider and double name 5-2.
- Tests re-found BY PROPERTY through w5FindHarness.ts, which THROWS when no stage holds the thing. w5Stages' opening test is split: the
  carving and the table to directLevel51.test, the chairs, guests and spiders to 5-2 and 5-3.
- w5RealReach lets off bare ground wholly past the shrine (the lead's yes, on a plant). The plant's two red lines: `flower #990001 at
  (34730, 1106) is never picked up`; `the level check reaches platform 95 (x 34430..35010, y 1140), the engine never does`.

## Learned (for the next builder)
- Run the cost command on the first draft: "0 lost, every bot" was a level that asked nothing.
- 155 px gaps lost 25 tries a run; 100 px lost 1. The number of real drops, not their width, is what a slow child pays for.
- A gap under a high road is a blind drop: keep it 230 px clear of where a leap comes down.
- A put-back point must be on dry bark and off the moss: 110 px behind a narrow island is water, and he falls for ever.
- A lesson must be on the only road; on one of two roads it comes late or twice.
- A crumbling bough over water needs one with bark under it first: the slow child stands and looks for longer than it holds.
- On a brand-new save World 1's first-gap lesson cuts whatever Dot is saying: keep her opening line and the next one 1,200 px and more apart.
- A landing after a gap is 64 px wide or more (stageQuality.test, 5 min): run it before handing a level to a join, with the walk-under check.
- A lines bar that checks only the story lines says PASS while a lesson is missing: list everything that must be read, with the x it is needed by.
- Read a test's result before writing it in a commit message (8d476859c says 14 of 14; it was 13).
- Never sleep on a background run: look at it after a minute. Nine minutes went on plays that had not started.
