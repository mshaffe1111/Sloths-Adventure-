# Sloths Rainforest Adventures

Matt's phone-first side-scrolling sloth platformer.

**How we work is one page: `reference/RULES.md`.** It replaced every law, lesson list, playbook and role card on 2026-12-03
(Matt: "Everything that's been established to this point, consider it broken"). If an older file disagrees with it, it wins.

- **The lead** starts at `reference/RULES.md` and `reference/STATUS.md` (one page: the scoreboard, what is promised to Matt,
  the lanes, what is next), at every start and after every memory compression.
- **A team member** reads `reference/RULES.md`, its card (`reference/cards/engine.md`, `level.md` or `release.md`) and its brief.
  Nothing else unless the brief names it.

## The flow
1. **Pieces ready** (engine line): more than one level at a time (Matt 12-14), each on a shared base: a level's own new pieces are finished and proven before it
   starts; then they are frozen. A piece is built once and reused.
2. **Levels** (level line): a level is data only, one builder, one sitting, clock running. An engine fault stops the level and
   goes to the engine line. It is never patched inside the level.
3. **Release**: each level when ready; one session runs the full set of checks once; the lead plays it; Matt says "push".

## Matt
- Plain spoken words, Eastern time, one multiple-choice question at a time, pictures before big screen changes.
- Tell him the truth the same hour, say whether a thing was checked or only reported, disagree honestly. No apologies.
- **Releases:** a PR only when Matt says "push"; not a draft; he merges it. Then check the deploy ran and the APK is on the
  Releases page (`reference/methods/release.md`).
- **Safe-keeping pushes** of a work branch are not a release; push whenever a branch holds work worth keeping.
- **Test link:** after a round of changes he should see, rebuild and republish his link in place
  (`python3 tools/testlink/build.py`, then the Artifact tool; `reference/HANDOFF.md` §6). The lead plays it to the exit first.

## The game (Matt's product decisions)
- Touch controls only; every stage works upright and sideways; the loop is locked at 30 frames a second on purpose.
- Done means polished on a phone, not just working. Anything that changes a major part of the look is painted art, made on
  Hugging Face first (the lead decides each job and logs it in `reference/art/HF-SPEND.md`; about $10 stays in reserve; the
  token never goes in code, commits, files, messages or memory). Small code-drawn touches are fine.
- Every piece is sized against Pokey; the art inventory is the catalog the engine reads (`src/game/art/inventory.ts`).
- New replaces old outright once it passes; no on/off switches; nothing untested or half-finished reaches `main`.
- Stage rules and their numbers: `reference/STAGE-RULES.md` (stages take at least 2 minutes; the first appearance of a mechanic
  is taught; Dot explains any locked exit; straight up or down on a vine always climbs; a required crumbling platform is whole
  again on respawn). Variety comes from more pieces, never from rerolling the same ones.
- Built to pass Google Play (`reference/PLAY-STORE-RULES.md`) and to be smooth on every phone (`reference/PERFORMANCE-RULES.md`).

## Helpers
- Model and effort follow `tools/team/models.json` (a hook refuses a mismatch): every builder on Opus 5.5 at high (engine
  builders tag `engine`), extra high for release, merge and the hardest engine work. Fable 5.2 is an advisor only (tag
  `advisor`; Matt 12-07): the lead asks it a hard question or a second read; it never builds. Never low, medium or max.
- The lead sets how many lanes run (Matt 12-15: "I'm going to let you manage how many lanes we have"). Every 30 minutes while one
  runs, the lead opens the work itself and sends rough work back.

## Checks
What each check is, what it catches and how to read a failure: `reference/methods/gates.md`. CI's exact list is
`.github/workflows/gates.yml`. A helper runs `npx tsc --noEmit -p .`, the whole test file of what it changed, and the checks its
change can affect. The full set runs once per release, on the exact head that ships. A failing check is fixed, never loosened.
