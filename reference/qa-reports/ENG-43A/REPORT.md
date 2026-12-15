# ENG-43A: 4-3 "Not in a Hurry"'s engine pieces (code head 2640f6e8c, base ae51d398c)

**JOB 1 ACCEPTED by the lead, by hand, at 2640f6e8c (9:48 PM ET).** The art part (ENG-43A-art, --base 2640f6e8c) waits on Matt's
approval of the paintings. Job 2, the frond toy, is on t-eng-frond41; its logs are on that branch.

**EXACT NEXT STEP (if this session has stopped):**
1. If `touched-2640f6e8c.txt` has no `EXIT` line, its run died. Run it again in a clean worktree at 2640f6e8c:
   `npx tsx --test --test-concurrency=3 $(npx tsx tools/team/touched.ts ae51d398c | grep -v '^#')`, logged with the same first line and
   `# file` lines.
2. Name any red that is also red on ae51d398c as inherited, with its base counts line.
3. Then ENG-43A-art, once the lead's paintings are in `reference/art/hf43/cut/`:
   - put each painting in `src/assets/w4-43/` and add its catalog row;
   - draw it in `w4Play.ts drawBud`, a CODE STAND-IN today;
   - run that job's own touched list with `--base 2640f6e8c`.

Brief: `reference/handoffs/briefs-1214/eng-43a.txt`. The lead ruled at 6:29 PM and 6:56 PM ET: piece 1 is a tool fix plus both todos
removed, with no engine change. The lead accepts the logic as ENG-43A, and the art is its own job. Status is in the table and runs below.
All runs are in clean worktrees unless the row says otherwise.

## What changed (file:line on 2640f6e8c)
- **Piece 1, the wall check's bottom.** The engine already had it on the base: `physics.ts:1116` blockBeside
  (`feetY - height < block.y + block.height`), used at `engine.ts:3113`. Nothing in the engine changed.
  - `w4Runtime.test.ts:392`: the todo flag is removed and the test text is unchanged; a comment above it names the plant.
  - `w4RealReach.test.ts:21`: OPEN is empty.
  - 4-3's real red was the tool. `realReach.ts:760-761` prepareTime now waits only for the surges a move goes through: from where he sets
    off, by his take-off, to where he aims to land. Before, it counted every surge within 900 px. Two surges half a beat apart are never
    quiet together, so it never found a moment to move.
- **Piece 2, the bud.**
  - `patience.ts`: kind 'bud' (:13), rise, exit, say, look and shades (:36-46), `PATIENCE.lift` 60 px/s (:67), `spotY` (:84),
    stepPatience (:97): it opens, then lifts while he is still, stops where it is, never sinks, and stays at the top.
  - `w4Play.ts:319-350`: the pad goes up and carries him; the leaf's note goes out through the host's say; exitShut (:835);
    drawBud (:1281), which is a code stand-in.
  - `engine.ts:3958`: the great bud holds the shrine shut, and Dot says the bud's own words. The host's say is at `engine.ts:10700`.
  - `types.ts:386`: `Platform.rises`. `lift.ts:66` pickFloor: a floor that rises wins a tie, as a moving one does. The pad grows flush out
    of the ground and must carry him. The lead asked for a behaviour field, not the picture's name.
  - Row shape: `direct/lay.ts` Beat.patience and PatienceRow. layPatience (:1103) lays the pads, bridges and hidden ledges; patienceFaults
    (:1136) checks them.
- **Piece 3, the shade.** `patience.ts:117` inShade. A grown spot shades the spots it lists, and a shaded spot does not fill; what one has
  already done stays done. The engine reads it at `w4Play.ts:324`.
- **Piece 4, no soft lock.** `puzzleCheck.ts:820` patienceSolved: the level check walks a bud's pad as a lift. `puzzleCheck.ts:842`
  patienceLocks searches every growing state and its shades for one with no way to the exit. It runs once from `levelCheck.ts:558`, and
  only where the order can matter (a shade, a rising bud, a great bud), so no existing stage is searched.
- **Piece 5, the bots.** `firsttimer.ts:356` STILL_SKILL and stillPlan (:3753): he walks onto a spot ahead and stands with no thumb until
  it is full, then goes on. `firsttimer.ts:3574` budHolds: a great bud is waited with, not read as a sealed door. `firsttimer.ts:8481`:
  no off-route rewind while he stands on a spot.
- **Piece 6, Meeca's leaf.** It reuses 'bud' with rise 0 and look 'leaf'. Dot reads `say` word for word, once, as it opens. It holds
  nothing shut. Her line goes out as her story line, laid by the level: `engine.ts` host say uses `{ who: 'Dot', laid: true }`.
  - Found in the stills at 7:16 PM and fixed in 2640f6e8c: as a plain line, the engine said the note but the screen never showed it on
    Tips. The test now checks the line's kind: RED before, GREEN after.
