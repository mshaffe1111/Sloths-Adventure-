# ENG-FLAG: 3-1's flag refusals (lane B). Branch t-eng-flag, cut from t-eng-w3 e55091bca. Opus 5.5 xhigh

## EXACT NEXT STEP (written Sat 11/28 4:55 PM ET by `TZ=America/New_York date`, at the box line)
WAITING ON THE LEAD's RULING (PUSHBACK.md). The packet's premise is FALSE: the 9 refusals are not narrow shelves. Next, on a ruling:
(1) the root fix: a glow-dark marker `glow?: true` on Zone (zones.ts:55-91, a TYPE change, so the Architect's; or the lead rules it into
engine), set in glowZone (dark.ts:271), keepsClear = dark && glow (zones.ts:154), dark.test.ts:127-128 inputs to `glow: true` (its intent
kept: the glowworms' dark lets flags stand, the fireflies' dark does not). Diff ready: proposed-glow-marker.diff. Then planted red, lock,
respawn check (stand 3 s) on every flag that now stands in a glow dark on 3-1's 16 rolls, D168 set, freeze. (2) keep or drop the narrow
fallback commit (it moved 0 of 3-1's flags; lock 102/102 unchanged).

## What the rolls say (law 3: the lead's reading checked)
- WRONG: "no >= 160 px run in the window". Roll normal 1's refused window (route 10094-13174 px after the flag at 981,3921) holds wide runs
  on pieces 24/25/26 (352-411 px, y 4466/4813; probe/why.mts with a FLAGDBG print in a scratch copy, not committed). The placer DOES lay
  flags there (towerFlags uses laid.zones); they are TAKEN DOWN later at pipeline.ts:3992 (`checkpoints.filter(!flagInZone(sink.zones))`)
  by the glow darks dark.ts adds after placement.
- WRONG: "keepsClear is false for a glow dark". keepsClear (zones.ts:154) is false only for a dark with a SLEEPING light. glowZone wakes
  lights at the cave mouth and on run-offs (dark.ts:297-298), and a shelf with no rim has none: every dark that took a flag down had 0
  sleeping lights (557 take-downs over all 16 rolls' builds: 258 with 0 lights, 299 with 1-4 lights all awake; drops-summary.txt).
- The proof: (a) the narrow fallback alone: 16 rolls, 7 clean, 9 refused (r1-narrowfallback.txt; the same flags, now naming bricks).
  (b) the glow marker (scratch on t-kit-w3a ff52d010): 16 rolls, 16 clean, 0 refused, WITH or WITHOUT the fallback
  (r1-glowmarker-only.txt, r1-glowmarker-plus-fallback.txt). (c) keeping the dark-dropped flags without the marker: every 'flags:' line
  gone, levelCheck then refuses 'a checkpoint flag stands inside the dark zone' (levelCheck.ts:1159, the same keepsClear): one cause.
- Kit head: t-kit-w3a moved b136926d7 -> ff52d010 (reports only: `git diff --stat b136926d7 ff52d010 -- src tools` empty). Rolled on ff52d010.

## What is committed (t-eng-flag)
- The packet's steps 1-2, as ruled: towerFlags falls back to the widest piece a flag fits on (FLAG_FIT = FLAG_FOOT.left + right = 91 px,
  pipeline.ts FLAG_FIT under FLAG_FOOT: the post, Pokey's 44 px body at respawn engine.ts:6205 p.x = checkpoint.x, collider engine.ts:1202,
  the pennant, 6 px clear each end) only where no wide run is in a window (the old `break`); a hard node left uncovered the same way.
  towerFlagBreaches names the bricks of an over-long span. Red first: tower.test.ts:637 'the fallback keeps Matt's rule' RED on e55091bca
  (pass 0 fail 1), GREEN after (pass 3 fail 0). It fixes NONE of 3-1's refusals.
- Respawn check on fallback flags: NOT RUN (3-1 lays no fallback flag: nothing to check). UNRUN.
- Gates on the branch tree: tsc 0; generalitycheck PASS; D168 set: tower 56/0, towerBots 9/0, towerMend 13/0, legs 7/0, legsLay 10/0,
  flagClear 2/0, camRepick 8/0, cameraFollow 14/0, w3 10/0, dark 20/0 (pass/fail). Lock vs e55091bca (16 layouts): 102/102 stages
  unchanged (lock-vs-e55091bca.txt). Its line 'gen2 gained verdicts and drops (not hashed)' for 37 stages: NOT YET EXPLAINED (my change
  adds no stage key; check whether the base-vs-base run prints it too). Full suite, build, perf gates: not run (scoped, law 5).

## Polish check
No stills: no flag moved on any shipped or draft stage. Nothing judged by label.

## Learned
- Probe where a flag is TAKEN DOWN, not only where it is laid: a later zone pass (sink.zones) silently undid the placer.
- A proxy for a kind (here 'has a sleeping light' for 'a glowworm dark') breaks the day the lay wakes lights; mark the kind.

## Suggestions (ready packets)
1. The glow marker above (Architect or lead ruling), then 3-1's 16-roll respawn check on flags in the dark.
2. pipeline.ts:3992 takes a flag down with no re-placement: re-run towerFlags against sink.zones (any world's late zone, e.g. a firefly
   dark on a tower, would refuse the roll the same way). Not needed for 3-1 once (1) lands.
Lessons applied: D15 (checked the lead's reading before building on it), D19 (probed the pipeline's own path, libstage buildStage),
D168 (the tower importers), D170 (1-4 unmoved: lock 102/102), rule 22 (no kit brick widened; the fix belongs in the engine).
