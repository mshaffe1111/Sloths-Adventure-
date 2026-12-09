# ENG-HL1: Dot steps in after 3 put-backs at one piece, every stage but 1-1 (and help lines wait out an unread card, ruling B)

**EXACT NEXT STEP (the lead):** take the UNTAUGHT list below to Matt for words. Then decide on one queue behaviour (see "Found, not mine"):
a help line that waits behind an unread lesson card can now take up to about 30 s to show. Branch `t-eng-help`, head = this report's
commit (code head 742d0e1e3), cut from bdd0b7720; nothing on `main` changed.

## What changed (file:line at 742d0e1e3)
- `src/game/helpRung.ts` (new): `PutBackWatch` counts put-backs per piece and says the line at the 3rd (`RUNGS.move`), once a run.
  The count resets when he stands past the piece along the stage's travel, or when the stage ends. A put-back, a pause or time never
  resets it. `unsay` clears the once-a-run mark for a line dropped unseen. `RUNG_WORDS` / `rungLine` pick each move's taught words by
  control shape. `untaught()` lists the gaps.
- `src/game/engine.ts`: the rung runs only when 1-1's ladder is off (`this.rung = this.help ? null : ...`, at stage start).
  - **Tracking:** `rungTrack` remembers what he is making for since he last stood. `rungPiece` keys it:
    - `root:<id>` for a root or rope he hung on;
    - `liana:<id>` for the liana he swung on, or one over the gap he never caught (the grab line);
    - `crumble:` / `moving:` / `drift:<id>` for the piece he took off from, or a moving or drifting piece he aimed for;
    - `gap:<ledge>:<r|l>` otherwise, with the move from the laid pieces: a mushroom means bounce; wider than a plain jump for its rise
      means double; else single (the same jump envelope as 1-1).
  - **What counts as a put-back:** `softFall` (which carries heart falls and lantern falls), the safe pool, the teaching river, and a life
    lost to water or a pit. Hits are not falls.
  - **When the line comes:** after a lost life, at the respawn; after the last life, at Continue (`rungDue`). There is no rung in a boss
    fight.
  - **The stuck helper:** off 1-1 it holds its line while a help line is up (`watchForStuck`). When the rung speaks, a stuck line not yet
    shown is withdrawn (`rungSay`).
- **Ruling B** (`helpLadder.ts` `LINE_WAIT_S` 30 to 45; `helpGuideLine` gives `waitMs` 45000; engine `helpSay`, `helpLineDown`,
  `helpLinePast`). It applies to the rung's lines AND 1-1's ladder lines:
  - a help line waits in her queue up to 45 s (it waited 15);
  - it is dropped unseen the moment he stands past its piece;
  - a line dropped unseen is not said: the next put-back there says it again (`HelpLadder.unsay` for 1-1's move line,
    `PutBackWatch.unsay` for the rung);
  - on Quiet a dropped line keeps its mark: she never shows help there, so it is not re-sent at every put-back.
  - 1-1's ladder: `if (c.n === r.move)` became `>=` so the move line can come again after `unsay`. It never fires twice otherwise, because
    `fired` still guards it.
- `helpLadder.ts` `isHelpLine`: a help line is the ladder's own, or a line the rung has said this stage. The rung's words are lessons'
  words, so they count as help only once said, and the set is cleared at stage end. `DotGuide.tsx` `passedLine` uses it.
- Recorder (help.md §5): `help move <key> <count> <E|N> <move>` when a line is given; `help untaught ...` for a shape with no line;
  `help unseen <key> <count> <E|N>` when one is dropped unseen.

## The proof (counts lines; logs in `logs/`)
| Bar item | Counts line | Log |
|---|---|---|
| 1 New tests, RED on base bdd0b7720 | `# tests 26 # pass 1 # fail 25` (the 1 that passes is the "1-1 has no rung" guard) | logs/hl1-base-red2.txt |
| 1 New tests, mine at 742d0e1e3, with every 1-1 ladder test | `# tests 70 # pass 70 # fail 0` | logs/hl1-flight2.txt |
| 2 Help, Dot's guide, lesson and story files and their importers (helpLadder*, helpOfferCard, stuckHelper, dotStuckHelp, dotGuide*, dotLines, dotTeach*, dotTips, lessons, softFall11, touchJumpHelp, components/dot ...), at 742d0e1e3 | `# tests 418 # pass 418 # fail 0` | logs/hl1-help-suites-742.txt |
| 2 Full unit suite (CLAUDE.md list) at 0557c5d6e (742d0e1e3 adds one line and one test on top) | `# tests 5008 # pass 5005 # fail 0 # todo 3` (inherited TODOs: R-165.312, 4-3 wall check) | logs/hl1-full-0557-counts.txt |
| 2 tsc | clean at 742d0e1e3 | (no output) |
| 2 generalitycheck | `91 engine files ... 26 literals, 26 known` / `PASS` | logs/hl1-generality.txt |
| 3 Lock vs bdd0b7720 (4 layouts x both settings, 816 builds) | `lock: 102/102 stages unchanged` | logs/hl1-lock-mine.txt |
| 4 Real page, 3-6 liana after 3 splashes | the still below, plus the page log | logs/hl1-page-mine-3-6-*.txt |

