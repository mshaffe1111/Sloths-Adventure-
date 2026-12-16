# DIRECT-43: 4-3 "Not in a Hurry" as data (branch t-direct-43)

**STATE at 6:03 PM ET (container `date`), head 05d796f1d.** The level is laid on c0d7e0a8f, with every engine head the lead sent merged:
- pad f57c53649 + 419951bf1;
- t-eng-43a-all d3f0aa8e8 (find, settle, mist band);
- toys 5008aae64;
- job 6 + job 8 (ENG-WIND).
castBots 1-40, all tiers, both settings: every run reaches the shrine, none under 2:00 (raw), 0 strands. Rescues: child 18, expert 6,
middle 3, kid 1. adult Easy median 125.0 s.

**EXACT NEXT STEP:**
1. The lead's open rulings (messages 6:00 and 6:03 PM):
   - the Easy length gap after his stall rule: about +24 s;
   - kinder mist hops (gaps 110 -> 80, turn up +70 -> +50);
   - where Dot's molting line goes now that 'near' sits over the finale;
   - the finale's two-storey bud, which waits for patienceLocks to settle every empty risen pad (ENG-43A).
2. Merge ENG-43A's head for finds.test/findsPlaced.test (count a patience spot's find) and their room 6/7 stall fix when the lead sends
   them.
3. Then, on the final head:
   - castBots 1-40 again;
   - the lines trace (LEAD-1209 pagebot + trace.py: the fern x 620, the mist x 7400, the note, the panel x 12060, the great bud);
   - the lock vs 38e7b6f0d (scratchpad lock-base, or record it again);
   - drawcheck 4-3 both ways, paintcheck 4-3;
   - the unit suite in deploy.yml's 6 shards;
   - stills of every beat both ways.
- seedlist --check does not apply: direct levels have no proven list.

Times below are this container's `date` (ET).

