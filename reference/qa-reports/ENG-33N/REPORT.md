# ENG-33N: a stage's last story line is never lost at the exit

Engine builder: ENG-33K's session. Brief: `reference/handoffs/briefs-1207/eng-33n.txt` (lead's branch, 0bbadcc38), with the lead's
two messages of the same morning: build on `t-eng-33k` (the freeze lifted: 3-3's release merges the level branch by hash), and add
THE REACH to the bar. Every line is CHECKED by me unless it says REPORTED.

## ADDENDUM 2, 10:11 AM ET: ENG-33P, the two rulings (code 7b9166b7e)
Brief `reference/handoffs/briefs-1207/eng-33p.txt` (lead's branch, d507252fa). ENG-33N's wait does not join 0.10.7; these two
rulings go with it into the next release. Everything CHECKED by me in clean worktrees of 7b9166b7e.

**(a) A REPLAY DOES NOT WAIT.** On a stage already cleared on this save, a laid story line is said as ever and is not owed: the door
waits for nothing. `engine.ts` 10058 (`replayRun`, read once a run at its first laid line; the save is written only as the stage
is won), `stageBest.ts` `stageClearedOnSave` (67). Whether story lines repeat on replays is NOT changed.
**(b) AT THE OPEN DOOR HER OWN CARDS GIVE WAY.** While the door waits, every line of hers that is not a laid story line (a lesson, a
tip, an aside), up or waiting, is taken down at once and none is said; the owed line comes up after her queue's own breath
between two cards (0.6 s), and the door waits only for the laid lines. `dotSay.ts` `giveWay` (43) and 87; the engine tells her
guide through `GuideView.door` (`engine.ts` 7401, `dotGuideView.ts`); `DotGuide.tsx` 982. A card cut there under her 1.5 s minimum
was never marked heard (today's rule for any cut card: nothing new), so it is taught another time; one that had been up longer
was already heard, as today.
**(c) The 20 s cap stays.** No run came near it.

| Item | Result | Log (`logs/33p/`) |
|---|---|---|
| storyDoor.test.ts on the fix (it grew by two tests) | tests 4, pass 4, fail 0 (inside the 376 below) | story-tip-exit-tests.txt |
| Plant (a): the replay rule taken out of engine.ts | RED, its own test only: tests 4, pass 3, fail 1: "normal, Tips, a replay: the door at 3.10 s, the clear at 18.63 s" | plant-a-replay.txt |
| Plant (b): the give-way taken out of dotSay.ts | RED, its own test only: tests 4, pass 3, fail 1: "a lesson up in front: it was taken down as the door began to wait (on the card 7.90 s after)" | plant-b-giveway.txt |
| The story, tip, guide and exit/clear test files whole (the same list as before) | tests 376, pass 376, fail 0 | story-tip-exit-tests.txt |
| gaitBots.test.ts whole; tsc; generalitycheck | 11/11; EXIT 0; PASS | gaitBots.txt, tsc.txt, generality.txt |
| The lock (16 layouts x both settings) against 34c13cfa0's run | base 3264 builds, head 3264 builds; 3264 the same; stages moved: 0 | lock-head.txt, lock-compare.txt |
| sayspage 3-3 (level 289a5417c merged, not pushed), Normal and Easy, default and Skip tips | PASS, 4 of 4: every story line the stage lays came up on the card | sayspage-3-3.txt |
| doorpage, the seven reach stages + 3-2, both settings, default and Skip tips | 32 of 32 PASS: the last line on the card its reading time before the clear; no cap. The longest wait a stage: 1-7 8.7 s, 1-8 6.3 s, 1-9 7.2 s, 2-1 9.0 s, 2-2 7.2 s, 2-4 6.1 s, 3-3 12.3 s, 3-2 1.9 s | the table below |
| doorpage, 2-1 REPLAY (cleared once on the same phone, played again) | 4 of 4: at the door 1.9 s (his cheer, as today): NO WAIT | doorpage-2-1-replay*.txt |

| Stage | Setting | Help | At the door | The last line | Log |
|---|---|---|---|---|---|
| 1-7 | normal | Tips (default) | 8.7 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | normal | Skip tips | 8.7 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | easy | Help (default) | 8.6 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | easy | Skip tips | 8.5 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-8 | normal | Tips (default) | 6.3 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-8 | normal | Skip tips | 6.3 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-8 | easy | Help (default) | 5.4 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-8 | easy | Skip tips | 6.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-9 | normal | Tips (default) | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | normal | Skip tips | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | easy | Help (default) | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | easy | Skip tips | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 2-1 | normal | Tips (default) | 9 s | on the card 5.7 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | normal | Skip tips | 9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | easy | Help (default) | 8.9 s | on the card 5.7 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | easy | Skip tips | 8.9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-2 | normal | Tips (default) | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | normal | Skip tips | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | easy | Help (default) | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | easy | Skip tips | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-4 | normal | Tips (default) | 6.1 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 2-4 | normal | Skip tips | 5.7 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 2-4 | easy | Help (default) | 6.1 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 2-4 | easy | Skip tips | 6.1 s | on the card 5.6 s (reads in 5.5 s) | doorpage-2-4.txt |
| 3-3 | normal | Tips (default) | 11.3 s | on the card 4.5 s (reads in 4.5 s) | doorpage-3-3.txt |
| 3-3 | normal | Skip tips | 12.3 s | on the card 4.5 s (reads in 4.5 s) | doorpage-3-3.txt |
| 3-3 | easy | Help (default) | 11 s | on the card 4.5 s (reads in 4.5 s) | doorpage-3-3.txt |
| 3-3 | easy | Skip tips | 12.3 s | on the card 4.5 s (reads in 4.5 s) | doorpage-3-3.txt |
| 3-2 | normal | Tips (default) | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2.txt |
| 3-2 | normal | Skip tips | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2.txt |
| 3-2 | easy | Help (default) | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2.txt |
| 3-2 | easy | Skip tips | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2.txt |
| 2-1 REPLAY | normal | Tips (default) | 1.9 s | not on the card before the clear (a replay: allowed) | doorpage-2-1-replay-normal-default-rerun.txt |
| 2-1 REPLAY | normal | Skip tips | 1.9 s | not on the card before the clear (a replay: allowed) | doorpage-2-1-replay.txt |
| 2-1 REPLAY | easy | Help (default) | 1.9 s | not on the card before the clear (a replay: allowed) | doorpage-2-1-replay.txt |
| 2-1 REPLAY | easy | Skip tips | 1.9 s | not on the card before the clear (a replay: allowed) | doorpage-2-1-replay.txt |

Against the first page table (the ADDENDUM below): 2-4 fell from 13.6 / 12.8 s to 6.1 s (the lesson in front now gives way), 2-2
from 10.5 to 7.2 s, 1-8 from 8.7 to 6.3 s, 1-7 from 9.7 to 8.7 s; 2-1 (9.0 s, as before) and 3-3 (12.3 s; 12.0 before) are two laid lines read one
after the other, which no card of hers was holding, so they did not come down. What is left at each door is the laid lines' own reading time.
Said plainly:
- On a REPLAY the fast player loses the line again, as before ENG-33N: on 2-1's replay "Her mark, right on the village gate!" was
  not on the card before the clear in 4 of 4 runs. That is what ruling (a) asks for.
- Two runs did not boot the page ("no engine": the tool's own start-up under load): none in the 32; the 2-1 replay on Normal
  default did, and was run again alone (`doorpage-2-1-replay-normal-default-rerun.txt`).
- The page tool changed again (tools only): on a replay it now fails a run whose door waits, and no longer counts a line the
  clear came over there.
NOT RUN for ENG-33P: castBots and directLevel33 (headless runs never wait and nothing they read changed), the draw check,
clipcheck, tierBots, the full set. CI is skipped on this push at the lead's word (the release run has the runners); it is owed.

## ADDENDUM, 9:44 AM ET: THE PAGE BEYOND 3-3 (the lead's one more step; no change to the fix)
`node tools/engine/doorpage.mjs` on the pushed code b1d4f26e8 (three clean worktrees), each stage on Normal and Easy, on its default
help and on Skip tips: 32 runs. The fastest possible player: 150 px short of the line, then 285 px/s straight to the door,
on a phone with nothing heard before.
**The bar: MET.** No run reached the cap (the longest wait at a door: 13.6 s; the cap is 20 s). On every run the stage's
last story line was on the card for its reading time before the Stage Cleared card. On 3-2 the door does not wait at all (1.9 s:
his cheer, as today).

| Stage | Setting | Help | At the door | The last line | Log |
|---|---|---|---|---|---|
| 1-7 | normal | Tips (default) | 9.7 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | normal | Skip tips | 8.8 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | easy | Help (default) | 8.6 s | on the card 8.2 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-7 | easy | Skip tips | 8.5 s | on the card 8.1 s (reads in 7.5 s) | doorpage-1-7.txt |
| 1-8 | normal | Tips (default) | 7.7 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8-normal-default-rerun.txt |
| 1-8 | normal | Skip tips | 8.7 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-8 | easy | Help (default) | 5.5 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-8 | easy | Skip tips | 7.7 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-8.txt |
| 1-9 | normal | Tips (default) | 7.4 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | normal | Skip tips | 7.6 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | easy | Help (default) | 7.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 1-9 | easy | Skip tips | 7.4 s | on the card 6.6 s (reads in 6.0 s) | doorpage-1-9.txt |
| 2-1 | normal | Tips (default) | 9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | normal | Skip tips | 9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | easy | Help (default) | 8.9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-1 | easy | Skip tips | 8.8 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1.txt |
| 2-2 | normal | Tips (default) | 10.2 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | normal | Skip tips | 10.1 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | easy | Help (default) | 10.5 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-2 | easy | Skip tips | 10.1 s | on the card 6.6 s (reads in 6.0 s) | doorpage-2-2.txt |
| 2-4 | normal | Tips (default) | 13.6 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4-normal-default-rerun.txt |
| 2-4 | normal | Skip tips | 6.1 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 2-4 | easy | Help (default) | 12.8 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 2-4 | easy | Skip tips | 5.4 s | on the card 5.5 s (reads in 5.5 s) | doorpage-2-4.txt |
| 3-2 | normal | Tips (default) | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2-normal.txt |
| 3-2 | normal | Skip tips | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2-normal.txt |
| 3-2 | easy | Help (default) | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2-easy.txt |
| 3-2 | easy | Skip tips | 1.9 s | on the card 18.9 s (reads in 6.0 s) | doorpage-3-2-easy.txt |
| 2-1 REPLAY | normal | Tips (default) | 9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1-replay.txt |
| 2-1 REPLAY | normal | Skip tips | 9 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1-replay.txt |
| 2-1 REPLAY | easy | Help (default) | 8.8 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1-replay.txt |
| 2-1 REPLAY | easy | Skip tips | 8.8 s | on the card 5.6 s (reads in 5.0 s) | doorpage-2-1-replay.txt |

What the runs say beyond the bar:
- **(a) THE REPLAY, 2-1 cleared once on the same phone and played again: the story lines ARE SAID AGAIN, and the door waits again**
  (9.0 s Normal, 8.8 s Easy, the same as the first run; 4 of 4). No 20 s hold. Why they repeat (read in the code, tipMemory.ts and
  dotSay.ts keep): a line is written down as heard only when her guide confirms it by its `said` words, and a laid story line
  carries none, so it is never written down. That is how it was before this job; it now means a fast player waits at 2-1's door
  on every replay, not only the first time. A tap ends it. Whether a story line should repeat on replays is a ruling, not a fix
  for me to make alone.
- **(b) 3-2, the NEVER stage: no wait**, 4 of 4, with him at the door no sooner than a run at 285 px/s could bring him (48 s after
  the note line). An earlier try of mine put him at the door 16 s after the line, sooner than any player can be: on Tips and Help
  the door then waited 15.4 s, because the note line was still waiting behind three cards of hers. Kept as
  `doorpage-3-2-second-try-at-the-door-in-16s.txt` because of what it shows (next point); the first try of all stopped at the
  note's own reader, which holds the game (`doorpage-3-2-first-try-note-reader.txt`).
- **Her own cards come first, and the door waits for them too.** A laid story line ranks under her lessons and a stage's teach
  line, and a move lesson stays up to three times its reading time. On a new phone put down near a stage's end, those cards are
  still up: 2-4 waited 13.6 s (Normal Tips) and 12.8 s (Easy Help) behind "Flick up when a log drifts close." (up 12.9 s). A
  player who walked the stage has had those lessons long before its door, so these are the worst a new phone can show, not the
  usual. But it is the one way I can see to the cap: a long card of hers up in front of the line at the door. At the cap the
  stage clears and the line is lost, as it is today; nothing hangs.
- **(c) A laid line said while Dot is away: the data has none.** She is away in World 6 from 6-6, World 7, and 10-1 to 10-5 and
  10-10 (wayside.ts dotPresent); the twelve stages that lay a story line are in Worlds 1 to 3. So the path "her line with her
  away is reported done at once" (DotGuide.tsx 333) is run by no stage today; its sibling, a line her setting drops, is in the
  headless test.
- Two runs did not boot the page the first time (1-8 and 2-4, Normal default: "no engine", the tool's own start-up, not the
  game) and were run again alone; both rows are in the table from the rerun.
The tool changed for these runs (tools only): he keeps to the ground under him, a far line's run arrives when a fast player
could, a `replay` pass, a check for the cap, and one ROW line a run.

## FOR THE LEAD FIRST: THE REACH (it is wider than 3-3)
Twelve stages lay a story line, not two: 1-2, 1-7, 1-8, 1-9, 2-1, 2-2, 2-4, 2-5, 2-6, 2-7, 3-2, 3-3. On six of them besides 3-3 a
fast player reaches the door while a line is still under its reading time, so **the door will now wait on shipped World 1 and 2
stages too.** Headless scan (`tools/engine/doorreach.ts`, the fastest bots of each setting, seeds 1-10, her real queue beside the
engine; a FLOOR: her own asides and lessons are not in that queue, and on the page a card of hers that is up first makes it longer):

| Stage | Normal (EXPERT / ADULT): runs the door waits on, longest | Easy (MIDDLE / KID) | The line(s) owed at the door |
|---|---|---|---|
| 2-1 | 10/10, 7.3 s / 10/10, 7.7 s | 10/10, 6.7 s / 10/10, 7.5 s | "A whole village of sloths! ..." and "Her mark, right on the village gate!" (540 px short of the door) |
| 2-2 | 10/10, 4.2 s / 10/10, 4.2 s | 10/10, 4.0 s / 10/10, 4.2 s | "Enough for a crown! The king will be ..." |
| 1-7 | 10/10, 4.0 s / 10/10, 4.0 s | 10/10, 3.7 s / 10/10, 3.8 s | "Her mark! She walked right past my bush ..." (1,021 px short, reads in 7.5 s) |
| 1-8 | 9/10, 2.4 s / 10/10, 2.5 s | 8/10, 1.9 s / 10/10, 2.3 s | "Her mark! And those coils ahead ..." |
| 1-9 | 4/10, 1.0 s / 10/10, 1.2 s | 3/10, 0.1 s / 9/10, 0.9 s | "Her mark! Her trail runs down to that ..." |
| 3-3 | 5/10, 0.8 s / 10/10, 0.4 s | 2/10, 1.3 s / 9/10, 0.4 s | "Standing still runs in the family." |
| 2-4 | 1/10, 0.2 s / 10/10, 0.3 s | 0/10 / 0/10 | "So this is what Dot sees all day." |
| 1-2, 2-5, 2-6, 2-7, 3-2 | never (0/10 on all four bots) | never | 3-2's note line is 13,210 px short of its door: no wait |

Read it with this: **today the door already holds 1.9 s** (his cheer, on by default), and the story wait runs over that same time,
so what a player gains in standing is the wait less 1.9 s: about 2 s on 1-7 and 2-2, under 1 s on 1-8, nothing on 1-9, 3-3's floor
and 2-4, and about 5.5 s on 2-1. On those stages today the Stage Cleared card CUTS that line for the same fast player (worked out
from the scan, not played on the page: on 1-7 the card would come about 5.5 s into a 7.5 s line). The fix gives the line its time; a tap on the card ends the wait at once. Whether 2-1's
7.7 s is right for a World 2 door is the lead's and Matt's call (its two lines sit 540 and 1,137 px from the door: a level lever
exists there, for a later job). Log: `logs/doorreach.txt`.

## What happens NOW at the door (the brief's first question), on the real page
`tools/engine/doorpage.mjs` (new): the dev server at phone size, the real DotGuide, the words read off the bubble, the Stage
Cleared card as the page shows it. A fast player: stood 150 px short of the stage's last-but-one story line for 2 s, then 285 px/s
straight to the open door. Scratch worktree = 89f81a1e3 + origin/t-direct-33s 289a5417c, never pushed. `logs/doorpage-BEFORE.txt`.
- **A story line still waiting in her queue is DROPPED.** Never on the card, not on the clear screen, not half-shown. Pokey's
  "Standing still runs in the family." was never on the card in 4 of 4 runs (Normal Tips, Normal Skip tips, Easy Help, Easy Skip
  tips).
- **A story line that is up is CUT by the Stage Cleared card.** Dot's reveal line (reads in 6.0 s) was up 2.3 s on Normal Tips,
  0.3 s on Normal Skip tips, 2.8 s on Easy Help.
- The stage clears 1.9 s after he touches the door (the cheer), whatever is owed.

## The cure, and why this one
**At the open door, the stage won, the clear waits while a story line the stage's data laid is still owed.** He stands at the door,
nothing hurts him, the stage plays on round him, and the Stage Cleared card comes when her guide reports the line done.
- Why wait, and not "show the last line at once at the door": shown at once it still needs its reading time before the clear, so
  the door waits either way; and jumping the queue would cut the card that is up, which is the same loss one line earlier.
- "Done" is her guide's report, in the engine's own words: on the card for its reading time, OR never to be shown (her setting
  dropped it, its speaker is away), OR gone from her queue (tapped away, taken down). So a tap ends the wait, and a dropped line
  holds nothing.
- A 20 s cap is the fail-safe (a report that never comes cannot hold the door). No run above reached it.
- The run's time and stars are taken at the door: the wait is not the player's.
- With no card at all (RealPlay: the bots, the tools, the tests) every line is done at once: **headless runs never wait**, so no
  bot timing, calibration or roll moved.

## What changed
- `src/game/engine.ts`: `laidOwed` and `storyAtDoor` (10060-10071), set in `guide` (10054), cleared by her report in `takeShown`
  (5529); the door's wait beside the cheer hold (3791-3802); `damagePlayer` does nothing while the door waits (5898);
  `STORY_DOOR_MAX_S = 20` (496); the run's time from `doorAt`.
- `src/game/guideShown.ts`: `guideDone` / `takeGuideDone` (36).
- `src/game/dotSay.ts`: reports a laid line done (74, 85-92).
- `src/components/dot/DotGuide.tsx` (333) and `src/game/realPlay.ts` (178): one line each.
- `src/game/storyDoor.test.ts` (new), `tools/engine/doorpage.mjs` (new), `tools/engine/doorreach.ts` (new).
No line's words, no timing of any line before the door, no level data and no test's bar was touched.

**The page caught my first try.** I kept him safe at the door with his hurt blink. Her guide's clock stands still while he blinks,
so no line ever came up and the door waited out its whole 20 s cap (`logs/doorpage-AFTER-first-try-hurt-blink.txt`). It is now a
plain flag the damage routine reads, and the headless test's guide holds its clock while he blinks, as the real one does, so that
mistake is red there too.

## The proof (clean worktrees of the head's code, 3f2b8868; logs in `logs/`)
| Item | Result | Log |
|---|---|---|
| The page, BEFORE (base + 3-3) | 4 of 4 runs: the last line NEVER ON THE CARD; FAIL: 4 faults | doorpage-BEFORE.txt |
| The page, AFTER (the fix + 3-3): Normal Tips, Normal Skip tips, Easy Help, Easy Skip tips | 4 of 4: Dot's line up 6.9 s, then Pokey's line up 4.5 s (its reading time), then the Stage Cleared card; at the door 11.0, 12.0, 10.8, 12.0 s; PASS | doorpage-AFTER.txt |
| The test, on the fix: storyDoor.test.ts (a line triggered 1 s before the door, queued behind another; Normal and Easy, Tips and Skip tips; and the three cases where the door must not wait) | tests 2, pass 2, fail 0 (inside the 374 below) | story-tip-exit-tests.txt |
| The test, with the plant (the door's wait taken out of engine.ts) | RED: tests 2, pass 1, fail 1: "normal, Tips: the last line was on the card 0.00 s before the clear; it reads in 8.0 s" | plant-storyDoor.txt |
| The story, tip, guide and exit/clear test files whole (storyDoor, dot*, story*, *Tip*, helpLadderGuide, guideInsets, respawnClears, victoryScenes, findHints, stuckHelper, recorderMoments, rules, heroClipsCut, and the eleven others that touch the clear or the shown reports) | tests 374, pass 374, fail 0 | story-tip-exit-tests.txt (cut to its ok lines and counts) |
| gaitBots.test.ts whole | tests 11, pass 11, fail 0 | gaitBots.txt |
| tsc; generalitycheck | EXIT 0; PASS (26 literals, 26 known) | tsc.txt, generality.txt |
| 3-3 merged: castBots, seeds 1-40, both settings | 9 rows, each PASS 40/40: 360/360; hits 0, lives 0, under the floor 0 | castBots-3-3.txt |
| 3-3 merged: directLevel33.test.ts whole | tests 16, pass 16, fail 0 | directLevel33.txt |
| 3-3 merged: sayspage, Normal and Easy, default and Skip tips | PASS, 4 of 4 runs: he walked to the end, misses 0, feet on him 0, and every story line the stage lays came up on the card (Pokey's 7.5, 10.8, 8.7 and 10.8 s after it was said) | sayspage-3-3.txt |
| The lock (16 layouts x both settings), head against 34c13cfa0's run | base 3264 builds, head 3264 builds of 102 stages; 3264 the same; stages moved: 0 | lock-head.txt, lock-compare.txt |
| THE REACH | the table at the top | doorreach.txt |

The page's 11-12 s at 3-3's door is the harshest case (he out-runs both cards, and a card of hers was up first); the lead ruled it
acceptable (9:08 AM message: the card is up, a tap ends it). The reach scan's 3-3 floor is 0.4-1.3 s for bots that follow the giant
out at its own pace.

NOT RUN: the draw check and clipcheck (nothing new is drawn; no screen changed); tierBots (headless runs never wait; 1-1 lays no
story line); the full test set.

## Found, not mine
- **The reach itself**: on 1-7, 1-8, 2-1 and 2-2 the Stage Cleared card has been cutting a story line for fast players since those
  stages shipped. Not a fault of this job; this job is what stops it.
- `doorreach.ts` is a floor. For a stage the lead cares about, `node tools/engine/doorpage.mjs <stage>` gives the page's own
  number in about 2 minutes.

## Learned
- A cure that waits on her guide must be proven on the page: three of her rules (her clock holds while he blinks hurt; a card
  waits for a tap on a new phone; her own asides share the queue) are not in any headless model until someone puts them there.
- Ask "where else does this data exist" before believing a fix is for one level: `story` lines were on twelve stages, not two.

## Hours and cost
Start 8:54 AM ET Mon 12-07 (TZ date); the report written 9:21 AM ET. One session, no helpers.
