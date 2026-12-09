# ENG-34P: 3-4's painted pieces go in (REPORT)

**EXACT NEXT STEP (for the lead / the merge box):** merge t-eng-34p at its FINAL head (named in my last message; code head 789d9380a).
It already holds t-eng-34l (merged at 1d4e93382, clean) and the lead's one-definition line (1:12 PM ruling, below). The merge box runs
the full unit suite on the merged head: mine never finished cleanly (see Learned). When the lead's sharper grotto-shaft.webp lands, drop it in over `src/assets/w3-34/grotto-shaft.webp` at the same 928x1664
canvas and framing (nothing else changes; GROTTO_PLACE in backdrop.ts assumes its pool row at 0.86 of its height and its open middle
0.30-0.72). A level that lays drips must give them a roof (the stalactite's top is cut flat).

Branch t-eng-34p from t-eng-34 857e84cf6, t-eng-34l merged in at 1:13 PM. Started 11:03 AM ET; code head 789d9380a (the gates below ran on
0c6b69ff7 unless marked; 0c6b69ff7 -> 789d9380a is the 34L merge, the one line and its test). Hours and cost at the bottom.

## What changed (file:line at 0c6b69ff7)
- `src/assets/w3-34/` (7 webp, 0.83 MB): the lead's cut (reference/art/hf34/cut on ccr-30301e37-pzupmq), unchanged.
- `src/game/humArtData.ts`: every piece's file, size and drawn size against Pokey (thread 0.18: 26x278 a tile; knot; drip 44/48/56 px;
  stalactite 80 px; grotto 1.8x), the grades (`gradePx`, `capDarkPx`).
- `src/game/humArt.ts:64` `bake()`: loads through trackAtlas and BAKES every state ONCE as the art comes in: thread tile and knot in
  lit / dark (0.5 bright, half colour) / gold / flash at 2x their drawn size; the drip's pictures and the stalactite (cut from w3-props)
  at 2x; the grotto with its top and sides faded out. No tint, filter or gradient in a frame.
- `src/game/threadArt.ts:131` `drawThread`: the code strand and glowworms are GONE. Tiles laid from the tie (`laySpan` :111); a fuse's
  lit stretch is the front's circle meeting the strand (one span: woken tile there, asleep outside, no clip); pale = lit at 0.42; a
  rumble's flash = the flash tile laid over at its fading share; knots = the knot picture. Where it bends (swing, or below his hands)
  it is laid in 28 px slices each SHEARED from the bent line at its top to the bent line at its foot (a smooth curve, no stair); still,
  whole tiles. Top fades in (3 steps), tail out (2). The true note's bead and the soft note's ring stay code.
