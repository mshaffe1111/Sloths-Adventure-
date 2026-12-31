# ENG-W5D: turnover, Wednesday 12/30, 9:48 PM ET

Branch `t-eng-w5d`. 9-8 is finished and in 0.10.31. What is open is the quicker touch for the whole game. Take the hashes below, not the branch's tip: the tip also holds older touch work and carrier merges.

| What | Hash | State |
|---|---|---|
| The duck: a quick pull down ducks him, any thumb, also while he runs | `5ffe30826baadfbe8f0ea1504a40ee54a651305b` | two commits on f0f7c66c3f; taken by the lead for 0.10.32, in ENG-W6MUD's join |
| The let-gos: vines | `0068348159d8fb2c3f6eec0d1e1a3503c673b55b` | one commit on the duck; four checks green; NOT in tonight's join, waits for the lead's word |

## Green on both hashes, each run on that hash
- 114 touch test files, 1,464 tests, 0 fail. (`src/game/touchStrokes.test.ts` is new in the let-gos, is not among the 114, and passes by itself.)
- Lock against f0f7c66c3f: 102 of 102 stages unchanged. Generality check. Draw check: PASS, 20 minutes each.

## The duck
- Built page, 9-6, 9-8, 8-7, upright and sideways, he runs: live 0 of 36 pulls, new 36 of 36 (`fresh-pull.cjs`).
- 100 levels, about 797 places, live to new: right thumb 10 to 782, second thumb 10 to 768, running thumb 12 to 760; seven strokes that mean no duck: no more than live. 400 runs without a pull: the same to the pixel.
- "Right thumb 10" is a pull in 120 ms. At 180 to 270 ms the live game ducks a standing sloth with either thumb.
- Limit for a running thumb: 44 px at 0.17 px/ms or faster (50 px in about 0.29 s). The lead looked at it and it stays. Matt's thumb on 9-3 decides after the release.
- Two silent pulls in the lead's script on 9-6 are at x 1220, in the ocelot's scene, where the game takes no input.

## The let-gos (page on 1-4, upright and sideways alike, 12 to 18 strokes a row: `speed/vines-*.txt`)
- Calm and short push to a neighbouring vine: 0 to 12 of 12 each. No vine that way: he stays, as before.
- At a vine's foot: slow swipe 6 to 18 of 18, sloppy flick 6 to 12 of 12.
- Recorded touches, replayed on this very hash: 152 of 154 live let-gos kept, none added; the 2 missing are climbing strokes 9 and 12 degrees over, 56 and 151 px long.
- Letting go otherwise stays as live: freer rules let go 35 times more, and 21 of those players climbed on.

## Tried and out
- Keeping Chrome's first 15 px: a 60 px flick answered after 233 ms instead of 139. Closed by the lead.
- A quicker turn: saved real thumbs nothing (middle 0 ms), 7 wrong turns.

## Left to do
1. The let-gos are the first commit on the joined hash on Thursday morning, after the lead's own thumb on 1-4: then the three nearest touch files and the whole list there.
2. FIRST THING THURSDAY (the lead): on 1-4's page a quick full push at the edge, with no vine that way, leaves him on his vine (12 of 12, duck build and let-gos build alike), while the lead's rule and climbPush.test.ts say it lets go.
3. ALSO THURSDAY, the full table: 3 levels a world, both ways up. Vines on the page only on 1-4 so far. READ-2 has the hash for the AFTER half still to come.
4. The whole test list has not run on either hash. ENG-W5H's half (661 files, 0 red) was on f562f311cf, the duck's first commit.
5. After the release: 9-8 "My stair" upright (late thumb 52 s, slow hand 99 s, 6 catches), child 5 upright 9 catches.

## The recorded touches
Replayed for the last time tonight; my decoded copy and everything made from it is deleted. Whoever needs them again reads the sheet anew, under the lead's rule.
