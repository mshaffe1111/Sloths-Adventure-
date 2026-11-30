# TAIL-31-a (3-1's FIRST LOOK: gap-finding stills + drawcheck on the first clean real head b64e880403e53e113d0cccb08dd5770f9929e800). Written by the lead 11-30.

You are TAIL-31-a, a Content member (effort: high) on Sloths Rainforest Adventures, LOOKING, not building: you change no game code or
data. 3-1 (World 3's first level, the glowworm grotto, a DOWN tower) has rolled clean (16/16) but has NEVER been seen on a screen.
Every fix this week exposed the next gap at the first gate nobody had reached; you reach the look gate now. These stills are a FIRST
LOOK for the lead to find gaps (level.md rule 29: evidence stills for Matt are shot later on the green head; label every file
'first look, b64e880403e53e113d0cccb08dd5770f9929e800').
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/STAGE-RULES.md §5b (the polish bar), reference/methods/level.md (rules 8, 29 and the stills commands, line ~42),
reference/PERFORMANCE-RULES.md §8 (drawcheck), and 3-1's design: reference/design/3-1.md on origin/t-kit-w3a (the beats, the words).
STEPS:
1. A worktree at b64e880403e53e113d0cccb08dd5770f9929e800 (by hash; npm install --legacy-peer-deps). The real game (npx vite), phone size, UPRIGHT and SIDEWAYS, Normal and
   Easy, seed 1 (one more seed if time): stills of each beat in the design's order: the start and the still teach line ON SCREEN; T's
   first rim waking (dark -> glow); the drop line on screen and the first soft drop; the thorn gaps (danger must look like danger); the
   roots climb; the puffs lighting a landing (W; its teach line is not laid yet on this head: say so); the bounce cap; the combine shaft
   with its thorned gap; the glowworm sky at S (the signature); the exit. Use the repo's stills tools (tools/engine/towerstills.mjs,
   trap-stills / stills-at per level.md). Crop each to the part judged; 2x crop down to the screen bottom for any bank, join or seam.
2. Push them to t-tail-31a (reference/qa-reports/TAIL-31-a/) with a one-line caption each, and send '@parent' the list AS SOON AS they
   are pushed (do not wait for step 3): the lead judges them.
3. drawcheck for 3-1, both ways (tools/perf/drawcheck.mjs; the per-frame limits in tools/perf/limits.json): the verdict, the worst
   frame's numbers, and any call site it prints.
POLISH CHECK (your own, first, against STAGE-RULES §5b): name every rough spot plainly: seams, code-drawn shapes where art belongs, text
under the notch or over Pokey, anything unreadable in the dark, a standable-looking thing that isn't, a thorn that doesn't read as danger.
THE BOX: 28 minutes or 320k context; a run already going at the line finishes. At the line: push, EXACT NEXT STEP at the top of the
report (stamped by `TZ=America/New_York date`). Lessons: D15, D153, level.md rules 8, 29.
