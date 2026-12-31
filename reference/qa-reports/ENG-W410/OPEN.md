# 4-10, WHO'S HIGHER? (ENG-W5G; 12-30, Wed)

**It is the real 4-10 now**: `src/game/direct/level410.ts` (row, words, layout), `whosHigher.ts` (the rule, every number in SKY), `whosHigherCast.ts` (view, hands, sounds), `whosHigherHer.ts` and `whosHigherArt.ts` (the picture), `whosHigherSmall.ts` (she in the story). Tests: `whosHigher.test.ts`, `level410.test.ts`, `pieceKinds.test.ts`. The page behind it: W8-PITCH-2's `reference/design/v2/bosses-3-4.md`, idea A (after Balloon Fight, 1984).

**Look:** `twice.jpg` (round three, the egg twice; a second apart), `stands.jpg` (Easy, who only stands from round two on: she gives in, and sets the egg on his head), `low.jpg` (she comes in low), `upright.jpg`, `sideways.jpg` (before that flight): the real game, 12-30 evening. **Play it.** The toy: `python3 tools/testlink/build.py --toy eagle`, then `node tools/testlink/guardplay.mjs eagle OUT who=child ways=upright`. The real game: `BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir B`, then the same with `game=B level=4-10`: through the title, the talk, the level, the card, the talk after it. `words` prints every line of Dot's card as it stood on the glass; `idle=3` lets the hand stand still from round three on, to see what help comes (help waits while nobody touches the glass at all: that is the frame's, a telephone put down).

