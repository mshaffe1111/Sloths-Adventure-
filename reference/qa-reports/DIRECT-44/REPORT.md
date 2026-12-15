# DIRECT-44: 4-4 "Both Hands", the whole level as data. Branch t-direct-44, base 3d07379e74898c71ac44899d49bccab1a75a75f7 (t-eng-44a)

**NEXT STEP (if I stop):** castBots 1-40 both settings on the head (logs/castbots-1-40.txt) is the open bar: rescues remain, traced to
(1) a held double jump off the line before a broken line rising over it (data, eased: the second broken line 480) and (2) the bot walking
off a soldiers' deck after a respawn on it (a bot fault, P6, reported to the lead 6:31 PM; not mine to fix). After the lead's answer:
the lock vs the base (`npx tsx tools/engine/lockall.ts --layouts 16 --check <base record>`, the base record made at 3d07379e7 by
`--out`), the lines trace (`bash reference/qa-reports/DIRECT-44/trace/traces44.sh <logdir> <port>`), the final stills
(`tools/shoot44.mjs`, spots in this page's Stills), the unit suite on the head (logs/unit-head.txt).

Start 5:16 PM (brief read), GO 5:26 PM. Times from `TZ=America/New_York date` (two of my messages carried hand-typed times, 6:31 and
6:58 PM, sent before 5:47 PM: corrected to the lead at 5:47 PM).

## What the level is (src/game/direct/level44.ts)
No ground but the works' ledge and the far cliff; every rest is a soldiers' deck hung under a line. Beats in order:
1 the works (the ropes teach) - 2 off the edge (taut, hanging, taut) - 3 both hands (the long line, 1,300) - 4 the storm (tailwind over two
hops, its chime on the end post; the kit's chime line laid as the teach 450 before it) - 5 the first horn (teach at the rest line's start,
the story line at its end) - 6 the rest (the hung deck: flag, heart, panel 'hands.rest') - 7 the broken line (chime on the far line's post)
- 8 the horn into the swing - 9 the chime behind (a broken line whose chime is on its own start post, behind him) - 10 two horns (winch,
a short line to wait on, winch, the second's cycle 1.1 bars behind) - 11 the master (winch, short line, swing, chimed lane, the last line
over the far cliff) - 12 the far cliff, no words.
Easy: the broken gaps 10 shorter, horns warn twice as long (lay.ts), a catch line under each swing's gaps and each broken gap, a heart at
every flag. Small decks placed by rule (the fewest keeping flags < 2,250 apart, even, 500 from a swing, clear of lanes), Normal's carried
to Easy. Words: Dot's three rows in dotLinesData.ts (say.4-4.ropes / horn / somebody), the chimes' line read from dotTips ZONE_LINE,
the panel in storyStage.ts (HANDS: World 4's own scene, storm mood, rain), the stage row in stagePlan.ts.

## Files
level44.ts, registry.ts (one line), directLevel44.test.ts, storyStage.ts (HANDS, 'hands.rest'), dotLinesData.ts (3 rows), stagePlan.ts
(the row), skills.ts (glide required from 4-2: w4-mix ruling 4, REL-42's and DIRECT-43's line word for word; the lead: keep).
Tests that pinned the OLD 4-4, re-found by property: w4Runtime "Dot's knot" (w4With, DIRECT-43's helper text word for word; finds
4-8), levels.test "safe mode" (counts a direct level's lianas), levels.test "wide swing gap" (REL-42's text word for word),
storyNoTwice (panel pin + 'hands.rest'). Not touched, named: w4Stage44.test.ts builds the OLD proto 4-4 directly (buildProtoStage), still
green; stageClue.ts '4-4' ("The Wind Lane") shows on the clear card; pokeyJournal '4-4' (chimes) reads true still.

## Lock movers (the lead asked for a list)
skills.ts glide from 4-2 moves the generated stages that may now lean on the leaf: expected 4-3 and 4-6 (the lock vs the base is not yet
run on the head: see NEXT STEP).

## Rough, named (the lead's rulings at 5:50 PM / 5:54 PM)
- Upright at a broken end the far line's post sits at the screen's edge (the piece's least gap 300-310 vs ~308 px ahead): carried by the lead
  to the engine line (camera look-ahead).
- Paired posts at every 90-px hop: accepted.
- The storm sky's far cliff tops read as a horizon upright: kept.
- The gust lane's painted warnArrow at the lane's top (zoneArt.ts:260): looked at by the lead, kept.
- The second broken line's chime (behind him) is out of an upright view at its broken end (480 back); in a sideways view and heard.
- The rest panel plays only if he stands on the rest deck: hanging on the line over it his feet are 80 px over the deck (PANEL.feet 60);
  a player who shimmies on skips it. Not fixable in data (HUNG.room 150).
- Left out (the lead's rulings): Dot landing on each chime post (no piece); holding the last line a beat too long (no piece).

## Learned
- A bot run's 'fell back down from here 8 times' at the end of a level is the restart after game over: look for the lives first.
- Every bot strand here was a pairing of two pieces (a deck under a line, a swing after a winch line, a short line before a broken one):
  a new combination needs the bots' own skill for it before the level, or it is a piece to build first.
