# DIRECT-43: 4-3 "Not in a Hurry" as data (branch t-direct-43)

## The chimes' line (the lead 6:20 PM ET 12-17, 0.10.14 freeze 3), by 6:30 PM ET (container `date`)

The release head 261a94d68 failed w4Runtime "Dot explains each World 4 piece": '4-3: nothing Tips shows says "chime|wind" before the first of chimes at (2440, 1500)'. My two wind lanes (26e76a9aa) came without a teach row; the root of that miss is under Learned below. The fix is data only, and only in 4-3:
- 787248b5a: the kit's own line (dotTips.ts ZONE_LINE.windChimes, read and never retyped) laid as 4-3's teach row, `thing: 'chimes'`. It stands at x 1990: CHIME_SAY 450 before the first chime (as level44.ts lays it) and past the first frond's landing (1800).
- d66dd41df: directLevel43 holds it as the third laid teach line.

Only the release has ZONE_LINE.windChimes (ENG-CHIME), not t-direct-43. So every check below ran on the release tip e48fc3aac (which contains 261a94d68, with level43.ts byte-identical to 26e76a9aa) with both commits cherry-picked on top. On t-direct-43 alone, directLevel43's chime assertion fails, by design: that branch has no line to read.

| check (e48fc3aac + the two commits) | result | log |
|---|---|---|
| tsc | 0 | - |
| w4Runtime.test.ts, whole file, fresh process (`node --import tsx --test`) | 16/0 (was 15/16) | logs/chime-w4Runtime.txt |
| directLevel43, storyNoTwice, chimeOnce, whole | 6/0, 5/0, 5/0 | logs/chime-*.txt |
| castBots 4-3 s1-10 both settings | 0 under 2:00, 0 hits; kid/adult 10/10 both; child N 10 E 9, middle N 10 E 9, expert 9 (rescued at the mist stand, as before) | logs/castbots-chime-1-10.* |
| fresh-save page play, lessons ON, adult Normal upright (REL-44's pagebot44) | SHRINE 144.3 s, 0 rescues, 0 errors. The chime card's words are in the page at x2194 (the "Flick up" tip held it from 1990) and the card is up by x2351 / x2406, before the first chime at 2440 | chime-play/ |
| a still of it | chime-play/m-016-x2406.png: the card reads "When the chimes ring, a gust is coming. Hold tight!", Pokey at the chimes. Taken by a scratch copy of pagebot44 that only shoots every 0.15 s instead of 1 s | chime-play/ |
| lock vs e48fc3aac | `lock: 101/102 stages unchanged`; 4-3 only: proto.hints (its says row). Exit 1 as intended | logs/lock-chime-vs-e48fc3aac.txt |

Learned: a lane of a World's hazard laid in a level is a FIRST meeting on that level's own save path, even when another stage taught it. "Taught in 4-2" was true for the player who played 4-2, but the w4Runtime check (and a fresh save) asks every stage that lays chimes to show the kit's line before its first chime. Next time a builder adds any zone row, they should grep the World's teach tests (w4Runtime "explains each piece") before reporting.

## Round 12-17 (base b7ed322ba): final state at 4:48 PM ET Thu 12-17 (container `date`)

Merged by hash: ENG-QUEUE 2e3d0d565, ENG-MIST 2fa86d215 (both hunks kept at w4Play.ts), t-eng-hang 59f42e01f. Data since:
- the molting line back (wayside.ts, `patience:r7b:done`);
- R2 petal gaps (largest now 1980 px);
- R6: no frond on the crumbling ledge;
- storyNoTwice's panel list holds bloom.hurry (5003aaa30);
- the lead's 4:44 PM zones ruling (26e76a9aa). World 4's recipe for 4-3 asks two wind lanes (zones.ts windRecipes(3)), so there are two:
  - one with him on room 2's quiet ground, x 2500..3200 at G, chime 2440;
  - one against him (110 px/s) on the last floor, x 19500..20100 at U, chime 20160. Its near end is far enough past the frond's water (18800) that a whole gust never blows him back in.
  - Both lanes are clear of every spot and chimed. There is no line: wind is taught in 4-2.

| check (on 26e76a9aa unless named) | result | log |
|---|---|---|
| tsc | 0 | - |
| directLevel43 | 6/0 | - |
| zones "every ordinary World 3 to 10 stage has its zones" | ok (was red: "4-3: its layout declares no zone") | - |
| castBots 4-3 s1-40 both settings | every run to the shrine; 0 under 2:00, 0 hits, 0 strands. kid N/E 40/40 (143.5 / 125.3 s), adult N/E 40/40 (143.1 / 124.8 s), child N 37 E 32, middle N 39 E 38, expert 38 (rescued). Every rescue is at the mist stands (8640, 16640) or B's shelf (12963), as before the wind; none near either lane | logs/castbots-wind-1-40.* |
| page trace, adult Easy sideways | BAR PASS, SHRINE 126.4 s; 0 rescues, 0 errors; fern, mist, note, molting and great bud lines all ok | trace-wind/ |
| page trace, adult Normal sideways | BAR PASS, SHRINE 144.9 s; 0 rescues, 0 errors; all five lines ok (mist lag 450, was 423) | trace-wind/ |
| drawcheck 4-3 | PASS (65 s) | logs/drawcheck-4-3-wind.txt |
| lock vs b7ed322ba | `lock: 101/102 stages unchanged`; 4-3 only: platforms, collectibles, zones, proto.w4 (the gen2 "gained verdicts" note is the same as in the 12-17 lock before the wind, not hashed) | logs/lock-wind-vs-b7ed322ba.txt |
| stills of both lanes, both shapes | both chimes stand on their floors; the wind streaks show on the last floor. (The fern card in the stills is the tool's: it drops him in without the card having been read) | stills-wind/ |

Whole unit suite on 290a39468 (deploy.yml's 6 shards, 3 at a time). The 2 h cap stopped it:
- s1 931/0; s3 1103/2; s4 974/1; s5 896/3; s6 881/0.
- s2 froze after its test 231 (easyMode's last). The rest of s2, rerun as one run with a 10-min limit per test, ran 750/1, so the freeze did not come back and I can't name a test for it.

The reds:
- storyNoTwice panel list: mine, fixed.
- zones: mine, fixed (above).
- rollGuard 4-3 "118 s for a quick player": the model's; ENG-R6.
- stageQuality lane check: builds 4-2, red on b7ed322ba too.
- w4RealReach 4-3: known (R3, ENG-44E).
- stageQuality 4-3 typical 123 s: known (R5).

**FINAL STATE at 8:12 PM ET (container `date`), head 0191642c9 (layout d76f6a15e).** The level is laid. Every engine head the lead
sent is merged by hash:
- pad f57c53649 and 419951bf1;
- t-eng-43a-all d3f0aa8e8;
- toys 5008aae64;
- job 6 and job 8 (cherry-picked);
- FINDS 7a063ebb3;
- MUST 5e2e23ba5;
- SHELF 57665a8a0;
- BOTS cc97df517.
Also taken: REL-42's glide-line companion hunks (e6617e7cd, from 355911025).

| check | result | log |
|---|---|---|
| tsc | 0 | - |
| level check (patienceLocks included), both settings | ok, 33 petals | - |
| directLevel43.test | 6/0 | - |
| castBots 4-3 s1-40, all tiers, both settings, on 7da6b96db (cards only since; lock below) | every run to the shrine, 0 under 2:00, 0 strands, 0 hits | logs/castbots-last-1-40.* |
| lock 4-3 vs 7da6b96db | `lock: 1/1 stages unchanged` | logs/lock-vs-7da6b96db.txt |
| lock vs base 38e7b6f0d (layout c0d7e0a8f; later changes: mist hops, flags) | 99/102 unchanged; 4-3, plus 4-2 and 4-6 from the 4-2 data lines (accepted) | logs/lock-final.txt |
| lines trace on d76f6a15e (LEAD-1209 pagebot + trace.py), adult N upright, adult E sideways | **BAR PASS** both: SHRINE 145.4 s / 125.8 s; 0 rescues, 0 errors; fern, mist, note and great bud all ok | trace-last/ |
| drawcheck 4-3 both ways, on f9c52742b | PASS (99 s) | logs/drawcheck-4-3-final.txt |
| paintcheck 4-3 --known | PASS (no 4-3 known ids to take off) | logs/paintcheck-4-3-final.txt |
| unit suite, deploy.yml 6 shards, on ba9866014 | see "Unit shards" at the end | logs/units-ba9866014/ |
| seedlist --check | n/a: direct levels have no proven list | - |

castBots by tier (s1-40):

| tier | Normal | Easy |
|---|---|---|
| kid | 40/40, med 144.7 (min 144.2) | 40/40, med 125.3 (min 124.8) |
| adult | 40/40, med 144.4 (min 144.1) | 40/40, med 125.0 (min 124.6) |
| child | 35/40, med 359.2, 5 rescued | 35/40, med 241.8, 5 rescued |
| middle | 37/40, med 195.4, 3 rescued | 40/40, med 165.2 |
| expert | 39/40, med 172.3, 1 rescued | - |

Rescue notes:
- 13x "set down here 8 times" on the mist hops: the child, real misses (ENG-43A traced it). The hops are already kinder (80 / +50).
- 6x room 6 "the way on is 260 px down".
- 5x room 7 "a still spot (bud)".
The lead's bar (6:07 PM): no run under 2:00 on any tier, and the Normal quick medians at 2:20 or more. MET.

**EXACT NEXT STEP (what is left, none of it in the level's data):**
1. WAITING ON THE ENGINE (the lead's 8:10 PM ruling: one engine job, briefed after ENG-CHIME; when it lands, merge it and the molting
   line goes back). Trace numbers (trace-final/, adult N): the note card is up from 74.5 s to at least 100.7 s; the crumble shelf is at
   x 14,760; "Shaky branches drop" shows at x 15,122, after the shelf.
   - (a) a wayside aside waits 10-25 s behind cards and tips and lands in another beat. Dot's molting line is OUT of 4-3 until that is
     fixed. It goes back as
     `3: dotOn('patience:r7b:done', 'Don\'t look at my tail. It\'s molting season. That\'s a real season. I looked it up.'),`
     in wayside.ts WAYSIDE[4].stages. Until then wayside.test #6 (the tail plant) is RED, named. Trace evidence: trace-final/
     (LATE x 18,672 N / x 17,171 E).
   - (b) a long read card holds a first-time hazard tip until the hazard is past. The note card ran to x 14,647 and "Shaky branches drop"
     showed at x 15,122, after the crumble. The leaf's box cannot move far enough left without breaking the story order (it would sit
     inside the mist room).
   - (c) the finale's approved two-storey bud. patienceLocks now settles pads (BOTS), so it can go back, but it was not re-laid in this
     time. Adding it would make the level longer: re-run castBots and the trace.
2. THE UNIT SUITE: stopped by the lead's order (8:21 PM). ba9866014 is no longer the head; the whole suite runs ONCE on 4-3's final head
   in the next round. What finished, on ba9866014 (logs/units-ba9866014/):
   - shard 2/6 COMPLETE: `# tests 1029 # pass 1029 # fail 0`;
   - shard 1/6 stopped at 476 tests: one red, R-165.312 (w1Arc19, TODO-marked, an engine todo), nothing else;
   - shard 3/6 stopped at 67 tests: no red;
   - shards 4-6 did not start.
   Command for the next round: `npx tsx --test --test-shard=i/6 <deploy.yml's file list>`, i = 1..6. Expected red from 4-3: wayside #6
   only, if the molting line is not back.
3. NEXT ROUND FOR 4-3 (the lead, 8:20 PM; a short round, briefed later): merge ENG-QUEUE (the crumble tip's near-end rule; the note
   and wayside queue items) and ENG-MIST (session_01FhBbYMBzZuXtU5wUpyCLde: the band's fade past x0, its opacity, the upright framing)
   when the lead accepts them. Put the molting line back (the row in item 1). Then one lines trace, the mist stills (both shapes) and a
   lock against the head before them.
4. REL-43: the union with 4-2 runs the full set once (stepToy.test is not on this base).
The note change and the mist data were ACCEPTED at 898715575 (the lead, 8:20 PM).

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

## Rough, plainly (final stills, stills-final/, both ways, looked at)
- The mist band fills the sideways screen white while it is up (11-r4-hidden), with Pokey alone in it. Named.
- Upright, the mist room's ledges, once shown, run off the right edge (12-r4-shown upright). The view drifts to the middle while he stands,
  but on a 390-wide screen the five-ledge way does not fit.
- The note's card stays up across rooms 6-8 when nobody taps it. That is engine item (b). On the real page the trace shows MUST's fix:
  the great bud's line now comes through.
- The shelves are now mossy rock (ENG-SHELF): the order room's shelf and the shown mist ledges look like World 4 ground.
- Stills tool artifact: the mist line (10-r4-mist-say) does not show in the stills, because the tool teleports past the fern card. The
  real-page trace shows it at x 7,868 / 7,509.

## Last changes (the lead's 8:30 PM look at stills-final 10, 11, 12, 22)
- The note's words, the lead's 33, in finds.ts w4_note (the label and the box are unchanged). Lines trace on 6691c8005, adult N
  upright (trace-note33/): BAR PASS, SHRINE 145.3 s, 0 rescues, 0 errors.
  - The note card now comes up at 74.4 s, x 10,932. The crumble tip "Shaky branches drop" shows at 101.2 s, x 14,785: ON the shelf
    (which starts at 14,760), 25 px in. Before the change it was at x 15,122, past the shelf. Still not before the shelf.
- The mist band (data, both rooms): x0 is now just past his stand (edge + 20), x1 is the far ledge end - 20, and it runs from the world's
  top to its foot. The straight bottom edge across the upright screen is GONE (stills-mist2/, both shapes). Sideways, his rock and the
  near cliff now show at the left.
- ENGINE, not data (stills-mist2/ 11 and 12 upright):
  - (a) the band fades out PAST its x0 (w4Play.ts:165-171 sideFade, MIST_SIDE), so upright it still covers his own stand and he floats
    in white. The band can't start later in data: it must hold every hidden ledge, and the first is 80 px past the stand.
  - (b) the band is opaque, so no backdrop shows through (its draw, w4Play.ts drawBack about :742-766).
  - (c) upright, only about 1.5 of the 5 shown ledges are on screen. The view only drifts (patience view), and nothing frames the run
    ahead (PieceHost.focus/frame is not used by the mist).
- The lock: the band rect and the note's words change 4-3's proto.w4 only. No floor, platform, flag or petal moved, and the bots do not
  read the mist. 1-40 stands on the layout.

## Learned
- Run the bots on every toy shape a level reuses. The 4-31 shade toy (a bonus bud) was never botted. Its gap cost this level its
  first pass.
- A one-way lift makes a dead end the moment the player can walk back off it. The soft-lock search must walk back after every ride.