- **Toys** (`threadFixtureStage.ts` TOYS, all on 4-1's config):
  - 4-30 the bud and the great bud: `direct/budHarness.ts`
  - 4-31 the shade: `shadeHarness.ts`
  - 4-32 the bots' row with a frond, a bud, the mist and a great bud, each the only way on: `stillHarness.ts`
  - 4-33 Meeca's leaf: `noteHarness.ts`
- **Tests:** `budRow.test.ts`, `shadeRow.test.ts`, `stillRow.test.ts`, `noteRow.test.ts`.

## The proof (counts lines copied from the logs; paths under reference/qa-reports/ENG-43A/)
| bar item | counts line | log |
|---|---|---|
| piece 1 (i): the twin surges climbed in RealPlay, both settings | `normal: CLIMBED p89 -> p94; ... frames pushed back while pressing on 0 ...; died false` / `easy: CLIMBED p89 -> p94; ... pushed back ... 0; died false`; the tool's own search: `shrine reached true; missed 0; traps 0` both | p1-surge-replay.txt |
| piece 1 (ii): 4-3, 16 rolls | base `# pass 0 # fail 0 # todo 1` (9 rolls fail: 1,38,149,223,297,408,482,519,556), head `# pass 1 # fail 0` | rr16-base-4-3.txt, rr16-head-4-3.txt |
| piece 1 (ii): other W4 stages, 16 rolls | 4-1, 4-2, 4-5, 4-6, 4-7: `# pass 1 # fail 0`, base and head; 4-8: `# pass 1 # fail 0`, base and head; 4-4: `# fail 1` on both, the same 336 problems word for word, INHERITED. Head runs on dec929206 (realReach.ts unchanged since) | rr16-*.txt, rr16-4-4-inherited.txt |
| piece 1 (iii): the plant | the todo flag is removed and the test text is unchanged. With blockBeside's bottom removed: `not ok 1 - walking along the floor under a boulder ...` `the boulder above moved` | plants-2640f6e8c.txt |
| touched set (434 files: every `# file` once; 6 chunks, two at a time, each appended verbatim) | chunks 0-4: `# tests 508/535/600/628/498` with `# fail 0` each (1 todo, R-165.312); chunk 5: `# tests 773 # pass 768 # fail 4`. All 4 are tools/validate/validate.test.ts 40-43, identical on base ae51d398c (`# tests 43 # pass 39 # fail 4`): INHERITED. The lead ruled (A) and accepted job 1 by hand, 9:48 PM ET. The first whole run was stopped and the second lost to a container restart; both are kept as history | touched-2640f6e8c.txt, chunk5-inherited.txt, chunk5-2640f6e8c.txt |
| lock vs ae51d398c (one run on the head, --check the base's record; first line names 2640f6e8c6b7...) | `lock: wrote 3264 builds of 102 stages` `lock: 102/102 stages unchanged` EXIT 0. No mover: 4-3 and 4-8 did not move either, since piece 1 has no engine change. The base record: `lock: wrote 3264 builds of 102 stages` EXIT 0 | lock-head-2640f6e8c.txt, lock-base-ae51d398c.txt |
| tsc | `TSC 0` (in my tree; the touched worktree builds the same head) | - |
| generality | `generality check: 103 engine files ..., 26 literals, 26 known` `PASS` | - |
| drawcheck, the four toys both ways | `played 8 of 8 asked (scenario x orientation)` `PASS (243 s ...)` EXIT 0; its only notes are on paintedScenery.ts:102, not mine | drawcheck-2640f6e8c.txt |
| plants: each planted alone, its test run, then put back | 9 of 9 RED: the wall's bottom; pickFloor ignores `rises`; the great bud holds nothing; the shade ignored; the soft-lock search finds nothing; the note not read; the bud never lifts; the note as a plain line; STILL_SKILL off (the kid held at the gap) | plants-2640f6e8c.txt |

## Pictures (real game, 390x844 and 844x390 at 2x; pics/, 26 stills, log pics/shoot-2640f6e8c.txt; script shoot43.mjs)
- 4-30: the bud closed, opening, lifting (he rides the pad, its stalk under it), and at the top level with the high floor; the great bud
  with Dot's line on screen ("The big bud is closed over the way. Maybe if we wait with it?"), then open.
- 4-31: the frond unrolled, then the bud in its shade.
- 4-32: the frond's bridge, the mist settled with the hidden ledges shown, then the mist coming back with Dot's line.
- 4-33: the leaf shut, then open with Dot reading Meeca's note word for word in her card.
- **What looks rough (named plainly; for ENG-43A-art and the level):**
  - every bud and leaf is a CODE STAND-IN (a flat green ellipse and pink petals), not ready;
  - the small bud is drawn at the pad's right edge, half over the face;
  - the great bud stands beside the shrine door, not closed over it, and Dot's card and Pokey hide most of it;
  - the leaf is an oval behind Pokey, so the note's page is hidden by him;
  - a shaded bud does not READ as shaded: in 4-31 the frond that shades it is 700 px away, and the stand-in only dims it a little. The
    painting needs a shaded look, or a leaf-shadow over it, and the level should put the frond over the bud;
  - under load the 4-31 frond still was taken at 0.90 open in the first run; in the second run it was full.

## Found, not mine
- 4-4: 16-roll realReach fails rolls 149, 334 and 408 on the base and the head, with identical problems (rr16-4-4-inherited.txt). The lead
  carries it.
- The bots do not model the mist's hiding: they see a hidden ledge always. The mist toy proves the bot stands until the mist settles. It
  does not prove a bot remembers the way.

## Learned
- Check a brief's premise in the code first. Piece 1's engine fault was already fixed on the base; the red was a tool's timing.
- In the level check (World 4), a run-up double jump with the leaf crosses about 420 px. A frond's gap must be about 600 px or more for the
  frond to be needed. The soft-lock search caught my own first toy: ride the bud up, go back down for the frond, and he is stranded,
  because the bud never comes down.

## Hours and cost
Session created 6:17 PM ET. The logic head was frozen at 6:53 PM ET (dbdb6daaf) and its accept runs started at 6:54 PM. They were stopped
at 7:16 PM when the stills showed the note fault. The code head 2640f6e8c was frozen at 7:20 PM, and its accept runs started at 7:23 PM. Cost: PENDING (get_session shows no cost).