**How it goes.** Her first dive goes beside him and shows it. ONE: her shadow and her cry; it stops; a second later she is there (Easy 1.8). Her wind lifts the open leaf over her: down on her back, twice. TWO: she stays up, six seconds at the least before she comes down; a chime rings a second before its lane blows; three times. **After each of his first two landings of round two SHE COMES IN LOW** (`SKY.low`): down at one side of him, never more than 430 px off, a good second there with her shadow along the whole floor, and then she skims over the grass. Aside is no use: he has to be higher than she is. A hop as a flick makes it clears her 0.3 s early or late; down on her back at the right moment it counts as a landing ("Excuse me. Again."). The first one costs nothing: she stops short before him, ruffled, and Dot says "Hop over her!". The second costs a heart, and she turns at the wall and comes back once. Never while a wind blows; on Easy only the first. Then her shadow is after him, but not after whom she has just hit.
Whoever she has tipped off has to be on the ground before he can sit on her again: bouncing on her back gave the next landing for nothing.
THREE: an egg rolls out of the nest INTO a chime's wind, is carried to the middle (on Easy once more, to the side farther from him; each time the chime first), and then it comes down: he has to be under it. **Normal: twice in a row.** It sits on his head for a second, the other side's chime rings, that wind takes it off him and over there, and down it comes again. Missed there, it is back in the nest and the first one counts. She catches what he misses; each egg after that is carried once less, and after the fourth she sets it on his head herself ("Here. Like this. Carefully.").
**What rings, blows:** she waits for a wind that has been rung in, and comes after it.
Whoever sat on her has her after him: once, and on Normal once more, aimed where he is going, seen 1.2 s (the very first of them 1.4). Whom she has hit she leaves for that rush. Every wind of a kind blows the same time, always; its last second it gets thin and pale; it does not go out under who is rising in it (1.6 s more at the most).
**Who hangs on his open leaf in a wind is spared**, however low he is, till he is on the ground again. He goes round her ledge, never through it.
**Help one can see:** after two winds he did not come up on she is tired (and says she is not): a storey lower, on one spot, and both winds beside her stay open.
**Round two has an end for who only stands** (DIRECT-65's cold read: 118 s to 256 s of nothing). Every wind that blew without him counts as a miss that costs nothing (`Sky.goneBy`). Normal: tired for two winds more, then she is herself again and her shadow comes, and costs. Easy: she sinks lower with each, and at the frame's sixth miss she comes down beside him ("There. I was landing anyway."). Who only stands is through on Easy in about 59 s (round one), 39 s and 56 s; on Normal rounds one and two cost him his hearts, round three ends after 43 s. Never 20 s without her shadow, a falling egg or a word of Dot's (test WHO ONLY STANDS).
**Sideways her words stand before her beak or behind her tail**, never over her back nor over him; Dot's card is told of her back (`wants`, on the newer base).
**Not built:** a short flick in the wind that opens the leaf for a moment. The leaf opens only while the thumb is up (`glide.ts`), for every level; it would take a change in four shared files. Dot says it now: "Hold your thumb up: open your leaf!".

**What she costs** (Normal; the code's child, 60 plays): none 11, one heart 21, two 18, three 8, four 2; before the six points 13, 21, 18, 6, 2. Ordinary hands about 0.1 (24 plays), at most one. A child is home in 86 to 163 s, half of them by 117; an ordinary hand in 80 to 116. Who looks at nothing loses his hearts in round one and in round two; round three costs none; Easy none. By touch in the real game (12-30, evening): ordinary upright 87 s none lost, sideways 116 s one; child sideways 153 s one. The code's hand knows every rule from the first second; what a newcomer pays, a cold reader has to say.

**Five answers:** "Excuse me." / "Off. Off! OFF!" / "Do I look like a branch?" / "NOT the tail!" / her head goes right round, and nobody says a word. Four on Easy.

## What it taught
- A test that asks only for the end can be green for the wrong reason: the second catch counted in the moment the wind took the egg off his head, all tests green; one still a second showed it. Ask for the way as well (over there, falling, not yet counted).
- Who does nothing is a player too: play each round with a hand that only stands, on both settings, and ask for its end.
- A wind held open for who rises in it held him there for good where she hung over him; and lanes moved for a ledge moved her resting place into the winds. Both were found by a play that never ended, in a count of 24: look at the longest play, not only at the middle one.
- Two lanes joined can bring the same piece twice, and git sees nothing: a second, unseen eagle flew along. `pieceKinds.test.ts`.
- A loop that steps by a remainder can stand still for good on a rounding error (the wind's slices). The draw check found it, no play had.
- What moves him by our own hand must look at the walls itself.
- A picture cut out of a hazy one is hazy too: hold every sheet on a loud colour (ART-W6).
- Read what is said off the glass: "Excuse me." was two seconds late behind Dot's card, and Dot hovered on "Off. Off! OFF!". A log said both were fine.
- Who draws a sheet is asked of the built levels, not of the code that could: I said for a day that a dark eagle flies in 4-2, 4-5 and 4-9, and none does.
- What sits on the ground is laid on it, never cut off at it.
- A hand that knows everything dithers where she covers the lane he chose: help has to make the world stand still, not only easier.

- What a frame takes from you it may use twice: `mouth().head` places her words AND says where her face is. A box made wide for the first told Dot a face as wide as her wings.
- Play on the joined tree before you call it done: the card that stayed 14 s was in neither half alone.
- A hand that knows the rule never tries the silly thing again and again. Constant hands do (always to her, always to the wind, to and fro, leaf held): ask how long each is in the air and how long it gets nowhere. A child is one of them.

## Open
1. A hop that clears her 0.3 s early or late (the lead's rule, for a child) is one the code's ordinary hand nearly never misses: what she costs a person is to be read off persons.
2. No child has played it, and no phone has shown it. She is cut from 360 px frames: a little soft on a very sharp one.
3. The old eagle's dark sheet (`sovereign-atlas`) is drawn by no level any more: the old generator's 4-5 and 4-9 had it, and both are hand-made (built and looked at, 12-30). It ships and is never fetched; it goes with that generator (`filelist.nolevel.json`, "going").
4. Fields of the old fights nobody uses any more in bossAI.ts and engine.ts (`stompSpot`, `stunCap`, `frameAir`, `groundAt`), and her pieces on `boss-fx.webp`: to go when the last lane has taken its old fight out.
