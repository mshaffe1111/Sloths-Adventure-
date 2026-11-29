# ENG-TIME-c (R-165.615's blocker: darkBots.test.ts:323's plant finds its roll BY PROPERTY; then land the clock). Written by the lead 11-28.

You are ENG-TIME-c, an Engine member (Opus 5.5 xhigh) on Sloths Rainforest Adventures. 3-1 (World 3's first level) needs the honest clock
(R-165.615) on the line; one plant blocks its landing. Messages to the lead go to session_id '@parent' (send_message), never to a name in
a file; they carry no clock times.
EVERY reference/ doc named below (except reference/qa-reports/ENG-TIME/, the fix's branch) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (rule 28), reference/methods/gates.md (its last sections: D168 + harness tests; long-run timeouts),
reference/methods/dispatch-packet.md (last sections), then ENG-TIME-b's report: `git fetch origin t-eng-time-late && git show
origin/t-eng-time-late:reference/qa-reports/ENG-TIME/REPORT.md` (on e2755f66d: the blocker's numbers and its counts).
THE BLOCKER (ENG-TIME-b, accepted): the landing merge e2755f66d (ac8bbefb0's clock + t-eng-w3 68bd86b2 by hash, clean) turns
darkBots.test.ts:323 red: 'no end picked under that run (noOpenEnd, the plant) ... roll 15's right wall until stranded': tip 68bd86b2 1/0,
merge 0/1 ('stranded by the wall (shrine at 138.2)'). The dark toy (darkHarness.ts: 3-1's draft row, frozen manifest, clock NOT frozen)
re-rolls under the new clock, so the plant's pinned roll 15 no longer strands.
THE LEAD'S RULING (a) BY PROPERTY (D151): the test FINDS a roll whose run strands at the right wall under noOpenEnd by SEARCHING the toy's
seeds (never seed 15), so any later clock change keeps it biting; its intent and its green pair (ok 38) unchanged; the plant is proven RED
with noOpenEnd and GREEN without on BOTH 68bd86b2 and the merge. Add darkHarness's note: the toy's rolls move with the clock.
STEPS: 1. Branch t-eng-time-land2 from e2755f66d (t-eng-time-late); if t-eng-w3 moved past 68bd86b2 (ls-remote: dyPx, the soft dip, the
flag fallback and the thorn beds are landing now), merge the then-tip BY HASH. 2. The test change above; red/green proven on both trees.
3. Gates (tracked background tasks, timeouts of 90 min): dark.test + darkBots + glowStops.test + darkHarness users, the D168 set
(pipeline.ts importers + every harness test, gates.md), the CI tool line, the lock vs the tip (102/102 byte-identical). 4. FREEZE -> '@parent'
with every totals line and the stops probe on 3-1 (n13 laid per roll). 5. Land (the lander rule: one push past the line when green):
ls-remote t-eng-w3, merge by hash if it moved and re-check, fast-forward, ls-remote equal, hash + totals to '@parent'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). The
plant's intent never loosens (law 22). THE BOX: 28 minutes or 320k context; late counts to t-eng-time-land2-late. Lessons: D15, D151, D168.
