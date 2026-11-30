# TAIL-31-c: why the bots cannot play 3-1 (tracing only; no game code or data changed)

Head: b64e880403e53e113d0cccb08dd5770f9929e800 (worktree by hash). Input: TAIL-31-b's castbots-3-1-b64e88040.jsonl (200 rows, x only).
My own traced sample, with y, section and harms: trace-3-1-b64e88040-sample.jsonl (9 runs: child, middle, expert Normal, seeds 1, 21, 31),
plus child Normal seed 12 (frames-seed12-child-N-270-279.txt). The scripts here ran from `<worktree>/t31c/` (imports are `../`).
The full x40 trace with y was cut: 12 runs at once on 4 CPUs ran at about 1 run a minute, so it would not fit the box. Stopped, not finished.

## Family 1 (the top stuck reason): 'the way on is ~93-96 px down' = a wall-end turn vine he never gets within reach of

Counts (TAIL-31-b rows; a 'way on 60-125 px down' stuck, and the ones at a tower wall, x < 200 or x > 1080):

| bot setting | stuck lines | way on 60-125 down | of those at a wall |
|---|---|---|---|
| child Normal | 203 | 147 | 100 |
| child Easy | 249 | 141 | 114 |
| middle Normal | 259 | 222 | 179 |
| middle Easy | 287 | 186 | 156 |
| expert Normal | 267 | 208 | 161 |

WHERE (my sample, y and section): the storey he stands on is always a tower turn: a runout bough from the section's ledge to the wall,
a 70 px wall-band piece (x 0-70 or 1210-1280; tower.ts:41 `wall: 70`), and the turn's vine IN the wall band (x 44 or x 1236), its top at
his feet, straight down 280-350 px to the next storey. Seen at: seed 1 y 4962 (s10 w3-cap-down, vine x 1236, 4962-5272), seed 21 y 4463
(s9 w3-ledge, vine x 44, 4463-4810), seed 21 y 5029 (s10 w3-cap-steps, vine x 1236), seed 31 y 6339 (s12 w3-ledge, vine x 44), seed 12
y 6421 (s12 w3-ledge, vine x 44, 6421-6768). The 9 sample runs: 40 of their 77 stuck lines are this shape (way on 60-125 px down, x < 200 or > 1080, no dip named), in sections w3-ledge (s9, s12) and w3-cap-down / w3-cap-steps (s10, s3). It is LIT and plain floor: no drop, no thorn.

WHAT he does (seed 12, child Normal, t 270-279, frames file): he walks left on the bough, stops at x 100, and dithers x 100-166 for 9 s
to a rescue. The vine is at x 44; the engine takes a trunk from the ground only within GRAB_REACH 54 (src/game/vinePair.ts:17) and only
at its very top with down held (engine.ts:2219 downAtTop). x 100 is 56 px off: 2 px outside. The bot's way-down rule
(tools/inspect/firsttimer.ts:3170-3171: 'down' when `e.nearTreeVine` and its top is at his feet) never fires, because nearTreeVine is null
until he is within 54 px.

VERDICT: a BOT fault (a fair player walks to the wall and presses down; the vine is in plain view and straight down on a vine always
climbs). The rule at firsttimer.ts:3170 waits for the engine's reach instead of walking into it. NOT yet named: which steer line halts
him at x 100 (wall band 70 + 30); the frames show `pad {}` there, so a stop, not a turn. A second owner question for the engine: the lay
puts the down-turn vine 26 px inside the 70 px wall band (pipeline.ts:2335 tipOf), where any stop margin off the wall leaves it out of reach.

## Family 2: 'in a dip 120-420 px deep'
Counts (TAIL-31-b rows, lines naming a dip): child N 99, child E 69, middle N 92, middle E 77, expert N 102.
Sample places: s5 w3-31-thorn-gaps (seed 1 x 1096-1129 y 2602, dip 124; seed 31 x 1092-1121 y 2418, dip 146), s14/s18 w3-31-sig-pool-drop
(x 151-184 y 7075 and x 908-932 y 10182, dip 60-174), s17 w3-31-sig-root-gap (x 538-547 y 8913, dip 174), s20 w3-31-sig-thorn-drop
(x 369-391 y 11236, dip 174). Most carry the same 'way on ~90-118 px down' tail, and the thorn-gaps and pool-drop ones sit at x > 1080 or
< 200: by place they look like Family 1 again (a wall turn read from inside a hollow). NOT proven: I did not dump the pieces or frames
for a dip; that is the next trace (seed 1 x 1105 y 2602 and seed 12 x 932 y 10182 first).

## Family 3: the pit deaths (lives lost, cause 'pit')
Sample: s11 w3-31-shaft-drops (seed 31 x 441-482 y 5919: 2 lives child, 2 expert, 1 middle; seeds 1, 21 x 803-850 y 5589-5669) and s5
w3-31-thorn-gaps (seed 1 x 638-658 y 2766, 2 lives child, 2 middle). Seed 31's hollow: the gap x 411-501 at y 5757 between two
252 px moss blocks is listed in gen2.falls as kind 'soft', and its floor is a solid 90x90 moss block at y 5919 (162 px down); he loses
a life there ('set down here 8 times' at x 487 y 5927). The design says no fall loses a life (3-1.md: 'No fall loses a life, at any
height'); a 'soft' fall costing a life is a mismatch. NOT proven why the engine calls it 'pit' (no hurt flag on the block, no zone
found near it by my dump); the next step is FT_FRAMES at the life's time on seed 31 child Normal.

## Step 2 (9ba461fc5) NOT DONE
Out of the box. ENG-SLIDE's 16/40 and 9/40 are not traced here; the compare per section is still open.

## The table

| family | where | cause | owner | fix, one line |
|---|---|---|---|---|
| way on ~93-96 px down (the top reason) | tower turn storeys: w3-ledge, w3-cap-down/-steps (and likely thorn-gaps, pool-drop) | bot stops 56 px from a wall-band turn vine (GRAB_REACH 54), so firsttimer.ts:3170's down rule never fires | engine (bots); engine (lay) second | bot: on a down tower, walk to the turn vine's x before pressing down; or lay: keep the down-turn vine out of the 70 px wall band |
| in a dip 120-420 px deep | thorn-gaps, pool-drop, root-gap, thorn-drop | by place, mostly the same wall turn seen from a hollow (not proven) | engine (bots) until a dip trace says otherwise | trace seed 1 x 1105 y 2602 first |
| pit lives (Normal only) | w3-31-shaft-drops, w3-31-thorn-gaps | a hollow listed as a 'soft' fall costs a life; cause line not named | kit's 'hurt' flags or engine's soft-fall, to be named | FT_FRAMES at the life on seed 31 child Normal, then flag it a hurt bed or make it soft |

## Lessons applied
CI #93 / D153: every claim above carries its counts or its frame line; what is not proven says so. D151: no roll pinned; the places are
read by shape (a wall-band turn vine), found on 4 seeds. D137: the x40 trace was stopped at the box, not run past it.