- `src/game/dripArt.ts:42` `drawDrip`, from `vineFieldArt.ts:225` (a pod with NO vine; World 1's pods untouched): the painted
  stalactite (w3-props#stalactite, the lead's ruling 11:30 AM), the drop swelling DOWN from its tip 0.6 -> 1.0 through the tell, the
  falling drop at podAt's y, the splash (a or b, mirrored or not, by index) at the landing for 0.3 s of the 0.5 s burst. podfall.ts
  timing untouched.
- `src/game/w3CapsArt.ts:142` `drawLitCap`, from `pieces/padPiece.ts:123` (look 'cap'): w3-cap as 3-1 sizes it (capBox; 110 -> capS);
  LIT while quiet; DIMMING to a baked dark sheet through 'warn' with the shiver; SUNK on 'on' (dark, 18 px lower, rect-clipped at the
  stage's water line, w2-pad-ripple via `riverArt.ts drawPadRipple`). The lead's ruling (11:30): the dim is the warning.
- `src/game/ledgeGlow.ts:21` + `src/game/pieces/ledgePiece.ts`: the listening ledge's floor glow on layer 'glow', one oval baked at
  start, 'lighter'; alpha from the stage bar's beat INDEX (host.bar.beatOf, the ONE CLOCK), ONE brighter; steady when he stands on it
  and its score has shown (`phrase.ts markScore/scoreShown`). ONE definition with Dot's wings (the lead's ruling 1:12 PM, the merge
  box's finding: mine read every wakeAt done, a frame or two after 34L's count-in): `threadPiece.ts:438` marks it `on && host.t >=
  q.shownAt - 1e-9`, 34L's own moment. `ledgeSteady.test.ts`: steady from the first count-in frame and never before, Normal and Easy,
  plain and all-gold: RED before the line (`normal: frame 170 (t 5.700): the glow is not steady while the wings are counting in`), GREEN
  after (count-in from frame 170 Normal, 197 Easy, steady the same frame, 121 frames after). A ledge no hum thread names keeps breathing.
- `src/game/backdrop.ts` + `direct/lay.ts:127,245` (`backdrops` row, `backdropFaults`: in the world, top not over the world's top, a
  floor under its middle, none overlapping) + `pieces/backdropPiece.ts` (layer 'under', IN THE WORLD, not parallax: the pool stays
  under his landing; the lead accepted). Toy `?fixture=grotto` / 3-92 (`threadFixtureStage.ts grottoToyLayout`).
- Pieces registered (`pieces/index.ts:34`); preload: `stageSheets.ts` 3-3 -> ['giant','hum-thread'], `stagePreload.ts` 'hum-<part>',
  and each piece asks for its art at start (threadPiece, fieldPlay for drips, backdropPiece).
- Catalog: 7 rows `w3-34#*` (part ENG-34P, pokey_scale), w3-props#stalactite's used_in; `catalog_master.py --emit` (w3.json, cast.json).
- Tools: `tools/engine/paint34shoot.mjs` (bar toy: ledge, drips, caps), `tools/engine/grottoshoot.mjs` (grotto fall, swing, fuse).

## Proof table (CHECKED by me unless marked; logs in logs/)
| Bar | Counts line | Log |
|---|---|---|
| 1 art in, catalogued, sized | 7 files in src/assets/w3-34; 7 catalog rows; `artcheck` PASS; artUse.allow.json 210 entries (not grown); knowncheck PASS | logs/fast-gates.txt |
| 2 tests | humArt.test.ts `# pass 9 # fail 0` (each state of each piece as named; swing slices on the bent line; fuse span; drip by beat time; cap lit/dark/sunk; ledge brightest on ONE for 16 bars x 2 tempos x Normal/Easy; backdrop checks). RED on base: `# pass 0 # fail 1` (module missing). Bot tests (plainBots, barBots, registrycheck, chaseBots: they import the changed pieces) `# tests 44 # pass 43 # fail 0` (+1 todo, ENG-B4's, not mine). FULL UNIT RUN (CLAUDE.md's set) on 0c6b69ff7: see the line under this table. tsc clean. generalitycheck PASS (26 literals, 26 known) | logs/humArt.txt, logs/red-on-base-857e84cf6.txt, logs/tests-bots-0c6b69ff7.txt, logs/tests-unit-0c6b69ff7.txt |
| 3 lock | base 857e84cf6 `lock: wrote 3264 builds of 102 stages`; 0c6b69ff7 vs base `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-base-857e84cf6.txt, logs/lock-final-0c6b69ff7-vs-base.txt |
| 4 drawcheck ALONE / clipcheck | drawcheck `played 48 of 48 asked` `PASS (1149 s)`; 3-3 port 105.6 drawImage, 5.77 screens, 0 shrunk, 0 gradients/filters; 3-3 land 243.4 drawImage, 5.34 screens, 9 shrunk (paintedScenery.ts, not mine). clipcheck `PASS (83 known) (1032 s)` | logs/drawcheck-0c6b69ff7.txt, logs/clipcheck-0c6b69ff7.txt |
| 5 look at it | stills/after (real page, 2x, upright 400x880 / 390x844 and sideways): hum/ (asleep, ring, bead+lit, gold, score, knot climb), bar/ (ledge on ONE and late beat, drip idle/swell/fall/splash, caps lit/dimming/dark/sunk), grotto-thread/ (ledge, falling high/low, landed; climb mid-swing; fuse front), replay/ (pale); stills/before (base) for hum and bar | stills/ |

ON THE FINAL CODE HEAD 789d9380a: every test file that imports what I changed or threadPiece.ts, whole (humArt, ledgeSteady, dotLight,
hum, humJoin, humMusic, humReplay, thread, phrase, phraseCheck, podfall, barRows, stageSheets, artUse, art/*, pieceHook, plainBots,
barBots): `# tests 145 # pass 145 # fail 0`; `KEEP THE BEAT: 160/160 runs reach the shrine unrescued with both phrases CLEAN`. tsc clean.
(logs/tests-affected-789d9380a.txt). FULL UNIT SUITE: NOT finished by me (UNRUN as a whole): two attempts were voided by my own error
(below); both had 0 not ok over 1575 ok when stopped (logs/tests-unit-VOID-mixed-heads.txt). The merge box runs it on the merged head.

## Look at it: what is rough, plainly
- ASLEEP threads at 0.5 bright read faint but present; past the first they sink into the dark veil. (At the brief's 0.25 they vanished.)
- PALE (replay): lit at 0.42 reads very faint under the dark veil; the soft notes' rings carry it (stills/after/replay/2-*). The lead: fine.
- The KNOT is a bigger bead of the same glow: on the lit climb it reads as one more drop, not clearly a hold (stills/after/hum/6-*). The lead: a follow-up (a painted knot, round 2).
- The GROTTO reads SOFT at 2x (stills/cp1/grotto-crop-1to1.jpg): the lead's native pass is owed (ruling 11:30 AM).
- The STALACTITE's top is cut flat: on the bar toy, with no roof, it hangs in open air. A level must hang drips under a roof.
- The lit thread is narrower than the stand-in's wide code halo (accepted by the lead).

## Found, not mine
- tools/engine/barshoot.mjs ends with `vite.kill()` (kills npx, leaves vite): my copies kill the process group.

## Learned
- Bake every state of a painted piece at 2x its drawn size when it comes in: the frame then copies, never shrinks or tints (drawcheck's
  shrink and filter rules hold by construction).
- A bent painted strip is one drawImage a short slice under a shear (ctx.transform(1,0,k,1,-k*y,0)): smooth, cheap, testable.
- Never re-checkout a worktree a test run is still using. I did it TWICE (11:37 and 1:13 PM): both full unit runs were void. Give each
  long run its own worktree, named for the hash it runs, and never move it.

## Hours and cost
11:03 AM to 1:17 PM ET (2 h 14 min). $22.89 (get_session, 1:17 PM ET); context 475k of 1M.
