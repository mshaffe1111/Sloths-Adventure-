# ENG-THORN (R-165.604): box 4 (ENG-THORN-d), at the line 4:43 PM Sat 11/28 by `date`; base t-eng-thorn-wip e8975d4e6 (t-eng-w3 e55091bca merged at 01aca27f)
**EXACT NEXT STEP (at the line):** (1) read the 3 suite shards' counts on the frozen head (scratch `suite-i.txt`; started 4:37 PM, 0 not ok
so far) and paste their counts line here. (2) Pre-freeze (D168): that suite covers every src test file importing pipeline/verdicts/tower/hurtBeds/
protoArt/w1Pits/w3; the CI tool line (tools/engine library/seedlist/yield/paintFall + tools/inspect travelBots, tierBots) also imports
pipeline: NOT run yet, run it on the frozen head before the freeze. (3) FREEZE (a) (chattr; one hash) -> '@parent'; land on the lead's relay (merge t-eng-w3's then-tip by
hash, re-check, ff, ls-remote equal). (4) (b) on the same base: the hurt shelf = a shaft shelf carrying a bed (this box's base shape).
Box 1-3 detail: `git show e8975d4e6:reference/qa-reports/ENG-THORN/REPORT.md`.
## Box 4 done-items
1. **NO BED FLOATS (engine, general, rule 22).** pipeline.ts hurt branch: a hurt floor no bank reaches (`banksAt` empty: a tower's, lips are
   24 px shelves) in a world with no pit painter is laid as the world's OWN shelf (mk 'branch': the shelf its painted layer draws, World 3's
   W3_ART.shelf w3#branch, 24 px vs Pokey 89.1) plus a bare shelf HURT_BASE_LIP = 40 px each side at its top (laid only where nothing solid
   stands). Walled hollows and World 1 (pitPainter) are laid exactly as before. (b)'s hurt shelf is this shape: a shelf with a bed on it.
   **The check** (w3Thorns.test.ts "NO BED FLOATS"): under every laid hurt bed of a world with no pit painter, painted solid pieces whose top
   is within 2 px of the bed's bottom cover from 40 px left to 40 px right of it, no hole; >= 6 beds seen. **Plant:** drop the base
   (`shelf = false`) -> RED "normal 1: the w3-thorn bed x 760..846 y 1275 floats: painted shelf under it from nothing to 720 (want
   720..886); pieces at its top: [[760,86,90,"moss_stone",false]]". On e8975d4e itself: RED (no HURT_BASE_LIP). Green on the fix.
2. **THE MOSS** (w3#mossStrip at 2x, shots/box4 sheet): the frame is clean painted moss; the hard edges were the CROP: the bake's canvas cut
   the tiles straight at the bed's ends, and its stone band hung below. Fixed in hurtBeds.ts bakeStrip, wall-less beds only: the moss runs
   STRIP_FEATHER 16 px past each end and fades out there (full over the soft floor), hangs LONE_MOSS_DEPTH 22 px down the shelf face (never
   below it), bottom 8 px faded. No Hugging Face job needed. protoArt.ts: drawHurtBeds now runs after the shelves (drawn before them, the
   moss hid behind the slab: a plain shelf that sets him back; World 1 names no art there, nothing drawn for it).
3. Thorn art: W1's brambles, unchanged (World 3 thorn cut stays the lead's art job).
5. **Runs (counts lines):** w3Thorns + verdicts + tower on the lay fix: 96/96 pass, 0 fail. Base e8975d4e, each alone: w3Lure 6/6,
   w3Level 7/7 (pre-edit), w3Noise 12/12 (its start straddled the edit: re-run on the frozen head). Frozen head (3424799a + draw files),
   each alone: w3Lure 6/6, w3Level 7/7, w3Noise 12/12, w3Thorns 7/7 (all 0 fail, exit 0). tsc 0. generalitycheck PASS (26 literals, 26
   known). knowncheck PASS. roadmapcheck PASS, timecheck PASS (after unshallow, on 8c35797f). **FULL LOCK** (per world, base e8975d4e vs
   frozen head = 8c35797f's src, 16 layouts x both settings, every non-secret stage lockall lists): 100 stages, 3200 builds, all 10 worlds
   key sets equal, **0 moved** (every run exit 0). D170: no shipped stage moves, so no castBots run is owed.
   Full unit suite on the frozen head: 3 shards started 4:37 PM (results: the line under "Unresolved" when they land).
## Polish check (box 4; tools/engine/hurtshoot.mjs, now `[port] [dsf]`, shot at dsf 2 on a frozen scratch tree = head + the toy row)
BUILT (printed by the game, D62): Normal 'w3-thorn' zone hard, Easy 'w3-moss' zone soft; bed x 760..846 y 1275, now h 24 (a shelf).
Sheet: reference/qa-reports/ENG-THORN/shots/box4-3-1-shelf-sheet.jpg (Normal land | Easy land / Normal port | Easy port).
- Normal sideways / upright: PASS on the float: the brambles stand on a World 3 stone shelf, feet fading into its top, a bare lip each
  side; reads as thorns growing on a ledge. Named, not fixed: the bramble is small (~35 px vs Pokey 89.1: bakeLone sizes it to an 86 px
  bed); the base is three slabs whose joins show, as the tower's own rows do.
- Easy sideways / upright: PASS on box and float: a soft-edged moss pad lying on the same shelf, no hard sides, no smear under it.
  Named: it reads only a shade apart from the shelves' own mossy tops; whether Easy's soft floor must read more distinctly is the lead's call.
- Toy geometry (fixture only, not 3-1's roll): its bed lies under the continuous storey above (760..912 at y 1121), so no fall reaches it.
## Pushback
1. 3-1's own roll (this base, seed 1, both settings) lays NO hurt bed; the stills are the toy. The beat-4 thorns are on the level's branch.
2. The lips are real ground (safe beside the bed): the look and the collision agree. A lip that cannot be laid is named by the check.
## Unresolved
Suite shards (running past the line: counts below when they land), FREEZE (a), landing, (b): NOT done (see EXACT NEXT STEP). One-walled hollows
in a world with no pit painter: not covered by the check (no roll lays one).
## Lessons applied: D40 (the base built first, (b) reuses it), D59 (runs past the line named, waited for before stop), D168 (named, not run),
D170 (no shipped stage expected to move; the lock proves it), rule 22 (engine only, no level data), rule 29, D62, D41, D57 (queue read at push).
## Learned: a draw that lays art "on" a piece must run after that piece's painter; a still at 2x of the bed alone (crop) shows it at once.
## Method update (level.md / STAGE-RULES §4, proposed): "every hurt bed sits on solid painted ground its whole width plus a lip" as a rule
with w3Thorns' check as its gate; hurtshoot.mjs at dsf 2 for the judging look. Turnover: engine-core.md at task end (ENG-THORN continues).
