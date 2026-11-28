# ENG-LURE (R-165.502, R-165.527, R-165.595): REPORT, box 6 (written Sat 11/28 2:32 PM ET; branch t-eng-lure-wip-f, NOT t-eng-w3)
Box 5: `git show d6f0a1f95:reference/qa-reports/ENG-LURE/REPORT.md`; box 4: 18578756b; boxes 1-3: c79f6f098.
## EXACT NEXT STEP (box 7 starts here)
FROZEN CODE HEAD **b03cb2c64** (t-eng-w3 dcccd1641 already in it; tip unchanged at 2:29 PM ET). Frozen tree /home/user/frz-b03cb2c64
(detached, chattr +i on src, tools, package.json, tsconfig.json; src/game/gen2/proven writable). ReadNotifications FIRST.
1. Pre-freeze importers on that tree (started 2:31 PM ET): shard A (lureBots, w3Lure, darkBots, rootBots, sporeBots, teachSpoken,
   tower) and shard B (eagleGlance, firstTimerBot, w6Stages, w1ForwardEnd, tipBand, tools/inspect/firsttimer, coveragecheck).
   RESULTS: see "Gates" below (filled when they end). Green -> send the lead b03cb2c64 for the 6 shards.
2. Then on the same frozen tree: gates.yml 'rolled' line 157 (the engine tools' tests, which hold every tools/inspect importer of
   firsttimer.ts), tipwalk --layouts 4, registrycheck, and `npx tsx --test tools/inspect/tierBots.test.ts`.
3. On the lead's relay (both tails green): land b03cb2c64 (plus this docs commit) on t-eng-w3 by hash, `git ls-remote` equal, send it.
4. OWED: the action frames (ring, yawn; landing, climb, puff) as CLIPS (D63), on the harness below with the bot driving.
## Done-items (box 6)
- **Ruling 2, red then green.** lureBots.test.ts's Easy call test now requires `rang` (name: "a clear by luck ... is a red"). PLANTED
  RED on d6f0a1f95's bot: `middle: rang false cleared 88.83 passed 93.50 hits 0`. Two runs traced (skill on and off, frame-identical
  86.5-89.0): middle Easy hops a 107 px dip 400 px short of the stone (13368-13475 @501 under the stone's ground @441), stands in it
  with ringPlan never reached (the stone 60 px over him > 24 px), hops out; the ocelot, already in the patch's reach at 13722 and
  facing him, SEES him (sight ahead 240, tall 80; the landing was 130 px: silent under soft 200), hunts, and the cloud sends it off.
- **The bot fix** (firsttimer.ts, general, by the animal's own sight data): ringStepHold (a stone on a ground a step up, <= RING_STEP
  80, ahead <= 260: a bot that can stand holds still, any press kept, while the animal it would call would see him at the stone or
  where he stands: ringSeen = its sight ahead/behind by its facing + RING_SEEN_MARGIN 30); ringPlan takes the stone as its goal from
  that step and holds still on the approach on the level by the same rule (it loses a still sloth: 3-2's lesson; 3-3.md beat 3's
  wait in the fern). Middle Easy now: still in the dip 88.1-~106, up, rings 106.77, the ocelot drawn, cleared 113.20, passes 118.2.
  A first try (hooking the tier stand branch) never ran: that stand is not `standing`; traced, reverted, named.
- **Ruling 1.** BAIT AND CLIMB's plant is the clear COUNT in the name and the assert: `count(off) < count(on)`, both settings.
- lureBots **6/6** on the final code (Normal call 5/5 rang+clear, Easy 5/5 rang+clear, skill off: none rings; bait N/E count plants
  green). tsc 0, generalitycheck PASS (26/26) on b03cb2c64.
- **Stills harness RUNS** (step 2). The box 5 hang: draft.ts (node-only: process.env, headlessDom) imported into the page and built()'s
  seed search run in it. Now (reference/qa-reports/ENG-LURE/stills/toyshoot.mjs.txt + prep.mts.txt): prep.mts computes each toy's
  seed + packed plan in node; the page is readied as tools/engine/draftshoot.mjs does (draftBoot.ts before main.tsx, __GEN2_DRAFT),
  imports lureHarness/listed/seedList, swaps LISTED['3-2'].kit, plants the seed, __play; pins Pokey with invincibleTimer 0 each frame;
  shoots 390x844 and 844x390, Normal and Easy (localStorage), at 1.5/3.7/6.0 s. 24 shots in 88 s. BUILT printed (D62): Normal stone
  13749 patch 13829; Easy stone 13695 patch 13775 (= the Easy trace); bait ledge end 14319 @43 (Easy 14265 @41), patch 14555 (14501).
## Polish check (contact sheets: reference/qa-reports/ENG-LURE/stills/sheet-normal-port.jpg, sheet-normal-land.jpg, sheet-easy.jpg)
- Call, both settings, both ways: stone, patch, puff and outlined ocelot all read; Dot's "Sleepy spores puff out here." sits below
  him, clear of Pokey. ROUGH, named: the toy's stone is drawn as a grey slab that reads as a GRAVESTONE, not 3-3's chime stone
  (w3-props#stalactite, 3-3.md art); Pokey stands inside the cloud (the toy lays the stone at 0.22 inside span 0.1-0.4; 3-3 puts
  it on a shelf 120 px over). Both are the TOY's lay/art, not 3-3's: for 3-3's builder.
- Bait, both settings, both ways: ROUGH, named: Pokey on the ledge (y 43, the world's top) is under the HUD hearts in every frame
  (the camera clamps at the top bound), and Dot's 3-2 dark line covers the fall line upright. Toy lay (lureHarness baitSection's
  400 px climb), not 3-3's; but any stage whose top ground is near its top bound will do this: Suggestion 1.
- First frame (1.5 s) is the stage's title card: the harness needs a settle past the card. The action frames are OWED (step 4).
## Pushback
- None on the rulings. Shooting the ring and yawn needs the bot to drive the page (a clip), not a pinned still (D63): named as owed.
## Suggestions / Unresolved
1. Camera packet (Engine): Pokey must stay below the HUD's inset at the top bound (a gate: drawcheck/clipcheck-style, his drawn box vs
   the HUD rect, every stage's highest ground, both orientations). Evidence: bait-*-port/land stills above.
2. Commit toyshoot as tools/engine/toyshoot.mjs (any draft toy's stills/clips) with the action frames; `playRow(row, kit)` in listed.ts.
## Method update
- methods/level.md bot-toy pattern: a bot skill that waits for an animal reads its OWN sight (ahead/behind by facing, tall) from the
  def, for where he will stand AND where he stands now; a skill's goal must be reachable from the ground under it (a step up).
- Stills of a toy on a draft row: never import draft.ts in a page; ready with draftBoot.ts and plant a node-computed seed.
## Lessons applied
D57 (queue read at every step and push), D59 (the shards are named with their start and their tree), D62 (BUILT printed from the
game), D63 (action frames owed as clips, not passed on stills), D30 (stamps from date), law 3 (every miss traced from frames), law 22.
## Learned
- Hook a skill where the decision is made, found by tracing the bot's own state per frame, not by guessing the branch (one try lost).
## Turnover note: reference/handoffs/engine-core.md is rewritten at the landing box; this REPORT carries the open items.
## Gates (b03cb2c64, frozen tree)
- shard B **65/65** (2:34 PM ET). shard A: RUNNING. rolled (gates.yml:157, 39 files, started 2:34 PM ET): RUNNING. Docs: roadmap, time, known PASS.
