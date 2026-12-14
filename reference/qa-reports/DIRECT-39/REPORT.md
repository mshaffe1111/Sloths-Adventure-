# DIRECT-39: 3-9 "Everyone Who Hurried", the whole level as data

**Pass 4 (Mon 12-14, 1:54 PM ET) on M3 = 7d034fe98 (2a8be62c1 + ENG-CAM39 job 10 6d5cf7b7a, which holds 61f9fbdac), files in
cam39c/final-7d034fe98/:** tsc clean; directLevel39 10/10; drawcheck 3-9 PASS both ways; castBots 1-12 both every line 12/12, 108/108
shrine, 0 rescues, min 157.3 s. Real page, both shapes: the bat's calmed card ends ~1 s after the bat leaves view (upright: bat gone
19.1-19.7 s, card gone 20.3-21.0 s; sideways: bat gone 18.7-19.5 s, card up at 20.5 s, then gone) and never moves while the bat is out of
view (Dot's tag measured every 0.5 s: upright fixed at (32,142); sideways one 20 px step at 16.8-18.7 s with the bat in view, then fixed
at (348,279)); no "grab on" card while he hangs on the root (cards-*/card-18: the card is gone in the frame, 0.8 s after it was said as he
reached the root); the cub's calm on the bough top and the collar card with the cub (calm-*/, cards-*/card-15); the same 21 lines said
per shape as pass 3. The three fails below are FIXED on 7d034fe98.

**EXACT NEXT STEP (Sun 12-13, written 9:35 PM ET; head 88e159c66, code 36b3dd521):** the level's lay is final; what is left is the
engine's. When ENG-CAM39 sends the hash for the three frames below: merge it by hash (--no-ff) on t-direct-39, tsc + the touched tests,
then `PB_MOMENTS=1 PB_CARDS=1 node reference/qa-reports/DIRECT-39/trace/pagebot-cards.mjs 3-9 adult normal <upright|sideways> <out> <port>`
on a fresh vite port, both shapes; LOOK at the bat-*.jpg (the bat card, every poll), calm-*.jpg (the cub) and card-*.jpg frames; drawcheck
3-9 both; castBots 3-9 1-12 both if it touches the camera or the lessons. Files go in cam39c/final-<head>/.

**Pass 3 on 36b3dd521 (all engine hashes of 12-13 merged: ENG-CAM39 jobs 5, 6, 6b, 7, 8, 8a, 8b(i), the upright bat box, 9; ENG-BAT job
7):** tsc clean; tests 126/126; drawcheck 3-9 PASS both ways; castBots 1-12 both every line 12/12, 108/108 shrine, 0 rescues, min 157.3 s.
PASS on the real page, both shapes: the collar card is the cub's calmed line, up at the calm with the cub on the bough beside him
(calm-*/); the cub's whole calm on the bough top (and calmed mid-climb it homes up its post first: cubhome.mts); the fight lesson gone;
the aside after the cub's walk; no move tip away from its spot; the bat card off the bat when it comes up. STILL FAILING (engine, sent):
(1) the bat's calmed card stays up ~12 s, to x~6,300, the bat long off screen (bat-upright/bat-12, bat-sideways/bat-03); (2) sideways
that card is placed again and JUMPS (bottom, then mid, then top) while up (bat-sideways/bat-04..07); (3) "Flick up by the post to grab
on." is up while he already hangs on the root (cards-*/card-18). Lay changes tonight, each on the lead's ruling: her collar line is the
cub's `say.calmed`; his reply on `want:cub:collar`; the 3-9 aside on `want:cub:done` (wayside.ts).

