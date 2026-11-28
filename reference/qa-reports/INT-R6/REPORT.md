# INT-R6 REPORT: release 6 (0.10.5) candidate, release-0.10.5

## EXACT NEXT STEP (see the stamped line at the bottom of this file for when it was written)
**THE FROZEN HEAD is 97412bf96a79f8570d139578e0ba98afbcaae82c** (release-0.10.5; pushed, ls-remote equal). The PR head must be exactly
this hash: this report, the tools and PR.md live on `t-int-r6` (notes), never on release-0.10.5.
1. Lanes A and B run on /home/user/wt/f6 (detached 97412bf96, `chattr -R +i src tools .github`, src/game/gen2/proven writable; main base
   /home/user/wt/main 49fdc8cb6; logs /home/user/wt/out6/g-*.log, summary out6/fullset.txt). Gate table below: PENDING rows are running.
2. The lead's tails: the 6 suite shards and the seed lists (split) on 97412bf96. Their counts go in PR.md's table.
3. When every row is PASS (or a named accepted red): the lead opens the PR from PR.md (base main, head release-0.10.5, draft false).
   Nothing more for integration unless a red appears; a fix is a new head and a new full set.

## Done-items
| # | Item | Evidence |
|---|---|---|
| 1 | release-0.10.5 cut from origin/main 49fdc8cb6, t-build-29 49059d8ee MERGED --no-ff (ab4ca0bb9), never rebased | `git diff --stat 725838998 HEAD -- src tools`: empty; everything outside reference/ identical to 725838998 |
| 2 | Nothing test-only rides in | tools/shipcheck.sh: PASS x4 on source (the tempo toy w2TempoToy.ts / '2-90' imported by no shipped file; 0 new URL/hash reads; 0 new DEV/__play/ForTest lines; App.tsx = main's) + PASS on dist (no '2-90' or 'toy-court-stones' in any shipped JS) |
| 3 | package.json 0.10.5 + What's New top entry, the lead's words | 97412bf96. The lead's first words failed whatsNew.test (2 lines, 118/95 chars; needs 3-8 lines, <= 90): caught before commit, split into 4 lines and the BOOM fact fixed ("I hop to the king’s drum": drum.ts BOOMs on ONE only), the lead approved OK-exact. whatsNew.test 4/4, playerText.test 75/75 |
| 4 | Freeze, hash to the lead at once | sent; lanes started on the frozen tree in the same step |
| 5 | §6 table | below |
| 6 | PR body draft | reference/qa-reports/INT-R6/PR.md |

## Gate table on 97412bf96 (my lanes; the lead's tails add the shards and the seed lists)
GATES-TABLE

## PLAY-STORE §6 on 97412bf96
SIX-TABLE

## Step 4b: CI time limits (seedlists jobs: timeout-minutes 45, gates.yml:113)
STEP4B

## Polish check
The What's New card (Settings > About > What's New) with the 0.10.5 entry: clipcheck's still, upright fresh (CLIPSHOT).

## Pushback
- The approved words broke whatsNew.test's own rule (3-8 lines, 90 chars): fixed before commit, the lead re-approved.
- "I hop when the drum goes BOOM": the code says the BOOM is ONE only (drum.ts), the rows ask a hop on every beat; the lead took the exact line.

## Lessons applied
D29 (no PR until every gate is green on the exact head: notes go on t-int-r6 so the PR head is the gated hash), D33, D36 (own worktrees,
ls-remote = HEAD), D42/D30 (times from `date` only), D45 (the deploy's BASE_PATH build), D57 (ReadNotifications at every step and
push), D59 (no stop with a lane running), D67 (no shell wait loops; lanes notify on exit), D78 (the box).

## Method update (release.md, proposed)
- Step 3: run `npx tsx --test src/game/whatsNew.test.ts src/game/playerText.test.ts` on the proposed words BEFORE sending them to the
  lead (the rule is 3-8 lines, each <= 90 chars); it would have saved one round trip today.
- Step 4: put the integration report on a `-notes` branch from the start so the PR head is the frozen, gated hash (INT-R5's later
  docs commits sat on the release branch itself).

## Unresolved
UNRESOLVED

## Turnover note
reference/handoffs/: none rewritten by this task (INT-R6 is a one-release packet; the lead's lead.md carries the release state).

(EXACT NEXT STEP written 3:14 PM ET 11/28 by `date`; INT-R6 box 1)
