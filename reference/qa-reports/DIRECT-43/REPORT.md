# DIRECT-43: 4-3 "Not in a Hurry" as data (branch t-direct-43)

**EXACT NEXT STEP (the level is ON HOLD for two engine fixes, the lead's ruling 3:38 PM and 3:44 PM, ET by his clock):**
1. When the lead sends each accepted head, merge or cherry-pick it by hash:
   - ENG-WIND job 8: the bots re-anchor after a ride or a fall (t-eng-bot43, with job 6's 6fae6bce3 and db2960184);
   - ENG-43A: a done bud's empty pad settles back, and patienceLocks walks back after a ride;
   - ENG-43A: the patience spot's silent `find`. Then add `find: 'w4_note'` to the leaf's row (r5) and keep its `say`.
     `finds.test:36` and `findsPlaced.test:17` go green with it;
   - ENG-43A: the mist band's `area`/`view` on PatienceRow. Then lay room 4's band: one bank over the room, the view at the way's middle.
2. Then run, in this order:
   - `npx tsx tools/inspect/castBots.ts --stage 4-3 --seeds 1-40 --setting both --rows ...`. The bar: every tier reaches the exit,
     no run under 2:00, quick median >= 2:20, 0 strands, rescues named;
   - seedlist --check, both settings;
   - the lines trace;
   - the lock check against `/tmp/.../lock-base.json`, or record it again on 38e7b6f0dd5;
   - drawcheck 4-3 again if the band changed the drawing;
   - stills again for rooms 4, 6 and 7.

Times are this container's `date` (ET), which runs a few minutes behind the lead's clock.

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

## Learned
- Run the bots on every toy shape a level reuses. The 4-31 shade toy (a bonus bud) was never botted. Its gap cost this level its
  first pass.
- A one-way lift makes a dead end the moment the player can walk back off it. The soft-lock search must walk back after every ride.
