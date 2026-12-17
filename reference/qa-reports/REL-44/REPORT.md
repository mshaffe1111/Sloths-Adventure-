# REL-44: the 0.10.14 candidate (4-3 "Not in a Hurry" + 4-4 "Both Hands", World 4's third and fourth levels)

**NEXT STEP (DRAFT, 5:40 PM ET):** ENG-MISTREST's head (the mistLook 390x844 meeting red) lands, the lead accepts it, it goes in as
M-MISTREST, then ONE freeze, its CI candidate run, and a re-run of only what moved. [AT THE FREEZE: the head, the run, the table.]

**Clock** (all from `date`): start 1:12 PM 12-17; phase 1 (the trial union) reported 1:53 PM; main's lock record 1:58-2:08; the dry
replay 2:16, the dry stageQuality 2:23; phase 2 GO 3:47 PM; the merges 3:46-3:50; the lock 3:54-4:05; What's New approved 3:58;
FREEZE 1 `c609c46d2` pushed 4:26:25 PM (run 50161519137); castBots 4:27-4:31; mist speed 4:31-4:35; drawcheck 4:36-4:53; 4-3's
final head rebuilt (M1b) 4:54; its checks 4:55-5:08; clipcheck 5:09-5:17; the mistLook red found 5:20, sent 5:24; M-R6 5:26;
the page plays 5:17 (re-run from 5:22) to [..].

## What is in it (never rebased; each level by squash; each step by hash)
main `8939dee94` (PR #90, 0.10.13) -> M1 `66a36e9c3` (4-3 `290a39468`, base `ae51d398c`, 11 conflicts) -> M2 `f10370774` (4-4
`96fdb6156`, base `2d383f4c4`, 9 conflicts) -> F1 `c0887e0dc` -> M-44E `8135ef7f6` (`e3b18d996`) -> M-R5 `5a7a7b908` (`3ed1927c2`)
-> M3 `db328e88b` (ENG-CARD `2a9832329`) -> F2 `087d4bc56` -> `402084d31` (4-2's chimes row) -> `cb888af29` (VERSION + What's New)
-> FREEZE 1 `c609c46d2` -> M1b `6ce526f55` (4-3 `26e76a9aa`, 1 conflict: storyNoTwice's panel list) -> M-R6 `995e568a5`
(`7fd5ea20a`) -> [M-MISTREST] -> [FREEZE]. Every conflict and its resolution: the trial (trial-0.10.14 REPLAY.md; the lead accepted
each 1:57 PM), the commits' own messages, and FREEZE.md.

## Owned
- In phase 1 I first cherry-picked only ENG-CARD's tip (the branch is 8 commits); undone within seconds, nothing ran on it.
- My first chime recorder hooked `fieldSfx`; the World 4 kit plays the chime through `sound.playWindChime`, so it recorded 0 rings.
  Fixed before any chime claim; the one finished play re-run.
- My first M2 block replace matched the first of two identical comment starts (the fork test's); the code in the span was identical
  and the file came out equal to `e3b18d996`'s (checked), so nothing changed beyond the intended comment.
- After my phase 1 report I started main's lock record before the lead's word; stopped on his "nothing else runs", restarted on his word.

Read: the brief briefs-1215/rel-44.txt, RULES.md, cards/release.md, methods/release.md (Before the PR 0-6b), methods/gates.md,
STAGE-RULES.md, REL-42's brief, REPORT.md and PR-BODY.md, DIRECT-43's and DIRECT-44's REPORT.md, ENG-MIST's REPORT.md (the speed method).
