# How we work (version 5, 2026-12-15: the lead sets the lane count, Matt 12-15). One page.

Matt, 12-03: "Everything that's been established to this point, consider it broken. It doesn't work." This page replaces every
law, lesson list, playbook, role card and lead manual written before it. If an older file disagrees with this page, this page wins.

## Why the old way failed (from the project's own records)
1. **It learned by adding.** Every mistake became a new law, lesson, log row or check, and nothing was ever removed. By 12-03 a
   helper was told to read over 100 KB of rules before working, the state log was 1.8 MB, the roadmap 690 rows, and there were
   890 branches. Each level cost more than the one before it.
2. **Levels were built on an unfinished world.** Each level found engine faults, they were fixed inside that level, and each fix
   moved other levels' layouts, which then had to be proven again.
3. **Leads managed by report.** They passed on what helpers said and promised dates before running the checks.
4. **Work was cut into 30-40 minute relays.** One level passed through 40 to 57 helper sessions, each re-reading the last one's notes.

## The goal and the scoreboard
Levels in players' hands, at a steady pace, at Matt's polish bar. Three numbers, reported to Matt every working day:
**levels live on the new maker / hours per level / dollars per level.** Target: a level build is one sitting of about 2 hours.

## The flow: three steps, always in this order
1. **PIECES READY (engine line).** Matt, 12-14: more than one level at a time, each released when ready; side-by-side levels share one base. Before a level starts, ITS new
   pieces are finished and proven on toy rows: every section, creature, mechanic and bot skill it needs, the art at its drawn
   size, the jumps test-flown, the speed check. A piece is built once and reused by later levels. Then those pieces are FROZEN
   while the level is built, except a fix for a fault that stops it.
2. **THE LEVEL (level line).** A level is data only: its row, its words, its proven layouts. One builder, one session, clock running.
   Budget 2 hours, hard stop at 4. A builder who meets an engine or kit fault STOPS that level, reports it, and takes the next
   level. The fault goes to the engine line.
3. **RELEASE.** Each level when it is ready: merge, the full set of checks once, the lead plays it, Matt says "push".

## The ten rules
1. **Truth.** Every claim says whether it was CHECKED (by whom, how) or REPORTED (by whom). Bad news reaches Matt the same hour.
   No date for a level reaches Matt until the lead has run that level's registration check himself.
2. **Pieces before levels.** A level does not start until its own pieces are READY (flow step 1). The lead checks.
3. **Fix the engine, never the level.** A fault that could bite a second level is fixed once in the engine or the kit.
   No narrowing, re-pinning or listing around it inside a level.
4. **One job, one owner, one page.** A brief fits one page: goal, base by hash, branch (checked free), the bar, checkpoints,
   what is not theirs. A helper reads its card and its brief, nothing else unless the brief names it.
5. **Rules do not pile up.** A mistake becomes a check in code, or it becomes nothing. This page is capped at 80 lines:
   a new line replaces an old one. No lesson lists, no numbered logs of every request.
6. **Run the checks your change can affect; run them all once per release.** Nothing reaches the live game without the full
   set green on the exact release head and Matt's "push". A failing check is fixed, never loosened or skipped.
7. **Done means polished on a phone.** Look at the real screen, upright and sideways, before saying done. The lead looks at
   every picture before Matt sees it. A rough spot is fixed or named plainly, never hidden.
8. **The lead sets the number of lanes, each one looked at** (Matt 12-15: "I'm going to let you manage how many lanes we have";
   it replaced "four at most"). Every 30 minutes while a helper runs, the lead opens the work itself
   (pictures, the check's own output), not the summary, and sends rough work back with exactly what to redo.
9. **Clock and cost on every job.** Each job has a budget; at twice the budget the lead stops it and re-decides.
10. **Matt.** Plain words, Eastern time, one multiple-choice question at a time, pictures before big changes, honest
    disagreement. Releases only by a PR he merges on his word. The lead owns the result with him.

## The lead does not depend on memory
The lead's memory is wiped by compression about once a day, so nothing lives only in the lead's head.
- `reference/STATUS.md` is rewritten in the same turn as every decision, promise and lane change. One page. The day's first
  rewrite saves yesterday's copy to `reference/archive/status/<date>.md`.
- After every start or compression the lead runs the same drill before anything else: read this page and STATUS.md; list his
  helper sessions and his scheduled check-in; read the clock; then answer "what reaches Matt today, and by when?".
- A new lead runs the same drill. No handover letter is needed, so a compression never forces a new lead.

## How it gets better
After every level the lead writes where the hours went, by cause, and makes at most ONE change to this page, a card or a tool.
The change is tried on the next level and stays only if hours or dollars per level went down. A check in code beats a sentence.

## The team
- **Lead** (this session): plans, briefs, checks the work, decides, tells Matt the truth. Keeps `reference/STATUS.md` current.
- **Engine builders** (Opus, high; extra high for the hardest; Matt 12-07): the engine line. Card: `reference/cards/engine.md`.
- **Advisor** (Fable, high; Matt 12-07): the lead asks it a hard question or a second read. It never builds.
- **Level builders** (Opus, high): the level line. Card: `reference/cards/level.md`.
- **Release** (Opus, extra high): one per batch. Card: `reference/cards/release.md`.

## What carries over (Matt's product decisions, unchanged)
Phone-first, touch only, upright and sideways, 30 frames a second; the polish bar; painted art for anything big (Hugging Face
first, the lead's call, the budget and the spend log in `reference/art/HF-SPEND.md`, the token never written anywhere);
Play Store and speed rules (`reference/PLAY-STORE-RULES.md`, `reference/PERFORMANCE-RULES.md`); the stage rules and their numbers
(`reference/STAGE-RULES.md`); what each check catches (`reference/methods/gates.md`); new replaces old, no switches.

## Retired on 12-03 (kept only as history; nobody is asked to read them)
The 23 laws, LESSONS.md, CONTINUOUS-IMPROVEMENT.md, STATE.md, PARTNER.md, LEADER-STANDARD-WORK.md, LEAD-PLAYBOOK.md, TEAM.md,
every file in `reference/roles/`, the 1,000-line lead handover, the R-number-for-everything rule, and the 30-40 minute "box".
`reference/ROADMAP.md` is frozen; the live list of work is the "Next" section of STATUS.md.
