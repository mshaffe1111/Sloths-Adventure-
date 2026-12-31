# Methods: the proven way to do each kind of job

Matt, 2026-11-01: "When you identify something that works, everybody uses that method... so helpers aren't doing things always from
scratch. They understand what works, and they always build towards that standard using that method... after every release we're always
going to find things that are better... if using Hugging Face, this is the best way of getting results, so that it's not always a trial
and error."

This folder is our standard work: one file per kind of job, holding the method that has worked best so far. It is the starting point for
every helper, and it gets better every release. (Lean calls the spreading of a proven practice "yokoten": copy the method and its
reasoning, adapt it, improve it, and write the improvement back.)

## The rules

1. **Every brief names its method file(s)** under "Method:". The helper reads it first and follows it. Doing it differently is allowed
   only with a reason, and the report must say what was different and how it turned out.
2. **Every report has a "Method update" section:**
   - what worked better than the method (with the before/after that proves it);
   - what was tried and failed, and why (failures are kept too, so nobody pays for them twice);
   - the exact edit proposed to the method file.
   A report without it is sent back.
3. **The lead merges method updates** when merging the helper's work: proven changes go into the method file, marked with the date and
   the evidence. An idea that is not proven yet goes under "To try", not into the steps.
4. **Retro after every release** (CONTINUOUS-IMPROVEMENT.md): which method saved a redo, which one failed, and what changes in each.
5. **A job with no method file** gets one: the first helper to do that kind of job writes it as part of its report.
6. **Keep methods short and exact**: the steps, the commands and settings, the sizes, the checks, the pitfalls, and one example of output
   at the bar. Link to the tools; don't copy them.

## Template (copy for a new method)

```
# Method: <kind of job>
Last proven: <date>, <branch/commit>, <what it produced>. Owner of the last update: <session>.
## When to use it
## Steps (exact: tools, commands, settings, sizes)
## The bar (what "done" looks like; 1-3 examples or screenshots)
## Checks before reporting (which shots, which saves/orientations, which gates)
## Pitfalls we already paid for (date, what happened, what to do instead)
## Tried and didn't work (so nobody tries it again blind)
## To try (ideas not yet proven)
```

## Index

