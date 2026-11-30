# TAIL-31-a REPORT: 3-1's first look (first look, b64e880403e53e113d0cccb08dd5770f9929e800)

**EXACT NEXT STEP (11/30 10:46 AM ET, `TZ=America/New_York date`):** the lead judges the stills in `stills/` (one line each in STILLS.md)
and rules on gaps 1-7 below; gap 1 (the spore zone line at spawn) is ENGINE-WORTHY and wants an engine member: engine.ts:2016's
zone-line test needs a y band on a DOWN stage, with a plant (a spore zone 3,000 px below must NOT speak at the rim). Then a second look
on the green head (rule 29), with 2x crops of the banks and seams I did not cut.

## What was shot, on what (D62)
- Tree: detached worktree at b64e880403e53e113d0cccb08dd5770f9929e800 (by hash), npm install --legacy-peer-deps, `npx vite --port 5199`.
- The page BUILT the gen2 DRAFT 3-1 (draftBoot first, as tools/engine/draftshoot.mjs; the live 3-1 on this head is still the old hand
  build, read: no gen2, exit at x 34292): **seed 16847** (layout 1; not seed 1: no second seed shot, time), node string
  `A Tg1< Dc1_> Pf1^< Xg1^> R Dc1_> Wf1^> R Pb< Cg1_> R Sg1_< E`, travel down. Easy built the same seed; the page reported `easy`.
- 412x915 and 915x412 at 2x; Normal and Easy; 24 spots each (STILLS.md). Tool: `shoot.mjs` here (scratch, not a repo tool).

## Gaps (first look; each names its still)
1. **ENGINE-WORTHY: the first line Dot says on 3-1 is the wrong one.** At spawn the engine says "Sleepy spores puff out here."
   (`stills/teachcard-01-start-*`, stageHint read from the page). engine.ts:2016 tests a zone's nearness by x only
   (`p.x < z.x0 - 420 || p.x > z.x1`), so a spore zone ~3,000 px BELOW speaks at the top of a DOWN stage, before the still teach and
   long before W. The same x-only class as 3-1.md's "which lights wake" pushback.
2. **The signature does not read as a signature.** `11-sky-lip-woken`, `11b-sky-down`, `11c-sky-deep`: the same lit cave and hanging
   glowworms as every other woken beat. No roof 'sky', no field of lights, no camera pull-out. Matt would not say "there's a sky".
3. **Thorns do not shout danger.** `06-thorn-gaps-woken`, `06b-thorn-gaps-mid` (upright and sideways): thin, dim brown brambles in
   the gap; the design asks them bright-rimmed when lit. Easy lays none there (moss), as designed (`06-*-easy-*`).
4. **Two beats built as other pieces than the design names.** Beat 2 (D_, "three soft shelves") rolled `w3-two-roots` (`04-beat2-roots`);
   P f1 ("glowing fungus caps over dark water") rolled `w3-shelf-hops`: stone shelves (`05-caps`). If the kit's pick is ruled right,
   the design's words should change; if not, the pool.
5. **Dot's card over the landing (upright).** In a DOWN stage the decision is below him; the card sits on the lower-middle third
   (`07`, `08-*`, `09`, `11-*`, `12`), and in `10-shaft-woken` it covers Pokey's head. (Which line is up in `stills/` is an artifact:
   nobody taps it; where it sits is real.)
6. **Exit: text cut at the edge.** `12-exit-normal-upright`: "door!" clipped at the right edge; the shrine half off screen.
7. **The dark half-shows the way.** `02-T-rim-dark`, `06-thorn-gaps-dark`: sleeping glowworms are drawn in bright soft halos before
   the stop, so the layout is half read before stillness pays. A ruling, not a defect, maybe.
- Also seen: the woken light is a union of soft blobs with black lobes between them (sideways `side-key.jpg`); upright, the bottom
  ~40% is black at nearly every beat (the bounded wake doing its job, but the next-but-one shelf is never in view). Pokey's pose at
  `03b` (hands on head) and `02-T-rim-woken` (arms up) is unexplained: the idle while lights wake? Worth one look.
- **The Dot card did not draw in my teach-card frames** (engine said the line, `stageHint` set, no DOM card in the screenshot) though
  it drew in the plain set: I did not run down why (time). The ON-SCREEN teach line is therefore NOT proven by a still; the engine's
  order of lines is (spores, still, drop).
- W's teach line (3-1.teach.puff) is not laid on this head, as briefed; `08-puffs-*` have no puff line.

## drawcheck (3-1, both ways): **PASS** (`drawcheck-3-1.txt`)
Run with the gen2 draft booted: a LOCAL, UNCOMMITTED, now reverted patch to tools/perf/run.mjs (draftBoot injected when PERF_DRAFT is
set) and limits.json's scenarios narrowed to ['3-1'] (the limits themselves untouched). Its spots at x 572 and 1222 fit the draft's
~1,280 px width, not the hand build's. Worst frame numbers: upright drawImageScreens 6.12 / 7.5, fillStroke 742 / 1800, drawImage 174.5
/ 400, shrunkOver2_5x 3 / 32; sideways drawImageScreens **6.49 / 7.5** (the closest to a limit), drawImage 207.7, fillStroke 631,
shrunkOver2_5x 17 / 32 at spot 1 (x 1222): call sites bounceArt.ts:123 drawBounce 5.48/frame, envPlants.ts:70 glowDot 2.23,
protoArt.ts:904 drawBranchArt 2.16, paintedScenery.ts:104 0.71, bounceArt.ts:131 0.29. Gradients, shadows, readbacks 0. **Scope:**
the harness's 4 fixed spots a side, not the puff shaft or the signature; a full-lit signature (gap 2) would need its own run.

## Polish check (mine, STAGE-RULES §5b)
Rough, named above: 1 (wrong first line), 2 (flat signature), 3 (thorns), 5 (card over the landing / over Pokey), 6 (clipped text),
the blob-edged light. Seams and banks: NOT judged (no 2x crops; cut for time). Code-drawn shapes where art belongs: none spotted at 1/3
size; the glow dots are glow.ts's small touch.

## Lessons applied
D62 (the BUILT seed and setting read from the page), D153 (a result without its counts is NOT RUN: drawcheck's numbers are pasted),
D163 (every fact here is from the page or the file:line read this hour), level.md rules 8 and 29 (both ways; labelled first look).
**Learned:** the plain draft shoot (?lessons=off) hides Dot's order; the engine's `stageHint` read per shot found gap 1 in seconds.
A first-look tool for down stages should print the line said at each spot.
