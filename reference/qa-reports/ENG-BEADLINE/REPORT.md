# ENG-BEADLINE: 3-8's bead-room lines on the page, and the time model sees a bead room

Base: merge 75dc2f887 = t-eng-tests 2c04f866c + t-direct-38 5b81ec8953cd4e4556bffeffc1950622ba813400 (the lead's ruling A; the
levelCheck CheckOptions both-add kept both `slots` and `beads`). Branch t-eng-beadline. Opus 5.5, high. Same session as ENG-SLOT,
ENG-HUSH, ENG-TESTS. Start 5:11 PM ET (date). Final pushed 5:55 PM (date): about 45 min. Hard stop 6:20 PM. Early head ca698acf6 (5:14 PM, fixes 1+2), then
8da481fd5 (5:30 PM, fix 3). FINAL CODE HEAD: 8da481fd5481eb8dcc5be3f27cab98b7099b9b56 (the final commit adds only this report and logs, without [skip ci]).

## What changed
- (1) THE HOLD LINE. Cause (code): 3-8's bead row `say` ("Ooh, it's warm.") reaches the kit as RoomTips.hold; its switchboard row is a
  STORY row (dotLinesData.ts say.3-8.bead); the kit's tip (engine.ts kitHost `tip`) sent it bare (`this.guide`), so it was engine story
  chatter: Tips (Normal's default) drops that (ENG-36K's very fault for laid lines) and the room hush held it on Easy. Fix: the kit's tip
  says a story-row tip as the level's own line (`sayLaid`: who Dot, laid); every other room tip exactly as before (`dotLines.ts
  isStoryRow`). LIVE rooms with a story-row tip: 3-8's hold and roll only (every live stage, layout 1, both settings: 70 rooms, 174
  tips; logs/story-row-room-tips-live.txt), so no other room's routing moves.
- (2) THE FIREFLY LINE. `dotTips.ts zoneLineHushed(z, lamp, beadRooms)`: a dark zone (still or not) whose x-range a bead room's box
  covers says no fallback (3-8 lays no fireflies; the carried bead is that dark's light), as ENG-36L made it for the lamp; engine.ts
  passes its bead rooms' boxes (`beadRoomBoxes`: a kit room whose item is the bead).
- (3) THE TIME MODEL. `stageTime.ts TIME.beadPiece = 2.0`: each light-only ledge and cradle of a bead room costs the typical player
  2.0 s over walking, scaled by speed as climbs are. MEASURED: castBots on 3-8, seeds 1-4, both settings (castbots-3-8-beads.txt): kid
  quickest 151.0 s, adult quickest 146.8 s; every run 41 tosses/throws, 42 fetches, 3 cradles; the model without it 90.6 typical / 73.6
  fast; 3-8's bead room 26 ledges + 3 cradles: (151.0 - 90.6) / 29 = 2.08 s, taken down to 2.0. After: typical 148.6 (<= 151.0), fast
  120.7 (<= 146.8), over the floors 125 / 95.
- `src/game/beadLine.test.ts` (new): (2)'s hush both ways (bead room covers / elsewhere / none / another zone / the lamp as before);
  (1) a story-row room tip goes out laid by Dot, a tip row stays a tip; (2) 3-8 walked in from the start, both settings: no firefly line.

## Proof (logs in `reference/qa-reports/ENG-BEADLINE/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | exit 0 | inline |
| the merge base: 3-8 and 3-6 validate | [] both settings, 0 walk-under slots | merge-3-8-validate.txt |
| beadLine.test.ts | `# pass 4 # fail 0` EXIT 0 | beadLine-test.txt |
| PLANTED: the bead-room hush off | both 3-8 walks RED: the engine said "So dark. Follow the fireflies." first | planted-hush-off.txt |
| PLANTED: the story routing off | the laid test RED | planted-story-off.txt |
| PAGE: 3-8 adult Normal UPRIGHT (REL-1211's pagebot, vite, my early head ca698acf6 merged into t-direct-38 d55ae118b: scratch 403b1c48d) | drip reached 5.3 s; hold card "Ooh, it's warm. Put it down! Let it look for us." 6.1 s x1329; no firefly line; cards in order; shrine, 0 rescues, 0 page errors; "Did... the dark just blink?" said at 78.9 s | page-3-8-adult-normal-upright.txt |
| PAGE: 3-8 kid Easy SIDEWAYS | drip 5.0 s; hold card 6.2 s x1391; no firefly line; cards in order; shrine, 0 rescues, 0 page errors; the blink line 84.1 s | page-3-8-kid-easy-sideways.txt |
| PAGE: 3-6 control adult Normal upright | all 7 laid lines in order, no firefly line, 0 page errors (no story-row room tip, no bead room: cannot move) | page-3-6-adult-normal-upright.txt |
| (3) every stage's estimate before/after (stageQuality's three layouts) | 276 lines, only 3-8's three differ: typical 90.6 -> 148.6, fast 73.6 -> 120.7 | estimates-*.txt |
| stageQuality's time test | `# pass 1 # fail 0`; PLANTED beadPiece 0 -> RED `3-8@null: typical 91 s` | stageQuality-time.txt, planted-bead-model-off.txt |
| touched subset (the lead's ruling: importers of dotTips, dotLines, dotGuide, dotGuideWatch, dotGuideHelp + beadLine.test: 50 files; the rest of touched's 67 rides on REL-1211's phase-2 delta) | `# tests 538 # pass 538 # fail 0` EXIT 0 | touched-subset-run.txt, touched-subset-list.txt |
| stageTime's 17 importers | `# tests 207 # pass 207 # fail 0` EXIT 0 | stageTime-importers-run.txt |
| lock --layouts 16 vs 75dc2f887, on 8da481fd5 | `lock: 102/102 stages unchanged` EXIT 0 (a first head check was garbled by a duplicate run of mine on the same log; stopped, re-run clean) | lock16-base.txt, lock16-head-8da481fd5.txt |
| generality | `PASS` | generality.txt |

Note: the touched subset ran in the worktree I moved from ca698acf6 to 8da481fd5 at 5:30 PM for the lock (the only code difference:
stageTime.ts), so files it loaded after that saw the final code.

## Learned
- A room's tip that is a story row must go out as the level's own line: the page's help setting and the room hush treat bare engine
  story lines as chatter. RealPlay's sim.said skips both, so only a page play shows it.

Cost: ENG-SLOT, ENG-HUSH, ENG-TESTS and ENG-BEADLINE ran in one session: get_session usage.cost_usd $53.11 at 5:55 PM (read from get_session; an earlier draft line typed a wrong figure) ($14.81 at
ENG-SLOT's start); not split per job.