| Method | File | Status | Writes/updates it next |
|---|---|---|---|
| Hugging Face art, all kinds (models, starts, img2img settings, seeds, keying, edges, sizes, budget log, getting files back without the token) | `hf-art.md` | written 11-01 (hf-backdrops2) | next HF helper |
| Painted backdrop strips (far/sky/middle/near, both orientations, FAR_BY_STAGE, floor.py depth floor) | `hf-backdrops.md` | written 11-01 (hf-backdrops2) | next backdrop helper |
| Building a stage or a world (generator sections, variety, teaching, curation) | `stage-build.md` | the rules are in STAGE-RULES.md; the method (order of work, tools) to write | next stage helper |
| Designing and building ONE level as a level (one idea grown beat by beat, one graph with one piece a beat, the phone's numbers, the bots, the gates; scored on reference/design/LEVEL-BAR.md) | `level.md` | written 11-12 (W1C, 1-3) | next level builder (1-2, D12) |
| A script that plays a level by touch on the page (the thumbs inside the page on a slowed one, measuring the hand, player or level) | `touch-players.md` | written 12-24 (DIRECT-63) | next touch player |
| A level on a slow line: who gets the line, each level's recorded list of files (record a changed level again), the stopwatch, the offline store's check | `slow-line.md` | written 12-24 (DIRECT-63) | whoever changes what a level loads |
| Scoring a stage's hardness on the meter (score.ts: bits per challenge, stakes, overlap, novelty; World 1's anchors; judging against a target; the bots as a cross-check) | `difficulty.md` | written 11-12 (DIFF-ALGO); its two route traps fixed 11-13 (S1) | next meter job (S2 METER-GATE) |
| Fixing an unfair spot (check the ruler first, first-timer bots, real-engine repro, fail-before/pass-after test, stage hashes) | `stage-fix.md` | written 11-01 (w8-rope2 + bot-fix + fix-petals) | next stage-fix helper |
| A feel-test room (one new move alone for Matt: engine piece first, QA-build-only room, plain entry, side-by-side compare, stopwatch, real-input clips, placeholders named) | `feel-room.md` | written 11-12 (FEEL-PAIR) | next feel-test helper |
| Smoothing a move that "feels off" (a snap, a stall, a dead stop) without moving any stage: measure on the real engine frame by frame, a drawn-only fix, before/after clips | `feel-fix.md` | written 11-13 (FEEL-VINE, R-165.214); indexed by INT-6 (roadmapcheck) | next feel-fix job |
| A menu screen or pop-up (nav kit, Back, safe areas, save states to shoot, clipcheck) | `menu-screen.md` | written 11-01 (whatsnew) | next menu helper |
| Player-facing words (Pokey/Dot voice, per-item lines not templates, no repeats, approval) | `player-text.md` | written 11-01 (journal-voice) | next writing job |
| Measuring performance (frame times, first frames, throttling, what this container can't measure) | `perf-measure.md` | written 11-01 (warmup-5m) | next perf job |
| In-play words on screen (Dot's box, thought bubbles: keep-outs, draw order) | `in-play-text.md` | written 11-01 (dot-box) | next in-play UI job |
| Painted icons (satchel recipe, one object per meaning, sizes, icon register) | `icons.md` | written 11-01 (icons-painted) | icons-painted (B-E) |
| Gates (artcheck, drawcheck, clipcheck, playerText, art-use, knowncheck) | `gates.md` | written 11-01 (kaizen-gates) | whoever adds a gate |
| Test link and release (build.py, Artifact publish limits, release branch, PR, deploy and APK check) | `test-link-and-release.md` | to write; source: HANDOFF §6-7 | the lead (11-01) |
| Cutscene art and clips | `hf-cutscenes.md` | to write; source: tools/art/hfstory, the hf-cutscenes branch notes | next cutscene helper |
| Props and sprite sheets (cutting, atlases, art-use) | `hf-props.md` | written 11-23 (READY-27: wiring a cut piece; cutting stays hf-art.md) | whoever wires a cut piece |
| Fixing a drawing fault in shared render code (trace the call, fix it once for every stage, the whole-picture check, stills both ways) | `render-fix.md` | written 11-05 (engine-render, R-164.6/7/8) | next render helper |
| Building, extending and shipping a stage's proven seed list (the sweep on 4 workers, old seeds kept in place, the relay drop-outs, the chunk and offline proofs) | `seed-list.md` | written 11-11 (Engine, R-165.112) | next Engine member who rebuilds a list |
| Making a level (designed before it is built: the one idea, the arc as data, rolls, tests with planted faults, real-game stills, bots, gates, the Learned table) | `level.md` | written 11-12 (W1C, after 1-3; D12's Learned row after 1-2) | every level builder |
| Choosing a level's idea: two blind pitchers (high + xhigh) pitch the next three levels; research what players loved, drawn from Matt's whole list; the lead picks or sends both back | `pitch.md` | written 11-14 (the lead, from Matt 6:23-6:28 PM ET) |
| A creature on the predator kit (the sheet, the cast, a worked example first, data, planted faults) | `predator-kit.md` | written 11-11 (EN-P) | whoever adds or changes an animal |
| A runtime stage piece on the one hook (a PieceKind in pieces/, its letter in nodeLetters.ts, a planted RealPlay test on 2+ worlds, no engine.ts edit) | `stage-piece.md` | written 11-13 (HOOKS, ENGINE-678 W0) | every Engine member adding a runtime piece (ENGINE-678 A2-B7) |
| Keeping the roadmap (numbering, sizing, closing with proof, the release sweep, roadmapcheck) | `roadmap.md` | written 11-01 (roadmap-keeper) | roadmap-keeper |
| A guardian who is met, not fought (three rounds on the one frame, his cast's own hooks, the tests that ask every guardian by himself) | `guardian.md` | written 12-28 to 12-30 (ENG-W6HERD and the seven guardians' builders) | whoever builds the next guardian (6-10, 10-10) |
| One tree that every lane joins (exact hashes, the test files touched.ts names, the freeze) | `join.md` | written 12-24 (ENG-W6A, World 7) | next session that holds a release's tree |
- `release.md`: shipping a release (the live site, the APK, both test links, the deploy checks), from 0.9.5.
- `dispatch-packet.md`: the PM's task packet and the Critic's audit packet (the 6-role team, reference/TEAM.md).
- `kit-audit.md`: auditing a world's art kit against the painted pieces, with stills (art director, 11-06; Content's method).
- `audit-fix.md`: fixing an engine audit's findings test-first with sub-helpers, the Critic and one final gate run (EN-F, 11-12).
- `board.md`: the lead's Kanban board for Matt (R-165.75): its data file, the build and its checks, when to republish.
- `MATT-RELEASE-STEPS.md`: Matt's own side of a release in plain words (what he taps, in order); the team's side is `release.md` (0.9.6).
