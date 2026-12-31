# 4-10, WHO'S HIGHER? (ENG-W5G; 12-30, Wed)

**It is the real 4-10 now**: `src/game/direct/level410.ts` (row, words, layout), `whosHigher.ts` (the rule, every number in SKY), `whosHigherCast.ts` (view, hands, sounds), `whosHigherHer.ts` and `whosHigherArt.ts` (the picture), `whosHigherSmall.ts` (she in the story). Tests: `whosHigher.test.ts`, `level410.test.ts`, `pieceKinds.test.ts`. The page behind it: W8-PITCH-2's `reference/design/v2/bosses-3-4.md`, idea A (after Balloon Fight, 1984).

**Look:** `upright.jpg`, `sideways.jpg`: the real game, 12-30 evening. **Play it.** The toy: `python3 tools/testlink/build.py --toy eagle`, then `node tools/testlink/guardplay.mjs eagle OUT who=child ways=upright`. The real game: `BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir B`, then the same with `game=B level=4-10`: through the title, the talk, the level, the card, the talk after it. `words` prints every line of Dot's card as it stood on the glass; `idle=3` lets the hand stand still from round three on, to see what help comes (help waits while nobody touches the glass at all: that is the frame's, a telephone put down).

**How it goes.** Her first dive goes beside him and shows it. ONE: her shadow and her cry; it stops; a second later she is there (Easy 1.8). Her wind lifts the open leaf over her: down on her back, twice. TWO: she stays up, six seconds at the least before she comes down; a chime rings a second before its lane blows; three times. THREE: an egg rolls out of the nest INTO a chime's wind, is carried to the middle, and on to the side farther from him (each time the chime first), and then it comes down: he has to be under it. She catches what he misses; each egg after that is carried once less.
Whoever sat on her has her after him: once, and on Normal up to two more, each aimed where he is going, each seen a whole second (the very first of them 1.4). Whom she has hit she leaves for that rush. Every wind of a kind blows the same time, always; its last second it gets thin and pale; it does not go out under who is rising in it (1.6 s more at the most).
**Who hangs on his open leaf in a wind is spared**, however low he is, till he is on the ground again. He goes round her ledge, never through it.
**Help one can see:** after two winds he did not come up on she is tired (and says she is not): a storey lower, on one spot, and both winds beside her stay open.

**What she costs** (Normal, the code's hands, 24 to 48 plays each): ordinary 0.2 hearts, a child 1.4 to 1.6, who does not heed her shadow at least one in every play; Easy none. Played by touch in the real game an ordinary and a sloppy hand kept all five. Before 12-30's cold read the ordinary hand lost 0.6: nearly all of it was being struck on the open leaf, and that is over. **The lead wanted about one: open, point 1.** An ordinary hand is home in 78 to 122 s, a child in 82 to 152 (by touch a child once 211: it did not dare to jump).

**Five answers:** "Excuse me." / "Off. Off! OFF!" / "Do I look like a branch?" / "NOT the tail!" / her head goes right round, and nobody says a word. Four on Easy.

## What it taught
- A wind held open for who rises in it held him there for good where she hung over him; and lanes moved for a ledge moved her resting place into the winds. Both were found by a play that never ended, in a count of 24: look at the longest play, not only at the middle one.
- Two lanes joined can bring the same piece twice, and git sees nothing: a second, unseen eagle flew along. `pieceKinds.test.ts`.
- A loop that steps by a remainder can stand still for good on a rounding error (the wind's slices). The draw check found it, no play had.
- What moves him by our own hand must look at the walls itself.
- A picture cut out of a hazy one is hazy too: hold every sheet on a loud colour (ART-W6).
- Read what is said off the glass: "Excuse me." was two seconds late behind Dot's card, and Dot hovered on "Off. Off! OFF!". A log said both were fine.
- Who draws a sheet is asked of the built levels, not of the code that could: I said for a day that a dark eagle flies in 4-2, 4-5 and 4-9, and none does.
- What sits on the ground is laid on it, never cut off at it.
- A hand that knows everything dithers where she covers the lane he chose: help has to make the world stand still, not only easier.

## Open
1. She costs the code's ordinary hand too little (above). Tried and not worth it: longer rushes, a wider shadow, aiming nearer, a shorter warning: each hardly moved the ordinary hand and hit the child instead. What would: a strike that asks for something new, and that is the lead's to want. (All her words are decided by the lead and W8-PITCH-2, 12-30.)
2. No child has played it, and no phone has shown it. She is cut from 360 px frames: a little soft on a very sharp one.
3. The old eagle's dark sheet (`sovereign-atlas`) is drawn by no level any more: the old generator's 4-5 and 4-9 had it, and both are hand-made (built and looked at, 12-30). It ships and is never fetched; it goes with that generator (`filelist.nolevel.json`, "going").
4. Fields of the old fights nobody uses any more in bossAI.ts and engine.ts (`stompSpot`, `stunCap`, `frameAir`, `groundAt`), and her pieces on `boss-fx.webp`: to go when the last lane has taken its old fight out.
