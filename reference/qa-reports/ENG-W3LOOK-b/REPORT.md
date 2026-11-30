# ENG-W3LOOK-b REPORT (t-eng-w3look-b; from t-eng-w3look 51e4b88b5 by hash; t-eng-w3 still 0060fbd26, box a's f2df5541 not landed)

**EXACT NEXT STEP** (stamped Mon 11/30 11:29 AM ET by `TZ=America/New_York date`): item 2 is DONE (below); item 5 (the glowworm sky) is NOT
STARTED. Next box, on t-eng-w3look-b at this head:
(0) first, 10 minutes: DotGuide.tsx:1229's stays-up check uses `pokeyRect(v, 4)`, so a card already up may stay 9 px over his head (cover.log, upright leg 4); grow its top to 12 px over his box (the same reach placeBubble now uses), with a planted test of that check (extract it to dotGuidePerch.ts as a pure function first), and re-run cover.mjs to 0 both ways.
(a) item 5: build beat 9's sky as an engine piece any stage names (read reference/design/3-1.md beat 9 on origin/t-kit-w3a first):
a 'sky' light set in zones.ts with its own wide reach (thousands of lights drawn as ONE pre-baked layer per screen, not one call each:
PERFORMANCE-RULES §3, drawcheck both ways), woken when he stands still at the bottom lip, plus a camera pull-out; planted test first.
Show '@parent' the first working stills upright and sideways by 2 PM ET (scratch tree: this branch + t-kit-w3a 2b4fcafcf merged by
hash; dev server `vite --port 5199` in the scratch tree; shoot with `teach.mjs`'s pattern, invincibleTimer 0, see "Learned").
(b) then EVERY GATE ONCE on the head (none run yet beyond tsc, generalitycheck and the 8 dotGuidePerch test files; list below).

## Item 2: Dot's card never on Pokey or his way down; every teach card proven ON SCREEN
| Part | Fix (every stage, no stage id) | Planted test | Proof on the real screen |
|---|---|---|---|
| card on his head | dotGuidePerch.ts placeBubble: with the law in force, "on him" kept a 20 px inset on ALL sides of the 24 px room, so the card could sit 20 px into the room over his head, where his painted head and ears are. Now the top inset is 12 (12 px over his box counts as him); sides and feet keep 20 (4-2's glide graze unchanged) | dotGuideDown.test.ts "a way down, WxH, Pokey at the right edge N% down: the teach card never covers his head (R-165.634)": 20 cases (412x915, 390x844, 360x740 upright; 915x412, 844x390 sideways; Pokey 26-38% down). Base code: 25 pass / 3 fail (412x915 30%: card (16,82)-(351,194) on his head; 360x740 30% and 34%: card on the landing). With the fix: 28/0 | cover.mjs (below) |
| card on the landing below (a way down) | dotGuidePerch.ts landingRects: on a stage that travels DOWN, the ledge below him (either side, as far down as the screen shows) is a landing; it only looked 160 px down and only ahead, so a soft drop's ledge was never kept clear and a cramped card sat on it | same test (the 360x740 cases) | item2-teachcards-3-1-upright.jpg |
| does each teach card DRAW? | Nothing to fix in the game: TAIL-31-a's "engine said it, no card drawn" was the stills tool. It set `invincibleTimer: 9`; Dot's clock stands still while he is hurt (DotGuide.tsx:944 `if (!v.hurt) run.clock += dt`), so for 9 s no line could start (probe: queue 1 waiting, state 'away', 10 samples over 6 s) | (tool fault, not engine) | item2-teachcards-3-1-upright.jpg / -sideways.jpg: the REAL page (gen2 draft 3-1, seed 16847, lessons ON, Pokey set at each hint's x and run 3.5 s real time): all 3 cards drawn upright ("Stand still...", "Then drop!...", "Puffs light up too!...", each above him under the HUD, off his head and the ledge below); sideways cards 1 and 2 drawn top right, off him and the way down; card 3 sideways was still fading in at 3.5 s (opacity 0, read from the page), NOT yet shown in a still |
| the still-teach REPEAT? | Not a repeat. repeat.mjs: lessons ON, card 1 shown, TAPPED for real (touchscreen tap), then Pokey set on every one of the 21 tower legs (shaft and sky lip included), 1.8 s each: queue.heard "stand still glowworm" = 1 at every leg; hints shown 1,0,1 | - | repeat.mjs log in this report's "Counts" |

**Counts (pasted):** dotGuideDown.test.ts base 25/3, fixed 28/0. The 8 test files that import dotGuidePerch (guideInsets, w5QA6,
dotGuidePlace, dotGuideDown, w5Order, dotGuide, dotBox, w5Stage55): 131/131 pass. tsc exit 0. generalitycheck: 68 engine files,
26 literals, 26 known, PASS. cover.mjs: the first card left UP (untapped), Pokey set at every leg's entry and middle (21 legs), 1.2 s real time each: upright `COUNTS: card up at 38 spots; on him at 1`, sideways `COUNTS: card up at 38 spots; on him at 0` (cover.log). The 1: upright leg 4 x 359, card (16,96)-(356,207), his box top 216: the card that was ALREADY UP stays 9 px over his box, 3 px into the 12 px ear band, when the camera brings him under it (see the next step (0))

## Gates
NOT RUN this box beyond tsc, generalitycheck and the 8 test files above: suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26,
drawcheck, clipcheck, the 16 ciTests.known files, buildcheck. They run once on the final head (with item 5) per the brief.
The lock should not move: the change is Dot's card placement (a DOM layer), not any stage roll.

## Polish check
- Upright, all three teach cards: whole text, inside the safe area, under the HUD, clear of Pokey's head and of the ledge below (up3 still). PASS.
- Sideways, cards 1 and 2: top right, clear of him and the way down; card 2's bottom-left corner overlaps the right end of the ledge ABOVE
  him (not his way: the stage goes down). Named, not fixed.
- Card 3 sideways: not yet seen on screen (fading in at the shot). OPEN.
- A card already up, upright, can stay 3 px into the 12 px band over his head (1 of 38 spots). OPEN: next step (0).
- The "+1/+2" badge on each card is the existing waiting count; not judged here.

## Learned (for the next builder)
- A still of Dot's card needs `invincibleTimer: 0` and real time: her clock stops while he blinks (v.hurt). A still with
  invincibleTimer > 0 shows no card at all, and one paused shows whatever card was left up.
- On a DOWN stage the landing can be far below; every "near" rule written for runs (160 px, ahead only) needs a travel-down branch.
- Side findings: "Then drop!" was not said on the repeat run (teleports skip its x crossing; not a defect claim). "Sleepy spores puff
  out here." was said at leg 7, near the spore zone (box a's 2-D zone fix working on the real page).
- Lessons applied: D151 (the 8 importing test files run), D168 (whole test files of the changed source), CI #93 (counts lines),
  D167 (checked the real files, not summaries), D15/D59/D92 read.
