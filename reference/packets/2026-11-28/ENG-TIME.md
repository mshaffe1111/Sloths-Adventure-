# ENG-TIME (R-165.615: the time model counts the glow-dark stops, so a down tower in the dark stops growing its signature). Written by the lead 11-28.

You are ENG-TIME, an Engine member (Opus 5.5 xhigh) on Sloths Rainforest Adventures. 3-1 (World 3's first level, a down tower in the
glowworm grotto) is READY at midnight tonight; its signature node swells because the clock under-counts the dark. Messages to the lead go
to session_id '@parent' (send_message), never to a name in a file; they carry no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md rules 22, 26, 28, reference/methods/release.md 4c, reference/methods/dispatch-packet.md (last section), the row:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:reference/ROADMAP.md | grep -E '^\| R-165.61[56] '`, and the
design's length: `git fetch origin t-design-31-32 && git show origin/t-design-31-32:reference/design/3-1.md | sed -n 16,20p`.

THE FIND (KIT-W3a-t, checked by the lead at the lines): 3-1's budget is computed (pipeline.ts:435 targetSeconds; stageTime.ts:94): sprint
= 153 s; the chunk deal gives every node count 1. But the CLOCK grows it: pipeline.ts:5186 `short = typical < budget.seconds.target ||
fast < fastFloor || easyFast < ...` -> grow('one more section') -> growPlan (:5261-5277) adds each new section to the LAST working node
(nodes reversed) = the signature: on the real row (t-kit-w3a 0288a6496, seed 1 Normal) S laid 10 sections. The model under-counts a down
tower in the glow dark: 3-1.md :16 budgets ~1.5 s of stand-still at each of ~14 rims (~20 s); the drops are modelled ~0.4 s each.

THE LEAD'S RULING: fix the TIME MODEL (the root): gen2Model counts each glow-dark rim's stop (Pokey stands still until the glowworms wake),
in typical, fast and easyFast alike, with the wake time DERIVED from the game (dark.ts / the glow sleep-wake constant, file:line; never a
guessed 1.5). Check the drop model too (how long a fall of the tower's heights really takes on the real engine, SIM_DTS; if the model is
off, fix it the same way, general). growPlan does NOT change (R-165.616, later). General (rule 22): every glow-dark stage; World 1/2 have
no glow darks, so every shipped stage stays byte-identical (the lock proves it).
STEPS: 1. A red first: on 3-1's real row (t-kit-w3a, its current head; ask '@parent'), seed 1 Normal + 3 more seeds x both: print typical/
fast/easyFast, the budget, and S's laid count (today: S grows to ~10). 2. The fix; S's laid count falls toward its share (report each
node's laid count per roll); the plant (undo -> S swells again). Compare the model's typical to castBots' measured 3-1 run times (the
child/middle bots ran 132-188 s on box 6's head): name the gap. 3. The lock vs t-eng-w3's tip (every World 1/2 stage byte-identical; a
World 3 stage that moves is named and intended); tsc; generalitycheck; the D168 set vs the base; the CI tool line. 4. FREEZE -> '@parent'
(the lead starts the tails); land on the relay (merge the then-tip by hash, re-check, ff, ls-remote equal).
BASE: t-eng-w3's landed tip (ls-remote; 9c01b3cc now, more land tonight: merge each landed hash by hash before your freeze). Branch t-eng-time.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93).
Never change a test or a rule to get past a red (law 22). THE BOX: 28 minutes or 320k context; gates started inside may finish past the
line (late counts to <branch>-late); at the line write the EXACT NEXT STEP at the top of reference/qa-reports/ENG-TIME/REPORT.md (stamped
by `TZ=America/New_York date`), push, report with "Learned". Lessons: D15, D19, D168, D170, rule 22.
