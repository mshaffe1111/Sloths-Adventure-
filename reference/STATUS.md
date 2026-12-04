# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-04 5:25 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Today's full log until 5:25 PM: `reference/archive/status/2026-12-04-log.md`. Yesterday: `reference/archive/status/2026-12-03.md`.

## Matt's rulings today
- 3-1 stays on the engine (level maker); 3-2 is the direct one. Matt plays both and judges the two ways.
- One game inspires each level. His picks: 3-3 Inside, 3-4 Rayman Legends, 3-5 Metroid Dread, 3-6 Donkey Kong Country, 3-7 Metroid,
  3-8 Klonoa, 3-9 Undertale. A board pitched each one, and Matt took a mix for all seven (`reference/plans/W3-ONE-GAME.md`, pages
  `reference/design/v2/3-3.md`..`3-9.md`). 3-9: the board's mix, beat 9 is the friends' chimney, the cub's collar kept.
- WAITING ON MATT: the World 3 kit (KIT-W3's price), sent as text 4:36 PM: A first four pieces / B whole kit / C cheaper first /
  D hold. After that, KIT-W3's section 5 questions one at a time. Every new Dot/Pokey line still needs his word.

## Lanes now (two of four)
- ENG-SKY31 session_01FhBbYK2gg5aEwEuz8N65h8 (Fable high), t-eng-sky 9c88e4d85 (code 1f4ad055c). The fix: on a WIDE (sideways) view in
  glow-mote worlds (3, 6, 8) the screen vignette rides under the dark veil in the veil's canvas, and the motes are lifted to keep
  their light; upright draws exactly as before. REPORTED: 3-1-sky sideways 7.74 -> 6.74, 3-1 sideways 6.68 -> 5.67; upright
  unchanged (7.09 / 6.17). LOOK ACCEPTED 5:53 PM for 3-1 (CHECKED: the lead opened both compare sheets and measured spots 3 and
  0 sideways: 88-92% of pixels move 1-2 levels of 255, >12 only where the bead strings sway; upright identical). Code read by the lead 5:58 PM
  (engine.ts, scenery.ts, zoneArt.ts): sound; the vignette is taken only when the veil is drawn that frame. Owed: a World 6
  or 8 compare (the lead looks), then the merge into t-w3; the full drawcheck, lock, tests and report by the 6:36 stop.
  NEW, not this job: list index 9 (seed 43) UPRIGHT fails drawcheck GRADIENTS 3.00 > 2 (w3CapsArt.ts:114 drawTrunkTop, one radial
  gradient per trunk top per frame); base run to label it; its fix (bake the glow as two pictures) goes to the engine lane.
- REL-W3 session_01FhBbYMXTrDT7rqkoKmkRDR (Opus xhigh), t-w3 d8d94d2df: one line = 3-1 (thorn fix + filled list 781f2dd8,
  stand-in seed 7) + direct 3-2 + the stump fix + t-eng-route + t-tape31 (merged 1f735659f). Naming the reds, no test edited:
  standIn31 fixed by the re-pick; libstage test 2 red only on the old list; libstage test 3 red on both = INHERITED (red on 56831c3f2 too,
  same extras; its 'clean' skips the finish probe: tool gap; no base run, 5:27 PM); w3Sig31 3/4 + w3Sig31t 4/5 = thorn (34861eb7c); w3Tower 11/13 = INHERITED (same two reds, same text, on
  56831c3f2: 'w3-root-down is laid by no roll'; 5:38 PM);
  finishProbe.test test 3 ('today's seed 7', expects 1 gets 0) = THORN on the dropair base (5:35 PM, CHECKED by REL-W3 on 7
  trees: green 7/7 on b14816cd2, red from 8ff568bf on; the base alone fails setup): the planted thorn-storey refusal no longer
  meets seed 7.

## Next: ONE link round, about 6:15 PM
Merge the sky fix into t-w3 (if the pictures pass) -> build.py -> smoke -> tapeplay 3-1 to the door on the built page -> the lead
opens 3-2 on the built page -> first-frame times -> publish (publish_files slug 6f9a6a43-ac66-4d58-a876-d14b7a84d968, real
copies, null for live paths not in dist) -> build.py --published -> tell Matt: the stump fix + the newest 3-1, with the honest
notes (sky fix, 3-1 length, sideways camera lag). Matt's link today: a15fc4993, version 1796353560-b380 (since 12-03 10:06 PM).

## 3-1 and 3-2, where they stand
- 3-1 (CHECKED by the lead from TAPE-31's stills): at the door 12/12 on the built page (N/E x up/side x seeds 7, 2, 9), 0 hearts
  lost. Its list: 100 seeds, --check 100/100 both settings, finish probe refused 0 (REPORTED by REL-W3). LENGTH FLAG: the probe's
  perfect way takes 85-92 s; the 2-minute rule is judged by the stageTime model (fast alpha 0.8), not by a real quick player.
- 3-2 (CHECKED): the lead played t-w3 81463da0d to the exit on all four at 4:52 PM, 0 lives lost, 0 page errors.

## Engine-line items found, not fixed (one lane after the link round)
1. drawcheck passes when nothing is measured (an unknown scenario prints PASS, exit 0): it must fail on fewer results than asked.
2. The tower's catches can close a signature brick's drop column (225 Easy, 200 Normal); the finish probe keeps them off the list.
3. 3-1's real quick-player time against the 2-minute rule. 4. The sideways camera lags a 390 px drop at 3-1's exit (~1 s).
5. Empty ground squares are stamped (~0.3 screen, paintTile). 5b. 3-1's start: 6.6-8.0 s to steady on BOTH t-w3 and Matt's link,
   10-43 frames in its first 5 s (3-2 ~150) (REL-W3 5:40 PM, 0 page errors; t-w3 no slower than the link). 6. libstage test 3's contract gap. 7. The thorn-made reds above (w3Sig31, w3Sig31t, finishProbe.test 3: re-plant, never loosen).
8. Older: 'normal-w3' reuses jump limit 143 (real 139/129); the expert bot's 3-1 rescues; the painted root anchor; upright dark
   framing; stageQuality's oldGen list leaves direct levels out (not agreed yet).
Then the full suite once on the exact head before any release.

## Cost and clock today (CHECKED from session records unless marked)
Boards 33-39 ~$47 (12:33-2:10 PM) | KIT-W3 $3.11, 9 min | ENG-THORN $38.89, 2 h 38 min | ENG-ROUTE-a $23.95, 1 h 15 min |
TAPE-31 $4.57, 28 min | archived 5:24 PM from 12-03: DIRECT-32 $35.67 (3-2 direct, 2 h 11 min), READY-31-a $30.18, ENG-DROP-a $27.63.
KIT-W3's guess for World 3's kit: ~66 engine h (52-85), engine $1,050-1,310, music $25-50, HF art $27-41 against $25.6 spendable
(balance ~$35.6, a15fc4993 HF-SPEND.md:184; this branch's copy is stale).

## Promised to Matt
- The stump fix on his link: moved from this morning to the link round (with the fixed 3-1). Told.
- 3-1 ready for "push": not today (told). MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## After the link round
1. Rewrite RULES.md's flow and the cards for the direct way and the board. 2. 3-3 direct, clock on, once the kit is decided.
Held, not landed: wall band trim d581d2576; intro rise cca4cf441; 4-2's pillar strip; 10-1's post.

## The lead's own misses today
The 9 AM yes/no was missed (no wake armed). Out 2:42-4:21 PM on worker restarts; Matt's kit question cut three times (sent as
text). 5:24 PM: a message to ENG-SKY31 carried "5:26 PM", typed, not read from `date`.
