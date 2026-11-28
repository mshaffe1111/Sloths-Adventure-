# ENG-LURE (R-165.502, R-165.527, R-165.595): REPORT, box 5 (written Sat 11/28 2:06 PM ET; branch t-eng-lure-wip-e, NOT t-eng-w3)
Box 4: `git show 18578756b:reference/qa-reports/ENG-LURE/REPORT.md`; boxes 1-3: `git show c79f6f098:reference/qa-reports/ENG-LURE/REPORT.md`.
## EXACT NEXT STEP (box 6 starts here)
`git fetch origin t-eng-lure-wip-e t-eng-w3`; worktree from origin/t-eng-lure-wip-e; `npm ci --legacy-peer-deps`. ReadNotifications FIRST.
1. DONE: every test importing firsttimer.ts or lureHarness.ts, plus tower.test, on a FROZEN worktree at c1e9c8c31 (detach + chattr +i):
   shard A (lureBots, w3Lure, darkBots, rootBots, sporeBots, teachSpoken, tower) 110/110; shard B (eagleGlance, firstTimerBot, w6Stages,
   w1ForwardEnd, tipBand, tools/inspect/firsttimer, tools/difficulty/coveragecheck) 65/65. tsc 0, generalitycheck PASS on that head.
2. STILLS (step 3, NOT done): shoot.mjs drives the dev server by `window.__play(id)` and cannot lay a toy. Plan: a scratch Playwright
   script on `npx vite` that, in page.evaluate, `await import('/src/game/gen2/lureHarness.ts')` and '/src/game/gen2/listed.ts' (vite dev
   serves one module graph, so the page's LISTED is the one mutated), sets `LISTED['3-2'].kit = () => kitOf()` (call) or `baitKitOf()`
   (bait), plants the seed list as callRun/baitRun do (plantSeedList), sets localStorage sloth_difficulty (D62: the URL is never read),
   `__play('3-2')`, pins Pokey at the stone / at the ledge's edge, ZEROES invincibleTimer before each frame (the harness trap), and shoots
   390x844 upright and 844x390 sideways, Normal and Easy: the ring frame, the puff, the yawn; the landing, the root, the puff. Judge each.
   TRIED (scratch toyshoot.mjs, not committed): the in-page import fails on tools/engine/draft.ts:21 `process.env` (shim window.process
   first); with the shim the run hung past 400 s untraced: next, log each await (readyDraft in the page is the suspect).
3. Freeze ONE head (after 1-2), send the lead the hash, the lead starts the 6 shards; run gates.yml 'rolled' + tierBots (D126). Land
   on t-eng-w3 by hash when the lead relays both tails green; `git ls-remote` equal; send the lead the hash.

## Done-items (box 5)
- **baitAndClimb** (SKILLS.baitAndClimb, firsttimer.ts `baitPlan`, before rootTake): on a ground whose edge ahead (<= 140 px) drops onto
  a ground 200+ px below where an animal of the cast (not cleared) fears a lure post laid between his landing and it, with a vine (root)
  30-160 px from his landing and standing on that ground: he stands back from the edge until, read for the moment he lands (walk + fall,
  0.6 s + edge/150), the post's patch is glowing with its cloud 0.5 s off, or in with 1 s left, and the animal is at rest within his
  landing's noise (landingNoise for that fall) less 60 px; then walks off LOUD, goes to the root, climbs until his feet are 110 px over the
  ground he landed on (its sight, tall 80), holds still until it is cleared or back at rest (10 s cap). Any stage by its data.
- **The bait toy** (lureHarness.ts `baitSection`/`baitKitOf`/`baitBuilt`, 3-2's level-row draft, one test-only section): a climb up 400,
  a 520 px ledge (no jump across: at 240 the adult hopped the 210 px gap under it and never dropped), a 200 px landing bank with the root
  (220 tall) at 0.8, a 20 px step down to the ocelot's 600 px round, the patch at its near end (6.4/1.0/2.6). Seed 1 Normal: ledge
  13799-14319 @43, bank 14319-14519 @443, root 14479, floor 14519-15119 @463, patch 14555 r90, round 14543-15095.
- **BAIT AND CLIMB** (lureBots.test.ts, Normal and Easy): CLEAR = the ocelot cleared by 'lure' within 4 s of his landing on the bank,
  before he passes its round, 0 hits there. Skill ON: **Normal 5/5, Easy 5/5** (child, kid, adult, middle, expert). PLANT skill OFF:
  Normal 2/5 still baited by luck (middle, expert: a plain walk-off is loud; the spec flies any landing moment as taken 49%), child and kid
  hit once, adult unhurt with no clear; Easy 0/5 cleared. So the plant is 3-3.md NEW 2's "the clear count misses the goal", not one tier.
- **Step 2, middle Easy on ringToCall's toy: LUCK, a red for the bot.** Run 1 (skill on): t 88.80 the ocelot, standing at 13722 inside
  the patch's reach (13775 r90) on its round, turns 'hunt' at his own hop (he is airborne at 13484, 211 px short of the stone at 13695,
  vx 283) with the cloud in, and is chased off 0.03 s later; he never rings. Run 2 (skill OFF): the same frames, the same clear. The
  animal IS in his way (its round 13507-14451 covers stone and patch): his hop baited it at a lucky moment, so the Easy test's clear
  does not prove the skill. Box 4's fix (add `rang` to the Easy check) would make middle Easy RED on this roll: the lead's ruling.
- tsc 0; generalitycheck PASS 26/26 (both on c1e9c8c31); lureBots 6/6 on c306dfb65; t-eng-w3 dcccd1641 merged by hash (c1e9c8c31).
## Polish check
- NO stills this box: neither the call nor the bait has been looked at on a phone (step 2 of the next step). NOT done, named.
- The bait clears on the landing frame on this lay (the ocelot at rest in hearing is already in the patch's reach), so the root climb
  rarely runs: a clip of beat 6 (3-3.md's landing, climb, puff) would show no climb. The lay is the toy's, not 3-3's: name it on 3-3.
## Pushback
- The packet's plant for the bait ("RED with the skill off") cannot be "no tier is baited": a walk-off is loud by the engine's own rule,
  so a lucky tier is baited without the skill (Normal 2/5). The test uses the spec's own plant (the clear count misses). Lead to confirm.
## Suggestions / Unresolved
- `playRow(row, kit)` in listed.ts: two callers now (callRun, baitRun), the stills harness a third.
- Stills (call and bait), the freeze, the 6 shards, the CI tool line, tierBots, the landing: NOT done.
- One roll per setting (seed 1); middle Easy's luck on the call toy (step 2) waits on the lead's ruling.
## Method update
- methods/level.md bot-toy pattern: a test's "plant" for a skill whose action the engine also gets by accident (a loud walk-off)
  is a COUNT across tiers, never "no tier gets it"; and read his feet as p.y (RealPlay: on a bank at 443 he stands at p.y 443).
## Lessons applied
D57 (notifications at each boundary: the lead's dcccd1641 merged at once), D59 (no run left unnamed: the frozen shards are named in
step 1), D30 (stamps from date), law 3 (each miss traced by printing what the bot saw: the hop over the ledge gap, the 48 px feet), law 22.
## Learned
- Read every body coordinate off a printed frame before using it in a skill: p.y + p.height cost one red (the noise read 317, not 358).
## Turnover note
- reference/handoffs/engine-core.md is rewritten at the landing box (not this WIP box); this REPORT carries the open items.
