# 8-1 "As the Light Goes": where it stands (ENG-W5T, Fri 12-25, 5:35 PM ET)

**The level:** `9f693773bee09138e011c1c4267af12c073e464c` on `t-eng-w5t`, built on ENG-W6MUD's tree 536b1ee26 (8-6, 8-7, 8-8). ENG-W6MUD has joined `4ba3352c4`; this hash is on top of it, ready for them to join.
**The page:** `4f18e0de01c5031ac10d04085fd8fa64632ff4c6`, on Matt's page since 4:09 PM (DIRECT-58's yes). What came later (flags, the star of the tied leaf, the braces, leaves on the rope) is not on it.

## Open, first things first
1. **The full checks on 9f693773b run by themselves** (my worktree `wt2`, `full.sh`). If the machine is gone tomorrow they have to be run again from the start.
2. **Hand ENG-W6MUD the one hash,** with the result.
3. **Known red on this branch, none of them 8-1's fault:**
   - `climbTime.test.ts`: "old climbs: 6", it asks for 7. It counts climbs the old builder still makes; I take it to be 8-7's, now laid by hand (not proven: I did not run it without 8-7).
   - `levels.test.ts` "every level has a flag": stops at **8-6**, "last flag too far from goal". 8-1 is past it.
   - `levels.test.ts` "seed table": no row for 8-1; `zones.test.ts` (two tests): 8-1's leaves are not in its list. ENG-W6MUD has both in their tree.
   - `tools/validate/validate.test.ts`: four rows, red on main f4ea3b3b5 too; CI does not run it.
4. Nobody has played the level with the flags, the star of the tied leaf and the two mended leaves by hand. DIRECT-58 played c815b65f4 whole (Normal upright, Easy sideways) and found nothing that stops it.

## Checked
| What | Hash | Result |
|---|---|---|
| drawcheck, all stages | 1de145c1c | PASS |
| build, chunkcheck, artcheck, knowncheck, generality | 9f693773b | PASS |
| whole test list | 1de145c1c, stopped at 292 of 1,330 | 291 green, `climbTime` red |
| clipcheck | 27b01a3a3 (before the level had its number) | PASS, 46 known |
| frames beside 4-3 (one software renderer, not a phone) | c815b65f4 | middle 0.87x upright, 0.80x sideways; slow frames 0.77x and 0.71x |
| touch program, start to end card | 9f693773b's level, upright | 2:18, 1 fall, 2 stars without the tied leaf |
| touch program, start to end card | 1de145c1c, both ways up | 3 stars with it |

## What a stranger must know
- The level is `direct/level81.ts`; its layout is `direct/sunHarness.ts` (the fork list says what each tree asks), its rule `sunLeaves.ts`, its picture and end `pieces/sunPiece.ts`.
- **The star of the end waits for the night that is drawn** (`lightBackdropNow`), not for the clock: on a slow machine the evening's rock stood behind it.
- **A bough counts as reached over its whole length** (`arrived`): 95 px about the tree were not enough, and the last light was missed.
- **Two flags.** A flag keeps what the piece holds (`forFlag`, `restored`). A put-back counts as a fall unless told otherwise (`Sun.resumes`): that moved the shadow 180 px.
- **`sunThrows`** tells the level check what only the throw off a folding leaf reaches. It may claim no more than the plays in `sunLeaves.test.ts` prove.
- **`levels.test.ts` `sunBack`** stands in for the flag rule only because a fall in 8-1 costs neither heart nor life. If that ever changes, the flags' own 2,300 px is the rule again.

## Held from before 8-1
- The sound commit `1927843810f088d1db9f8babbdfdce8bf1410fb2`.
- "A card stays where it was put until it could be read there once": `lines-stand-still/` (a cure that was tried, `tried-cure.patch`); then the line queue.

## Added at 7:15 PM, Fri 12-25

- `dotLines.test.ts` was red (ENG-W6MUD's word, from ENG-W5E's full list; red on mine too): Pokey's halfway line had no row in `dotLinesData.ts`. It has one now, word for word as the lead ruled it at 3:45 PM. Green.
- **Red, and mine:** `wayside.test.ts`, "every world has lines": it lets a line stand only on stages 2 to 9 of a world, and 8-1's stands on a first stage. The game itself bars only 1-1 (`waysideApplies`), and the line was heard in play in both shapes. The test is not touched; the lead decides.
- Red, not mine: `wayside.test.ts`, "plants and payoffs" (8-8's bow has a new home, the lead's); `climbTime.test.ts` ("old climbs: 6").
- The gates on 9f693773b all pass: build, chunkcheck, artcheck, knowncheck, generality, drawcheck, clipcheck. The whole list of test files still runs on that hash.
- Measured after the row went in: tsc clean; the 98 test files that read the line table, 1,151 of 1,153 tests pass, the two reds in `wayside.test.ts` above.

## First tomorrow (ENG-W6MUD's word, 7:24 PM, from ENG-W6LIGHTS's run of the reds on the joined tree 4eae0f652; not run or looked at by me yet)

1. `heldUp`, Normal: a climb hangs on air at 2495,5020, at 8320,4282 and at 10070,4282. Look at the three on the screen first: is it seen? Then the cure.
2. `handMadePace`, both settings: the quick bot is lifted on, nothing can be read. It wants 8-1's own hand in `tools/inspect/wayHands.ts`. `stageQuality`'s "played: NaN s" is probably the same cause.
3. `petals`, "spread out": 16,582 px without a petal, from x 300. If the level's piece holds them, `met()` in `petals.test.ts` is the place; the pattern, with a planted red, is ENG-W6LIGHTS's for 8-8, 554c8307c7e56997f2bd800935abaa04d2f9aa6d.
4. `climbTime`'s 6 is 8-7's: ENG-W6MUD compared the names on the release tree and on theirs. It waits for the lead.

## The whole list on 9f693773b, ended 9:02 PM: 1,314 of 1,330 test files green, 16 red (`w81-level/full-9f693773b.txt`)

The reds not yet on ENG-W6MUD's list were run again on the joined tree 4eae0f652.

- **8-1's, open:** `handMadePace` and `stageQuality` "played: NaN s" (its own hand), `heldUp` (three climbs), `petals` (16,582 px), `wayside` "every world has lines" (the lead's word).
- **8-1's, and new, nobody had it:** `safeStart.test.ts`: the first 1,300 px of a stage of Worlds 8 to 10 must be plain ground without a break; 8-1's ends at 495. Red on 4eae0f652 too, with 8-6 (ends at 3020) and 8-7 (at 1080). In 8-1 a fall costs neither heart nor life; the rule's reason is that a new player keeps his lives. Not touched; the lead's word.
- **8-1's, cured:** `dotLines` (2619cac49).
- **8-7's, and new:** `handMade.test.ts`: the vine at 1060 tops out in the bough 846-1080, both settings. Red on 4eae0f652 too.
- **Red here, green on 4eae0f652:** `helpVoice`, `zones`, `weatherDrift`, `gen2/worlds/w8`, and `levels.test.ts`'s "missing seed for 8-1" (ENG-W6MUD has the row).
- **Others', known:** `levels` (8-6's last flag), `wayside` "plants and payoffs" (8-5's bow), `settingDials` (ENG-W6MUD's), `climbTime`, `platformPlan`, `stageQuality` "neighbouring flowers" (three floors, the lead's word).