## Base and what came in
- t-direct-43 was cut from **38e7b6f0dd5** (t-eng-43a-art; the lead's GO, with the full hash he corrected).
- Merged: t-eng-43a-pad **f57c53649** (the painted pad) and **419951bf1** (the pad dims in shade). Each is by hash and was accepted by the lead.
- The 4-2 data lines, so that 4-3 is checked under the shipped rules (the lead's GO):
  - (1) `skills.ts` glide `requiredFromStage: '4-2'`: the one line from t-direct-42 5678caf35;
  - (2) `finds.ts`: FIND_STAGE_IN 4 `{ keepsake: 2, note: 3 }`, and w4_keepsake's hint and DOT_HINTS row, as release-0.10.13 f20c3885b
    has them. DOT_HINTS w4_note is the lead's new text. The base's icon `'ribbon-knot'` is kept (the release's `'ribbon'` predates the art).

## What the level is (src/game/direct/level43.ts)
Eight rooms, x 0..16000, ground G 1500, shelf S 1340, upper floor U 1080 (one storey of 260 over S), the order room's shelf HIGH 820.
1. One frond, stand 980..1100, gap 700 to the far floor. A catch floor sits 300 under the gap, with a vine back up. Dot is silent
   (but see Rough, item 1).
2. The spot is up a little climb (one 80 px step) on the shelf at S; its frond spans 700.
3. A bud at the face's foot (5350..5500) lifts him 260 to U.
4. The mist: stand 6880..7000. Hidden ledges 220 wide and 110 apart: 7110, 7440, 7770. The far floor is at 8100. A catch floor at
   U+300 has vines up to the stand and to ledges 1 and 3.
5. Meeca's leaf (8500..8620). Dot reads finds.ts w4_note word for word. A heart and a flag follow, then the panel 'bloom.hurry' at 9700.
6. The order: bud B (10050..10170) lifts him to a petal shelf at HIGH. Frond A (10780..10900) shades B and is the way on.
7. The crumble: the lone frond spot r7 (Normal only) stands on a crumbling shelf that breaks after 1.1 s, before it can fill. The room
   below is at S, and in it bud r7b (13110..13260) lifts him to the far floor. The vine back up was REMOVED after the first bot pass.
8. The great bud (exit-130..exit-20) holds the shrine shut. Dot says the lead's line, "A Heartbloom! And it's sitting right on the
   shrine door." The shrine is at x 15700.
- Petals: 33, both settings. Easy: every fill faster, no r7 frond, a flag and heart before room 6 and before the great bud, and a heart
  at every flag.
- Stage row: `S('sprint', 'Not in a Hurry', 'Take your time: the ferns grow for anyone who waits.')`, the lead's words.
- Panel: `storyStage.ts` 'bloom.hurry', a new chapter (w 4, day, sparkles, no painted plate).

## Named cuts and gaps (not mine to fix)
- THE POOL in room 5 is CUT (the lead, 3:34 PM). World 4 has no rest-pool piece, and softWater's global waterY drowned the lower floors.
- KEEPSAKE: none in 4-3. It is 4-2's (the lead's Q2).
- EASY'S SILENT SPARKLE: no such piece exists. Easy is laid without it (the lead's Q3; an engine piece, carried).
- MIST BAND: PatienceRow has no `area`/`view`, so the mist is drawn as puffs over each ledge, which shows where they are. Upright, the
  room's ledges do not fit one screen. This is with the engine line.
- THE NOTE FIND: a Keeper's Bell is collected on touch and shows its card, so the words would show twice. It is off until the engine
  line's silent patience-spot find lands.

## The bots (castBots 4-3, seeds 1-2, both settings: logs/castbots-s1-2-first.jsonl)
- Every run reached the shrine. Every run but child Easy had 1-4 rescues, in two places, both traced (two or more runs each):
  - (A) Room 6: after riding bonus bud B up, the bot paces the shelf ("the way on is 260 px down") and never drops off its end.
    It is identical with the shelf's petals removed and with the shelf as a block.
  - (B) Room 7: after the fall, the bot turns back to the near face and never walks to bud r7b, 330 px ahead.
  - Both are the bots' route recovery: ENG-WIND job 8.
- A DEAD END in every rising bud (found while proving room 7's fall, reported 3:41 PM): ride a bud up, step back off the done pad, and
  he is stranded below. Rooms 3 and 7, and the 4-32 toy. This is ENG-43A's fix (the lead's ruling (a)).

## Checks (counts lines from the logs)
| check | result | log |
|---|---|---|
| tsc | 0 errors | - |
| layDirect + the level check (patienceLocks included), both settings | `ok: true, errors: []`, 33 petals each | - |
| registrycheck 4-3 | `a hand-made level, its sheets registered (its preload row covers both settings' builds)` | - |
| directLevel43.test.ts | `# pass 6 # fail 0` | - |
| climbTime.test.ts | `# pass 5 # fail 0`: the exact set ['4-1','4-6'] replaces `>= 3` (the lead: 4-3 is 'sprint', not a climb) | - |
| paintcheck 4-3 --known | `PASS, no new painted style falls through to code terrain (0 known ids seen...)`; the known list has no 4-3 ids to take off | logs/paintcheck-4-3.txt |
| drawcheck 4-3 alone, both ways | `PASS (99 s)`; note shrunkOver2_5x 2.00 at x 10110 (reported; fails over 32) | logs/drawcheck-4-3.txt |
| unit suite (8c1da565e) | RUNNING. Red so far: climbTime (fixed in 12c083291); findHints (`w4_note: 12 words`, the lead's words); finds.test:36 and findsPlaced.test:17 (no note find until the piece lands) | logs/units-8c1da565e.txt |
| castBots 1-40 / seedlist / lines trace / lock | ON HOLD for the engine fixes | - |

## Stills (stills/, 390x844 and 844x390 at 2x, from the real game; I looked at every one)
- Normal: 36 beats x 2 (logs/stills-normal.txt).
- Easy: 15 beats x 2 (logs/stills-easy.txt).
- The stills were taken with a scratch copy of tools/direct/shoot.mjs. It pins only his x, so a bud's pad lifts him, and each still has
  its own wait.

### Rough, plainly
1. Room 1 is not silent: wayside.ts world 4 stage 3, Dot's 'start' line ("Don't look at my tail...") stays up through rooms 1-3.
   This is the lead's words file.
2. Dot's note card from the leaf stays up 40 s or more with no tap. Normal's card shows no tap prompt, and Easy's says "Tap here when
   you've read it". At 8950 the panel opened over it (still 19). The panel was moved to 9700; the engine rule (a panel waits for
   Dot's card) is the real fix.
3. The mist puffs and the upright fit (the band gap).
4. The order room's petal shelf draws as a plain slate bar ('branch' thin 24, as in the 4-31 toy).
5. Old 4-3 words still elsewhere: pokeyJournal '4-3' (wet steps, the fall plug) and journalMet capuchin '4-3'. These are the lead's
   words files.

## Changes after the first report (the lead's rulings, 3:58-4:51 PM ET by his clock)
- Words, each the lead's:
  - Dot's molting wayside line moved from 'start' to 'near'. It comes up at about x 13,500, clear of the crumble room. Stills:
    stills/4-3-normal-near-line-*.
  - The w4_note hint is 11 words.
  - The journal's '4-3' row is the new level's line.
  - The capuchin is out of the 4-3 road stages.
  - Dot's fern line (say.4-3.fern) is at x 620 in room 1, and her mist line (say.4-3.mist) at x 6100 in room 4. Each is one row in
    dotLinesData.ts with teach: true, and each is pinned in directLevel43.
- Tests that pinned the OLD 4-3 by id now find their subject by property (old pin -> new property). Each one throws when it finds nothing:
  - badges.test:164: '4-3' -> ROAD_STAGES.capuchin[0];
  - stageSheets.test:22: lvl('4-3') -> the first of W4_FALL_STAGES. stageSheets.ts W4_FALL_STAGES loses '4-3' (data; :75 green);
  - w4Runtime #3, #4, #5, #7, #16: RealPlay('4-3') -> w4With(what, has), the first of 4-1..4-9 (seed 1) with the piece. #16 (a boulder
    over a floor) is green.
- STILL RED, "waiting on ENG-43A's toy rows" (the lead's ruling):
  - w4Runtime #3 (pool fed by a plugged fall), #5 (plain surge) and #7 (thief): no World 4 stage has these pieces any more;
  - w4Runtime #4 (pouring water): the test's own spacing fails on 4-8's fall.
- w4Runtime #14 judges a direct level's laid lines by what Tips lets up (RealPlay.shows 'reminders').
  - Plant: drop teach and story from the fern row -> '4-3: nothing Tips shows says "fern"...' RED. Restored.
  - Dropping teach alone stays green: a laid story line is said with laid: true, which Tips lets up.
  - The generated W4 stages on this base miss 10 lines on Tips: 4-1 rock and fern; 4-2 chime; 4-4 rock and chime; 4-6 rock and
    eaglet; 4-8 water, monkey and chime. The check is scoped to direct levels; those 10 belong to the engine line.
- The tests naming '4-3' / 'Waterfall Steps', each run alone (logs/tests-naming-4-3.txt): 11 files in src/. tools/ has no test that
  names them. Tool data that names the old 4-3 (moveladder, propsupport, e3known, inventory, catalog-map json; shot-painted-swaps.mjs)
  is run by no workflow.
- Lock vs 38e7b6f0d: `lock: 99/102 stages unchanged`.
  - 4-3 (the new level).
  - 4-2: collectibles (the keepsake's FIND_STAGE_IN line).
  - 4-6: platforms, catches, dress, kitDecor (glide required from 4-2).
  - The lead accepted all three as intended (logs/lock-head.txt).
- The real page (LEAD-1209 pagebot, adult, Normal, upright): both teach lines are on Dot's card (fern 2.5 s x 659; mist 37.6 s x 6213).
  - The panel comes up under Dot's still-open note card (s04). ENG-CAM39 15/15b fix that on the union; I skipped them here because of
    the conflict.
  - The run ended at 68 s, x 10155 on a bot-tool error: firsttimer.ts:9563 `process` in the browser, room 6, job 8's case.
  - 0 page errors, 0 console errors, 0 hits.

## Merges since (the lead's GOs, 5:19 and 5:22 PM ET by his clock)
- t-eng-43a-all **d3f0aa8e8**: the leaf's silent find, the bud settle (an empty risen pad sinks back after 0.8 s, so no dead end) and the
  mist row. Clean, tsc 0.
  - Laid with it: room 4's mist as ONE band (area 860..1420 over x 6800..8250, view 7550,1040), and the leaf's row `find: 'w4_note'`.
  - directLevel43 pins both.
- t-eng-43a-toys **5008aae64**: the falls toy 4-35. Clean.
  - w4Runtime #3, #4, #5 and #7 run on it: old pin RealPlay('4-3') -> the toy (onFallsToy, as fallsToy.test does). Each asserts the
    toy has its piece. w4Runtime is 16/0.
- After each merge: the tests naming '4-3', with the find, settle, band and toy tests (logs/tests-naming-4-3-d3f0.txt and
  logs/tests-naming-4-3-5008.txt): every one green, except finds.test:36 and findsPlaced.test:17.
  - Those two count only collectibles of type 'find', so the leaf's silent find reads as 0. The fix is to count proto.w4.patience[].find
    too: either a test change on ENG-43A's piece or the lead's call. Asked 5:28 PM.
- Carried, the bots' fault, not the level's: 3 bot rescues (kid Easy s1, expert s1: the climb-back by a trunk), until ENG-WIND's vine rule
  8b (the lead, 5:22 PM).
- The full unit suite started on 8c1da565e was STOPPED at the 2-hour background limit before it finished. It is to be run again in
  shards after the last merges.

## The longer level (the lead's rulings 5:58 PM onward)
- Room 2: a two-frond chain (r2 to the mid ledge 4600..4820, r2b on to 5520), with a vine back to each frond's own stand.
- Room 3: one bud lifting two storeys (rise 520, S to U). Two stacked buds made patienceLocks read a lock.
- Room 4: five hidden ledges with a turn up (+70). No catch floor: soft water (waterY 1880, under every floor) sets him back on the
  mist's stand. The mist is ONE band (area/view).
- Finale (room 8): a mist (3 ledges), then a frond (700), then the great bud. The approved two-storey bud is OUT: patienceLocks read it
  with r7b as a soft lock (it does not settle a pad he did not walk off). That is ENG-43A's search.
- Fills +1 s Normal, +0.5 s Easy. Width 21,000. 33 petals both settings. The level check is clean on both. directLevel43 6/0.
- castBots 4-3, seeds 1-40, both settings, all tiers (logs/castbots-final-*):

| tier | Normal | Easy |
|---|---|---|
| kid | 39/40, med 149.3 | 40/40, med 128.5 |
| adult | 40/40, med 144.5 | 40/40, med 125.0 |
| child | 32/40, med 397 | 30/40, med 245.7 |
| middle | 39/40, med 208.4 | 38/40, med 170.6 |
| expert | 34/40, med 183.4 | - |

  - 0 under 2:00 raw. After the lead's stall rule (room 6 about 9.3 s each), adult Easy is about 115.6 s: about 24 s short of 2:20.
- Stills of the new rooms (stills-c0d7/, both ways), looked at.
  - Rough: the mist band fills the sideways screen white.
  - Rough: the shown ledges are plain slate bars (the unpainted thin shelf, the lead's art job).
  - Rough: Dot's molting card ('near') now lands over the finale.

## Learned
- Run the bots on every toy shape a level reuses. The 4-31 shade toy (a bonus bud) was never botted. Its gap cost this level its
  first pass.
- A one-way lift makes a dead end the moment the player can walk back off it. The soft-lock search must walk back after every ride.
