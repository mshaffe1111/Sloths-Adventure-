# ENG-HUD31-a: R-165.678 the HUD reads over World 3's glow (3-1 READY polish)

EXACT NEXT STEP (Wed 12/2 7:47 PM ET): IN PROGRESS: wait for the two lock runs (base e93f25a1a and fix, --layouts 16, running in this container), cmp them, write the cmp line here; then clipcheck's counts, the sideways forced-fade still and a 1-1 still with a pickup under the hearts; then report to the lead.

Branch t-eng-hud31 from e93f25a1a. Fix commit d3ded858f (CSS + one constant); planted test f25c6e17b. Lead's GO on the show-first
(BEFORE + mock-up) before the fix was committed.

## Root (found first, on the real page)
Not a glow drawn over the HUD and not draw order. The HUD's see-through fade (src/components/hud/seeThrough.ts, hud.css `.vh-see`
opacity .3) fades a HUD piece when a pickup, an animal or Pokey is under it. At 3-1 roll 4's wake (upright), a petal sits under the top
left, so the first two hearts and the lives badge drop to 30%; over the petal's glow on the dark stage they do not read. The goal counter
already had a reading floor for the same reason (QA v198, `.vh-goal.vh-see` .62, GOAL_MIN_OPACITY); hearts and lives had none.
Counts line from the real BEFORE page (stills/log-before-mock.txt): `HUD pieces 9, faded 3`: vh-heart op 0.3, vh-heart op 0.3,
vh-medal-wrap op 0.3; page errors 0, sky woken, roll 4. Sideways at the same spot: `HUD pieces 9, faded 0` (nothing under the HUD;
the kit's "sideways is clean").

## The fix
- hud.css: `.vh-heart.vh-see:not(.hidden), .vh-medal-wrap.vh-see:not(.hidden) { opacity: .62 !important; }` (the goal counter's floor).
- seeThrough.ts: `VITAL_MIN_OPACITY = 0.62` (the number the test pins the CSS to).
- Every world, not only W3 (lives and hearts are what a child checks anywhere). Whatever is under them still shows through at 38%.
- No canvas draw, no engine code, no layout: drawcheck not needed (no new draw); engine.ts untouched, so no D168 text-readers set; the
  two tests that read hud.css / seeThrough as text are run below.

## Counts (each file alone; base logs named)
- Planted: seeThrough.test.ts 'the hearts and the lives badge never fade past reading' RED on e93f25a1a with the test only:
  planted-red.txt `tests 4, pass 3, fail 1` EXIT 1. GREEN on the fix: logs/fix-seeThrough.test.txt `tests 4, pass 4, fail 0` EXIT 0
  (base logs/base-e93f25a1a-seeThrough.test.txt `tests 3, pass 3, fail 0`: +1 = the planted test).
- w5QA5.test.ts (reads hud.css for the goal floor): base logs/base-e93f25a1a-w5QA5.test.txt `tests 10, pass 10, fail 0`; fix
  logs/fix-w5QA5.test.txt `tests 10, pass 10, fail 0`.
- All hud tests + w5QA5 together on the fix: logs/hud-readers.txt `tests 46, pass 46, fail 0` EXIT 0.
- tsc: logs/tsc.txt EXIT 0.
- clipcheck: running (started on the fix); counts line to come.
- Lock (`lockall.ts --layouts 16`, base e93f25a1a vs fix; the fix run started with the fix in the working tree, same bytes as d3ded858f):
  running; cmp line to come.

## Stills (fresh loads of the BUILT page: a development build, NODE_ENV=development vite build --mode development, of the scratch
merge = origin/t-kit-w3a-aq 3c1a98721, which already contains e93f25a1a; the AFTER build is the same plus the fix's two files; never pushed)
Tool: shots31hud.mjs (the kit's shots31.mjs + a HUD-piece dump, MOCK css and FORCE) and shotAny.mjs (any level: searches pins until a
pickup sits under the hearts). Logs: stills/log-before-mock.txt, stills/log-after.txt, stills/log-any.txt.

## Polish check (each looked at the way Matt will on a phone)
- 31-before-up-skyafter.jpg (+ -corner.png): the defect: first two hearts dim, the 'x3' badge a ghost over the petal's glow. ROUGH.
- 31-mock062-up-skyafter.jpg (+ -corner.png): the planned CSS injected into the same page: both hearts and 'x3' read, petal visible.
- 31-after-up-skyafter.jpg (+ -corner.png): the fix's built page, upright, at the wake: `faded 3`, each op 0.62. All five hearts read
  red, the badge's sloth face and 'x3' read; the petal shows above the badge. Clean.
- 31-after-side-skyafter.jpg: sideways at the wake: `faded 0`, hearts, badge, goal log and Menu all whole and bright. Clean.
- (to come) 31-after-forced-side-skyafter.jpg vs 31-before-forced-side-skyafter.jpg: every heart and the badge forced faded sideways, base vs fix.
- (to come) 11-after-up-pickup.jpg: 1-1 with a pickup under the hearts on the fix.

## Learned
- "Washed out under a glow" was a CSS rule doing its job without a floor: dump the HUD pieces' classes and computed opacity from the
  real page (one evaluate) before reasoning about draw order. It named the root in one still.
- A floor on one HUD piece (the goal counter, QA v198) is a pattern: every piece the child reads at a glance needs it. Proposed rule for
  the next HUD change: any new data-hud-fade piece that carries a number or a life says its floor in hud.css with a test pinning it.
- The kit's dev-build recipe needs `NODE_ENV=development` as well as `--mode development`, or `import.meta.env.DEV` is false and
  `window.__engine` is missing (the shooter then reports NOT STARTED with the game running).

Lessons applied: law 3 (checked the fact on the real page before acting), law 2 (judged the real screen, both ways up), law 22 (no test
loosened; the floor matches an existing standard), D173 (stills from fresh loads of built pages, the dev build named), CI #93/#124
(every claim carries its counts line, each expected count names its base file).