**DONE on the lead's GO (Sun 12-13 4:05 PM ET):** merged the ONE hash ee47a6465 (t-eng-bat-56: ENG-LIP's accepted 15b77e5b4, ENG-BAT's
accepted e9ad5b76e, and ENG-BAT jobs 5 + 6, PROVISIONAL until ENG-BAT's checks pass) as 10d8d2fe1; friendsHarness.ts (3-77) unchanged, so
no chimney number moved. Every check below on 10d8d2fe1 (each log's first line names it). The whole unit suite skipped on the lead's word
(the release runs the full set once on the exact head). If ENG-BAT's code hash changes, the lead sends the new one: merge it and re-run.

Branch `t-direct-39`, from ENG-39C's accepted head 1c3043be713538a5637ce0a7e6995729c9314f04 (no merge, no conflict). Branch made 8:18 PM ET,
GO 8:20 PM ET; wrapped 11:04 PM ET (from `date`) on the lead's word; resumed Sun 4:05 PM, the closing checks done 4:23 PM. 164 min from GO against the 2 h budget, of which
9:52-10:08 idle waiting on ENG-BAT; the level was laid and playable by ~8:26 (checkpoint b), and most of the rest was the real-page line
spacing (three rounds) and the faults found for the engine line. Cost: $52.91 in all (get_session usage.cost_usd, Sun 4:23 PM; $43.77 at the wrap). Head: see the
last line of this file's commit (`git log -1 t-direct-39`).

## What is laid
`src/game/direct/level39.ts` (the level), its line in `direct/registry.ts`, `src/game/directLevel39.test.ts`, the 16 lines as one row each in
`dotLinesData.ts` (`say.3-9.*`), the wayside `way.3-9` and `wayside.ts` 3-9 (the lead's wording: Pokey, "Slow is how I notice who needs
me."), `stagePlan.ts` world 3 row 9 (sprint, "Everyone Who Hurried", "Every creature here wants something. Find out what, and help."),
`stageSheets.ts` 3-9's preload row (the old ring's ocelots out, the beat-5 roller's `foe:pangolinMum` in). 23,900 px; ten beats as planned
at checkpoint (a); every shape is a flown toy moved (3-81 bat, 3-79 pangolin, 3-78 salamander, 3-80 cub, 3-77 chimney and parades). Two
changes after GO, both accepted by the lead: (1) from the stills, the mum's post at her lane's FAR end (x 5650, facing him): at 5000 her
1,400 px engage spent the free first roll while he was still at the bat, off screen; (2) from the real-page trace, the pair cards spaced
~950 px (her queue holds a card ~3 s): beats 7-10 moved 1,200 px east (width 22,800), one more flag before the cub (flags 2200, 4300,
6300, 7500, 9780, 11900, 13700, 15800, 17000, 18200, 19600, 21600; the widest gap 2,280). Measured on the real page, her queue holds a card
~5.6 s (~1,500 px at the bots' pace), so the spacing came in two steps (beats 7-8 +2,000 in all, 9-10 +2,300; width 23,900). **The one
placement change against the brief, ruled by the lead (12-12):** Dot's "Can we hurry? Just a little?" is said at x 11250, as he leads
the slow sibling home (the end of beat 5, before the breather's flag and heart); Pokey's answer at 12000, past its wall: so the cub's
teach card shows before its arena.

Shared lists that shrank because of the level (shrink-only lists, entries off): `artUse.allow.json` puzzleAtlasData b4, b9 (3-9 draws
them now); `paintcheck.known.json` `3-9|moss_stone|h52|pillar` (the old ring's). Tests that held the OLD 3-9, replaced: castEngine.test.ts
"a stage that names no cast" moves to 5-8 (no cast, animals on predatorAI), and a new test holds the new 3-9's cast (the mum, the cub, the
stranger's roller, all the kit's).

## Counts (each copied from its log in this folder)
- tsc: clean. registrycheck 3-9: "a hand-made level, its sheets registered (its preload row covers both settings' builds)".
- layDirect's checks (wantFaults, friendsFaults' softlock guard, the gate rule): clean both settings; validateStage + pickupCheck: [] both.
- castBots 3-9 seeds 1-40, both settings, par 6, on 10d8d2fe1 (bots.txt; floor 120 s): **every line 40/40, 0 under the floor, 0 rescues
  (0 put-pasts), 360/360 runs pass, every run wants 5/5 calmed, leads 2/2, pup given, friends landed 3 used 3:**
  kid N 40/40 median 181.6 (min 172.1) | kid E 40/40 166.9 (163.3) | adult N 40/40 170.8 (168.6) | adult E 40/40 156.5 (155.6) |
  child N 40/40 429.5 (390.3) | child E 40/40 291.0 (254.8) | middle N 40/40 220.9 (206.9) | middle E 40/40 196.1 (180.2) |
  expert N 40/40 191.7 (183.8). Quick median (expert) 191.7 s >= 140. The misses on the level's own head (adult N seeds 8, 16, 39 at the
  pup's 890 lip, ENG-LIP; kid N seed 29 at the chimney's well, ENG-BAT job 5) are all gone with the merge.
- Plants (plant-*.txt, seeds 1-2, every bot/setting): want off (hang and sit) 9/9 FAIL, deliver off 9/9 FAIL, lead off 9/9 FAIL,
  never:steps 9/9 FAIL, never:root 9/9 FAIL, never:light 9/9 FAIL: every withheld act or friend stops every bot at its wall (want off:
  stuck at the bat's gap x 3847 and the cub's bar x 13368). Not on the brief's list, for information: friends off and jumpRoll off pass
  (the pieces land in time; the roller's hits cost hearts, never a life on these seeds).
- seedlist --check: not applicable to a direct level ("seedlist: no listed stage 3-9", the same as 3-8).
- paintcheck --stages 3-9 --known: PASS, 0 known ids seen (the old id taken off).
- The lock vs the base 1c3043be7, 4 layouts x both settings (lock-check.txt): "lock: 101/102 stages unchanged", only 3-9 moved, EXIT 0.
- drawcheck 3-9 alone on 10d8d2fe1 (drawcheck-3-9-final.txt): **PASS both ways**. Before: on the level's own head (drawcheck-3-9.txt) port PASS, land FAIL (gradients 2.50/frame at the crowd > 2, batArt.ts's
  per-frame eye-glow gradient: found, not mine, ENG-BAT job 1); **on ENG-BAT's head merged (drawcheck-3-9-engbat.txt): PASS both ways**
  (the glow baked once). shrunkOver2_5x 5.38 at x 2925, reported only (fails over 32).
- Want lines, the real engine, Normal with Tips (wantlines39.mts; wantlines-normal-final.txt on 10d8d2fe1, as on wantlines-normal-job4b.txt): with ENG-BAT jobs 4 + 4b merged, 6/6 SAID,
  laid by Dot, shows on reminders and teach: bat point (x 3850), bat calmed (3773), mum point (4842), salamander point (7610), sibling's
  point (9960), cub point (14830). Before job 4b the mum's and the salamanders' points could never be reached (no wrong try counted).
- Unit suite once, in the background (all the CLAUDE.md test globs), started on the first laid head 814d43d0b (REPORTED partial, still
  running at 2,994 results): not ok #391 artUse allow-list (3-9 now draws puzzle atlas b4, b9: taken off, green), #647 castEngine's no-cast
  stage was the old 3-9 (moved to 5-8, the new 3-9's cast held: green), #1100 the old wayside text (replaced, then the lead's first-person
  wording: green), #1449 fonts.test on salamanderArt.ts (base red, ENG-BAT job 2), #2842 R-165.312 (a known TODO). Every fix re-run green
  by file (directLevel39 10/10 and 21/21 with castEngine, dotLines + wayside 28/28). It runs once more on the final head after the merges.
- Lines trace on the real page, on 10d8d2fe1 (trace/final-10d8d2fe1/): **4/4 BAR PASS** (adult N upright fresh/loff to the shrine in 173.3 /
  174.1 s, kid E sideways fresh/loff 169.9 / 169.8 s; the collar line ok in all four, lags 148-314). Before the merge (trace/final-b646571c2/, the lead's pagebot + trace.py, says39.mts): **4/4 BAR PASS**: adult Normal upright
  fresh / lessons off to the shrine in 281.6 / 280.1 s, kid Easy sideways fresh / lessons off in 170.2 / 169.7 s; 0 rescues, 0 lost, 0 page
  errors; all 11 laid lines ok on each (adult fresh: the widest lag 480 px; the cub's teach card at x 14539, before its arena). Earlier runs,
  kept: run1 (pairs 120 px apart: 3 LATE + 1 MISSING), run2 (1,500 px spacing: tight), run3 (hurry answer 713 late). Not on the bar but seen:
  the want kit's point/calmed lines never show (ENG-BAT job 4); a fresh save started AT 3-9 gets the generic first-meeting move tips (punch,
  rope, trunk, 'Big ones take several hits'), as every stage does for a profile that has not met them; a player arriving from 3-8 has.

## Stills and card frames
- stills/ (130: 65 frames x 390x844 and 844x390, 2x JPEG, Normal, no page errors; shoot39.mjs; stills/shoot-log.txt) on 10d8d2fe1: 00 the card; 01 the start pair, the crowd passing (bats, frogs, beetles); 02 the bat's want, tell, not-that, Dot pointing,
  him hanging, it flipping and the gap opening; 03 the mum's free first roll and its end, the pup on the bank, carried down the steps, her
  held sniffing, calmed curled, her wall open; 04 the salamander waiting, following, dozing in the spores, turned back, home and lit; 05 the
  two at once (the sibling behind him, the stranger's ball under its danger rim), the sibling home; 06 the breather; 07 the cub's arena, its
  first drop on the fruit, its tell, a drop dodged, him seated by quarters, it lying down; 08 it shows its collar, lifts the bar, walks him
  across; 09 the chimney from below, the pangolins rolling in and curled, the bats bringing the root, the root hung, mid-climb, the
  salamander lighting the crack, the lit ledge; 10 the friends running out with their blooms and looking back, the hall mouth and its eyes,
  walking in; 11 the end card (the clue 'Claw Marks' kept; its time 1:50 is the stills tool's jumps, not play: the bots' floor is the proof).
  **Beat 9 sideways now PASSES:** the view takes in him and the coming root, and the root and its bats sit wholly under the HUD band
  (09-pangolins-roll-in, 09-step-curled, 09-bats-bring-root, 09-root-hung, 09-mid-climb-hanging-root, sideways).
- cards/: every card frame from REAL PLAY on 10d8d2fe1 (pagebot-cards.mjs, adult Normal, fresh save, to the shrine both screens), named by its line:
  01-start, 01-start-pokey, 02-bat-teach, 02-bat-calmed, 05-hurry, 06-hurry-pokey, 07-cub-teach, 08-collar, 08-collar-pokey,
  09-first-friend, 10-out, 10-out-pokey, each -upright and -sideways; said-*.json lists every card in order with its x. All 12 lines show their card on both screens
  (the frame taken 0.8 s after the card first appears: Dot's bubble fades in beside her). Two generic first-meeting lessons a fresh save gets
  also show here and clash with the level's idea, named: "Tap to punch it when it's close." by the mum and "Big ones take several hits.
  Step back when it rears." on the cub (lessons.ts 'foe' and 'tough'; a player arriving from 3-8 has had them; the lead's call).

## The collar card, plainly
- What shows: on the real page Dot's "Pokey. He's wearing one. He's only little." shows on time in every run: the four line traces (lag
  167-185 px), and the real-play card runs at x 15645 (upright) and 15737 (sideways). The headless engine says it once, in place
  (collar.mts). Pokey's answer shows after it.
- What doesn't: in the stills tool (shoot39.mjs) it never comes up, upright or sideways, even with 6 s given at the bar.
- What I found: the engine DOES say it (its hint is marked shown; the app's onGuide receives it as `{who: 'Dot', laid: true}`; the app's
  help filter passes it, helpAllows reminders = true), yet no bubble appears in the next 12 s and nothing is queued on screen.
- Best read of why: the stills tool reaches beat 8 by forcing the cub's rounds and jumping him there; something in Dot's on-screen queue on
  that forced path (my guess: Dot herself is still away at the cub after its forced calm, and a Dot line waits for her) holds the card. Real
  play never takes that path, so it is the tool's, not the level's or the game's; the card frames are therefore taken from real play.
  Not chased further tonight (the lead's wrap).

## What looks rough (plainly)
- **Beat 9 sideways:** while he stands at the foot or on the step, the bats' root and the bats arriving along it are in the HUD band at the
  top (09-bats-bring-root, 09-step-curled, 09-root-hung, sideways). Upright is fine with room. Found, not mine: the friends piece's framing,
  ENG-BAT job 3 (the lead's ruling (a): 3-77's geometry kept exactly). Re-shoot beat 9 sideways after the merge.
- **The door:** the engine's bright green exit door stands inside the dark hall mouth's span (10-walks-in): he walks into the dark, but
  toward a lit door. The door's look is the engine's.
- **"Dot sits with it":** when the cub lies down Dot is not staged beside it (07-cub-lies-down-dot-beside); the want kit's calm has no Dot
  move. Named, not laid around.
- Dot's cards in the stills lag a card or two behind (my harness jumps him between beats in seconds); the real-page trace is the proof of
  where each line is said.
- The mum is small on the upright screen by her bank: her painted size against Pokey's, and the engine's view zooms out there.

## Found, not mine
- batArt.ts:156 per-frame gradient (drawcheck land breach): ENG-BAT job 1.
- src/game/fonts.test.ts:17 red on salamanderArt.ts:80/:88 (bare sans-serif), red on the base too: ENG-BAT job 2.
- The friends' framing sideways (above): ENG-BAT job 3.
- ENG-LIP: the three adult-normal misses (above).
- **kid N seed 29: put past at the chimney's well (x 19310), deterministic, the piece's -> ENG-BAT job 5; CLOSED on 10d8d2fe1 (40/40)** (the lead's ruling: 3-77's
  chimney copied exactly, +11,150; from the far ledge's lip the kid short-hops, vy -450, into the top's face at x 19311 with feet at y 777,
  under the lit ledge's top 725, into the soft-water well, three times; trace29.mts). Open against the bar (0 put-pasts) until ENG-BAT's
  hash is merged; not loosened, not listed around.
- The want kit's lines are sent bare (engine.ts ~5228/5232 `guide(say..., 4)`), so Tips (Normal's default) drops them: "Look! It's
  copying you." never shows on the real page though the bat is calmed: ENG-BAT job 4.
When ENG-BAT's hash comes: merge by hash, copy any new chimney numbers from 3-77, re-run castBots 3-9 seeds 1-40 both settings,
drawcheck 3-9 alone, and re-shoot every beat (beat 9 sideways and every card frame showing its card, both settings).

## Learned
- Shoot the stills BEFORE the full bot run: the first stills showed the mum's free roll spent off screen (her engage 1,400 px reached back
  to the bat), a data fix that then cost a second 40-seed run. A teach-the-first-time creature with a long engage needs its post checked
  against where the player is standing at the beat before.
- A level that reuses a toy's numbers still needs its own drawcheck early: the toy's crowd (5 bats) breaches sideways in a real level and no
  drawcheck list held the toy.
- Write long runs' logs to the scratchpad and copy them in when done (the stop hook asks for every half-written log to be committed).
- The stills harness: settle the camera (1.6 s) after every teleport; walk a led creature's leader under its pace (3 px a frame); meet a
  parade by walking into it, never by waiting for it.
Proposed rule for level.md: "a creature's FIRST act that is taught must be seen: from where the player stands at the beat before, the
creature is out of its engage reach" (check: the stills of the first act show both).

Lessons applied (LESSONS.md): D30 (every time from `date`), D51 (drawcheck run on the new stage alone the day it is laid), D62 (stills
labelled by what the game built: Normal), D70 (no engine file in this diff: the three engine faults went to the lead), D79 (judged the
whole screen: the door and the HUD band), "never change a rule to get around a defect" (the crowd not thinned, the root not moved).
