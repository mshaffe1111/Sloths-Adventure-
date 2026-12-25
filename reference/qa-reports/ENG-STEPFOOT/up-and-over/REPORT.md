# Up and over in one stroke (ENG-STEPFOOT, Thu 12-24)

**Joins:** `ba7b38f7f52df578a533ee403cdec70e392f3f44`, by the lead's decision of 9:21 PM, with READ-1's yes. It is a merge on World 7's `281897ead` with ENG-W6LIGHTS' `e23be3af57` inside.
**The way back, does not join:** `9730e7306103ba51146762110cc23ebd2b112ee3`, only the first cure (last section).
Dead, build on none of them: `caf71f989`, `b9fda3391`, `7bf2338bd`.

It touches `src/game/touchGestures.ts`, two test files and two tools. No level, no engine rule, no picture.

## What a player feels

| One finger | Before | Now |
|---|---|---|
| Middle or right half: flicks up and goes over sideways, held | he jumped straight up and the finger was deaf, or he ran and never jumped | he jumps and goes that way |
| A running thumb flicks, its flick bends home as it rises, and it stays down | he often stopped or turned round in the air | he mostly runs on |
| A running thumb flicks and slides home on purpose | he turned, or ran on if the slide came at once | he turns, about 0.16 s later than before |

The price is in the last row and in the first: the right half hears a push 0.17 to 0.29 s after a quick flick (the left half 0.03 to 0.09 s). Whether that is felt, only a real hand can say.

## The rules

1. A lone finger of the other half has the steering from its jump on. Which way he goes waits until it is a push and not the flick's own curl: 30 px over and still, 30 px further on, or still down 260 ms after the flick's end; never before 150 ms.
2. A lone rise three times as far up as across jumps at once. A more slanted one jumps as it ends, with its whole lean. Not with something near enough to kick: a hooked kick rises too.
3. A running thumb's bend home is part of its flick while it still rises. What follows is a slide only if it is a stroke of its own (a corner, a rest before it, or more than 105 ms level), from 20 px on, or goes 1.5 times as far as the bend and 30 px.
4. The curl of the flick that brought him to a trunk or a dug wall pushes him off neither.

## Checks on ba7b38f7f

| Check | Result |
|---|---|
| Real page, `tools/qa/upAndOver.mjs`, both ways up, both hands | 312 of 312 |
| `tools/qa/twoThumbs.mjs` | 56 of 56 |
| Control tests, World 7's wall tests among them (34 files) | 356 of 356 |
| The lock against 281897ead (`lock.txt`) | 0 of 3,264 builds moved |
| Kicks, 54,000 (`kicks.txt`); hooked, 54,000 (`kicks-hooked.txt`) | 0 lost; 2 lost |
| Jumps in 27,000 flicks that go over (`jump-kept.txt`) | old 478 lost, new 32, all with something near enough to kick |
| Bends of 20 to 80 px, no further across than up, that run on (`bend.txt`), at 8, 16, 33 ms a point | 97.4, 97.4, 95.6 in 100 (old 89.5, 90.2, 84.2) |
| Meant slides of 45 px and more, 20 ms or later after the rise (`meant-slides.txt`) | 97 to 100 in 100 heard (old 100) |
| Climbs on trees, lianas and nets he holds all along (`climbSame.ts`, 20,000) | word for word as in World 7 |
| tsc, generality check | pass |
| **The whole test set** | **NOT RUN on this hash.** It ran part of the way on caf71f989; its reds there were missing files in my checkout and climbTop.test.ts, which World 7's b15b215846 cures |

## The recorded touches (ENG-W6LIGHTS, 79,402 touches, jump help off)

| | Old | New |
|---|---|---|
| Right-half pushes that go on after a flick: heard | 37 % | 77 to 78 % (measured on the hashes before; the lone finger's rules did not change after 40c52d335) |
| Curls that steer | 5.7 % | 4.7 % (the same) |
| Slides home of 45 px or more, held, that run on | 1 of 149 | 6 of 145; by eye one of the six was meant |
| Bends home that hold nothing and stay, stopped | 8 of 10 | 3 of 9 |
| Jumps, punches, kicks, megas fewer | | 1 (45550, rightly), 1 (77105), 0, 0 |

READ-1's blind reading: 20 drawn by lot from the 58 turns that no longer come within 0.4 s of the jump (of 204). Six meant: all six still turn him, 83 to 231 ms later, middle about 160. Nine unmeant: four no longer turn him.

1,159 touches read differently; every one by number and kind, old and new, without paths or names: `recorded-touches-by-kind.txt`.

## What is still rough

- A flick of the other half that curls 10 to 55 px over and then RESTS there, held, moves him in 47 of 100 (READ-1; old 9). That is the lead's rule: over by 30 px and held is a push.
- A meant turn after a flick comes later: up to 0.23 s in the six above.
- Real thumbs that sweep 50 to 200 px home in one slow curve and then rest still turn him, only later. READ-1 names it as the next piece.
- A short slide (30 to 45 px) in the very instant after a flick that had already bent: heard in 71 to 75 of 100, live 92 to 94.
- Strokes that go further across than up are not in the 95: any shape together 88.7 to 91.5 in 100, never under the old rules.
- 77105: a tap right after the lift of a thumb that had just taken the steering counts as re-planting, not as a punch.
- 39 flicks lose their lean, 20 gain one. With something near enough to kick, 32 of about 8,000 slanted flicks lose their jump (old 145).
- While one thumb runs him, the other gets one jump per touch if it stays on the glass. Old; the lead has made it the next job.
- Kicks are not in the recordings; their proof is made strokes and the page.

## The way back: 9730e7306

Rules 1, 2 and 4 only. A steering-half finger alone, and a running thumb with a second beside it, say word for word what e23be3af57 says (`same.mts`, 40,000 of 40,000). Control tests 350 of 350, 54,000 kicks none lost. The lock moved 0 of 3,264 builds. My page check gives 288 of 312, and all 24 reds are the one stroke it leaves out on purpose ("slides back at once, and he turns", `page-way-back-*.txt`); two thumbs 56 of 56.

READ-1: yes, fit to stand ready. What it gives up, in READ-1's 4,320 made strokes "runs, flicks, comes home": he turns in 1,392 and runs on in 1,248, as live does; ba7b38f7f turns in 3,240 and runs on in 102. So "he answers late" would be traded for "sometimes he does not answer".

## Learned

- A line that always reads 100 % is a broken line. My tool counted the stop of every lifting thumb as "obeyed", and three people trusted it. Plant a fault in a measure as in a test.
- Made strokes show what I thought of. Real ones showed the lost lean, the lost second flick, the twitch, the creep and the deaf turn. Ask for the paths, and keep them out of git.
- A cure for one stroke is a fault in its neighbour until both are measured in one table (`bend.txt` beside `meant-slides.txt`).
- Do not change files under a running page check.
