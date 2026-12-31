# Turnover, the join of 0.10.32 (ENG-W6MUD, Wed 12-30)

**DRAFT: the runs are not over. The places marked @@ are filled in when they are.**

**THE CLOSED HASH: `ad3754b181ea4c7da954730bd126c7cccb21a892`** (reachable from t-eng-w6mud; take the hash, never the branch tip). All seven guardians are in. It stands on 0.10.31's candidate `f0f7c66c3f`.

**It is not ready to ship yet**: the whole test list ran on `8ea1227d21`, fourteen small commits older, and several gates have not run on either (see "Still to run").

## What is in
- Bundle 1 and bundle 2 (reported before: `b48aa25244`, `5ea09f536f`), 9-8 with its three cures (`c871d3d7cf`).
- **The seven guardians**: S-1, 9-10, 3-10, 4-10, 2-10, 1-10, 5-10, each at its builder's last commit with the lead's yes. 1-10's last is `dc15aec470`, 5-10's `61d6c9e958`, 3-10's `05873436b2`, 9-10's `efeae74db9`, 4-10's `ae728d1411`, 2-10's `f42c686425`, S-1's `f0183a9df0`.
- The duck (`5ffe30826b`): a quick pull down, any thumb, while he runs.
- Pictures: every level's whole list (`30a811268b`), World 1's sheet out of eight worlds (`f3724bc4f8`), the old kits out (`50b7e0401b`), the title card that renews itself (`0f00cfd34b`), the cover before a level's first paint (`d1dd132e8a`).
- ART-W6: the words for guardians, all ten new ending cards, the pause menu on small phones, the scenes in their own colours, the ending's row (`36eb78116f`).
- Tests that ask every guardian by himself: guardianFair, guardianAll, guardianDot, guardianKeepsSetting, guardianRoom, guardianDrawn, handMadePace.

## What the join did beside joining
1. **The guardians' shared files were laid together by hand BEFORE the guardians** (`542e154f11`, `1458129482`). Five builders had each added lines; a join that takes one side drops the other's, and no test goes red. Two would have been lost: the hearts off the end card, and the rule that a word three seconds late is dropped.
2. Two rules asked the level's own `guardian` row and passed 2-10 by, whose row stands in its ferry (first lessons, the page's own help). They ask the piece now; guardianRoom.test.ts.
3. The pace list builds a guardian's level only when it is asked for him; all of them at the import made the picture check red in every level.
4. Out with the last of their fights: bossFair, bossReach, bossBot, and what bossTells, modeKeptByRun and oldKitsGone asked the old fights only.

## What ran, on which hash
@@RAN@@

## The reds, and their first causes
@@REDS@@

## Still to run (nothing of this has run on the closed hash unless it says so above)
@@OPEN@@

## Order for the morning
00. **A MUST before any release: 4-10** (ENG-W5G, 9:51 PM). Who keeps steering back on to the eagle after a landing is thrown off every 0.35 s without end and never comes down (190 s on the real page). The cure is one commit on `ae728d1411`, own files only, @@4-10 hash@@.
0. **On top of the closed hash, in this order (the lead, 9:51 PM):** (a) W8-PITCH-2's `1a4ed7d18ccc9c796fe98a85ec7d18356c546ee1`, the lead's yes: a medal won in S-1 was missing on the sideways end card, "Secret stage" on the Game Over card, and the clip check opens S-1 and every guardian's talk. (b) the let-gos, ENG-W5D's `0068348159d8fb2c3f6eec0d1e1a3503c673b55b`, one commit on the duck, AFTER the lead's own thumb has tried them; `git cherry-pick`, then touchStrokes, climbPush, quickDuck. (c) the short lines of 4-10, 9-10 and 5-10 (ENG-W6LIGHTS found them).
1. The touched tests that did not finish tonight, on the closed hash.
2. What the lead has set for tomorrow, after those: loading, part B (ENG-STEPFOOT); a finished story lets go of its pictures (ENG-W6LEAF); What's New; REL-52's two commits (tests dealt by time, draw check in halves; one clash, reference/methods/gates.md: both paragraphs stay).
3. Record the picture lists anew: `npx tsx tools/perf/wholeLevel.ts --write` (all levels, about ten minutes), then ENG-W6LEAF's `lists.py` (2-10 keeps World 1's sheet: `--sheet-stays-in 2-1,2-4,2-8,2-9,2-10`), then `node tools/perf/filelist.mjs <RECORD build> --write` and look at what is new in it.
4. The whole test list once on the new hash (the seven shares are in join-0.10.32/walk-all-seven; new files must be dealt in), lock, then every gate. **The clip check first**, alone on a machine, 40 minutes.
5. guard-1..3.webp packed anew by ENG-W6LEAF.

## Small things seen, not cured
- 1-10 still fetches the golden snake's four pictures (enemies/goldsnake-*.webp); I believe nobody draws them there. ENG-W6LIGHTS has it. With it, stageSheets.test.ts should name the creature sheets 1-10 really holds: my line there leaves out every `foe:` sheet, so one asked for in vain is not seen (ENG-W5T's reading).
- 6-10 and 10-10, the two old fights that are left: standing against him in a wind-up costs a heart (spearThrust, clawCombo). As live today.
- tools/art/storyart/cards.py still names venom-atlas.webp, which is gone from the game; the old ending cards cannot be drawn anew with it. The new ones have their own scripts (ART-W6, a38b3ef87b).
- In World 8's scene after 8-10, upright, Flicker is hard to see beside the Monarch's wing.

## The tools of the join
join-0.10.32/tools: chain3.sh joins a guardian with every list settled; hunks.py lays one side's changes in block by block where two took out neighbouring code; norm.py writes the lists every guardian changes; listmerge.mjs and csvmerge.py join the picture lists and the catalog by row. **After any join: parse every .json, .py and .mjs that changed.** A torn line in filelist.nolevel.json stood there for half an evening, and neither the types nor a test saw it.