**What the tests fly** (real engine, 30 fps, real put-backs):
- 3-6's liana over its water, let go backward into the water: both settings x touch / pad / keys. The line comes once, at the 3rd, and a
  4th says nothing.
- 3-2's root dropped into its water: the creep line on touch, both settings. On pad and keys nothing is said and the recorder logs
  `untaught`.
- A 1-2 gap: both settings x 3 shapes.
- Standing past resets the count; 20 s and a pause do not.
- The stuck helper waits while a rung line is up.
- Rule 2: a line still waiting is dropped when he stands past its piece.
- Rule 3: a line unseen for 45 s is said again at the 4th put-back, then never once seen.
- Quiet keeps the mark.
- Her queue with an unread lesson card ahead: 1-1's line and the rung's line come when the card fades or is tapped. On base, 1-1's line
  is dropped at 15 s.
- `HelpLadder.unsay`.

**sayspage:** the tool runs only on stages whose last giant is a "closing" (sayspage.mjs bails otherwise). 1-1, 1-6 and 3-6 also lay no
engine story lines (`proto.hints` has no `story`), so their story lines are Dot's timed asides. So I ran the same check myself:
`logs/rungpage.mjs.txt`, the real page at 390x844, the real DotGuide, cards read off the DOM, every put-back confirmed by the engine's own
loseLife/softFall. It ran on 3-6, 1-6 and 1-1, both settings, default help and Quiet, on base and on mine.
- **Story cards, base vs mine:**
  - 3-6: the same story card in all 4 runs ("Grandma rang a bell when somebody was coming home. Mostly me.").
  - 1-6 and 1-1: none in either tree in the window.
  - Every story line base showed came on mine too.
- **The rung's line on her card:**
  - 3-6 Easy: about 5.4 s after the respawn.
  - 3-6 Normal: at once.
  - 1-6 Easy: 13.9 s. 1-6 Normal: 18.2 s. On 1-6 it waited behind the unread "Run through petals" card. Before ruling B it was dropped
    unseen there.
  - Quiet: never on the card, on every stage.
  - 1-1: the ladder's line on the card, the same as base.

**Stills, 3-6 Easy, Dot's line after the 3rd splash** (he is back at his flag; the liana is to the right, off screen):
![upright](3-6-liana-3rd-splash-upright.jpg) ![sideways](3-6-liana-3rd-splash-sideways.jpg)

Polish check: the card is readable, sits clear of Pokey and the HUD in both orientations, and its "+1" shows the card waiting behind it.
Rough spot, named: she shows the card about 6-7 s, then it goes (1-1's LINE_UP_S rule).

## UNTAUGHT: piece kinds and control shapes with no line (Dot says nothing; for Matt's words)
| Piece | Touch line (taught today) | Pad | Keys |
|---|---|---|---|
| Root / rope creep (`creep`) | "Slide your thumb to creep along." | none | none |
| Moving platform (`ride`) | "Flick up when it swings close." | none | none |
| Drifting log on water (`drift`) | "Flick up when a log drifts close." | none | none |

Not keyed at all (no rung): trunks, a rope's drop, hits from animals, slides, tides.

## 1-1 tests changed
None. Every 1-1 ladder test file is whole and green (`helpLadder*.test.ts`, inside the 70 and the 418). New 1-1 tests (lead's item 4):
`helpLineWait.test.ts` (the queue with an unread card, through helpGuideLine, RED on base; `HelpLadder.unsay`).

## Found, not mine
- A help line waits behind an unread lesson card up to about 30 s before it shows (3-6: 9 s; 1-6: 14-18 s). Ruling B makes it come, not
  come fast. Option C (the help line takes the card from an unread lesson card) was not built.
- The World 1 liana stages (1-6, 1-7) have ground under their lianas, so a World 1 liana never sets him back. A child's liana splash is a
  World 3 (and up) case.
- `sayspage.mjs` cannot check a stage without a closing giant.

## Learned
- RealPlay switches `watchForStuck` off as cosmetic, and reports every line on screen at once. A test of the stuck helper or of an unseen
  line must put the engine's own method back (`Object.getPrototypeOf(e)`).
- On the real page, take the still 1 s after the card appears: it is still coming in before that.

## Hours and cost
11:11 PM to 12:34 AM ET (stopped by the weekly limit), then 10:58 AM to this report: about 2 h 10 min of work. Cost: get_session reported
$12.88 at 12:12 AM ET; the final figure is in the message to the lead.
