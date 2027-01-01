# 9-10, the Magma Drake: the gray toy (ENG-W5F, Tue 12-29)

All three rounds, and doing nothing, on the guardians' frame. Page: `python3 tools/testlink/build.py --toy w910` (Menu: Round one, two, three). Rules `src/game/drakeWall.ts` and `drakeFloor.ts`, picture `drakeWallArt.ts`, row and cast `src/game/direct/drakeHarness.ts`, tests `src/game/drakeWall.test.ts`. The coal of round one is ENG-W9FIRE's `tapCoal.ts` (6c2bd621b5) with one new field, `ends`.

## Mine, not in the design (each can go)
**Round one**
- As the wall drops he starts, hangs where he was for half a second, eyes wide, looks another way each time, and ducks. W8-PITCH-1: keep.
- One lull after the second stone: he looks whether you are still there. W8-PITCH-1: keep.
- Two stones: met within 0.46 s of its landing or out of Pokey's own jump, and no tap of his has missed since that coal set out.
- Scared off by a step he is up again about 2 s later, and throws nothing till then. A short push while they look at each other is a step, no tap that slid.
- After the lava, a thumb still held on takes him no further till it asks anew. He can tap all the while.

**The lead's rulings after SCOUT-W7's cold play (12-29, 11:09 AM), as built**
- The round ends on its own beat: he ducks and ducks behind a wall that is too low, sees that it is seen, "Oh.", stands up; Pokey: "It starts with..."; he laughs, it spills: "Sorry. I mean, roar." No card between.
- From the second stone on a coal goes to and fro once more: the first time the stone only comes loose and sticks out. Real touch, first word to fifth stone: quick 19 s, ordinary 31, child and sloppy 34.
- After "Hello?" the coal is a present: hit back, he laughs. It counts as any other.
- Ten seconds of nothing: Dot, once, "Tap it back!" (round two: "Hit it before it lands!").
- Sideways one sees a whole back and tail behind the wall.
- Still to come with the end: Pokey goes over to him before the picture stops.

**Round two**
- One push or one flick is one hop to the next stone. Nobody walks off a stone by mistake.
- Only a coal turns a stone, Pokey's own feet do not (in 9-5 they do). With both, he would stand on red every other hop.
- A coal that lands on his stone costs nothing if he hops off within the second.
- A coal beside him that he does not reach costs nothing either; he only gets no stone for it. That is what stops the blind thumb.
- Whatever his thumb does while a coal comes down on his stone is the blow. Only a push of more than 0.25 s is a hop.
- 9-5's `FlipStep` is not used: the stones here do less.

- A blow counts from 0.55 s before it lands (the first stone 0.72); each coal that lands on him makes that 0.07 s earlier, up to 0.9: a child's hand misses about once, and nobody hangs.

- The lead's rulings of 11:30: the very first coal comes down beside him, wherever he hops: red, sunk, back again, nothing lost. Hit in the last 0.25 s it takes two stones, and he holds his breath for it. A gentle coal can be hit from the moment it sets out (it rushes to the fist).
- Who hit too early and had it land gets a gentle one next; so does who only watched the first one.
- HE LEARNS TO HIT IT BACK (W8-PITCH-1's, accepted): the second coal comes back once, off his nose, to the stone beside, lit from the blow on; later two, then three at the most (Easy: the third coal, once). The stone Pokey hit it from is red from the sparks (Normal). A rally is worth what he hit in it, also when it breaks; one from close (0.2 s) ends it, and one more. The first return comes however close it was hit.
- For it the wall has 18 stones on Normal (18 px each, before 15 of 22): round two takes nine. Easy is 12, as before.
- Two beside him not reached: the next comes to him, and Dot: "Hop to the light!" Not for a push held on: that is the blind thumb.
- Red holds its second everywhere, under a returned coal too. (Tried for an hour: it cost at once. SCOUT-W7: it only hits the one who dares to go under it; of 167 hearts in 100 child plays 33 were lost that way, 89 by staying on red, 29 by hopping onto red, 16 on the sparks.) Two hearts gone in it, and he is gentler: one return at the most, no sparks, red holds 1.5 s.
- Normal: a rally's first blow does not end it, however close, till a coal has landed on Pokey. Easy: the second coal comes back once, five stones, wall of 13.
- After "Is it for me?" he keeps the coal in his mouth till Pokey has said "No."
- Sideways the view stands still in Pokey's hop.
- **Hearts by the frame's own three persons (`GUARD_HANDS`), 30 plays each, the whole fight, Normal: knows it 0.0, ordinary 0.0, child 1.4 (0 to 4), nobody out of lives. Easy 0.** My first numbers (none for a child) were made with hands of my own that never dither: too kind.

**Round three**
- Pokey hops, ducks or TAPS, he copies after 0.6 s, right. Then he shows one himself, Pokey does it after him, and he gets it wrong and is proud; the stone goes all the same. Then both hit the coal on its third hop. One stone stays.
- Help counts from the last stone, not from the last touch: any hand that does one thing only has the next stone within 15 s (test, seven hands, both settings, from each part).
- Who has seen the talk between one and two has it in 3 s, or ends it with a tap.

**The end** (`drakeEnd.ts`, W8-PITCH-1's 1 to 7, SCOUT-W7's and the lead's wishes)
- He steps over the last stone; the white coal, whose light stands in the pot for 0.6 s before it hisses; a thumb that lies still lifts the pot (a late tap too; hit, it comes again, slower; the third waits, and after 9 s Dot helps); the square ring; the spark lies down under the pot; the last hop is Pokey's (after 6 s by itself).
- He rolls the cold coal over and waits: a tap sends it back. Then his good-bye. Then Pokey's cup: "Is it for me?" A nod, no word. That picture stays.
- About 53 s, 30 of them words. No heart can go.
- Pokey's nod is two small dips, for there is none drawn; the pot on his back and the cup in his hand are drawn over him.

**Round one, later**
- The last stone's first coal bumps on his nose: "Ow.", and he laughs. The next one takes the stone.

## The paint, begun ($0)
- He is carved from his own story pictures (`src/assets/story/drake/drake-sit`, `drake-bowed`) by `tools/art/magmadrake/parts.py` into one sheet of 68 KB, `drake-parts.webp`: head, jaw, neck, body sitting, body bowed, a paw. `src/game/drakePaint.ts` hangs them on the gray sketch's poses; without the sheet the gray is drawn. His eyes are drawn by code, for they look at somebody. `paint-1.webp`, from the built page.
- His room, wall, stones, lava, coal, pot and cup: what World 9 and the story had painted, gathered by `tools/art/magmadrake/room.py` into `drake-room.webp` (57 KB); behind it `lair-drake-calm.webp`, dimmed; ground `ground/w9.webp`. `paint-2.webp`, `paint-3.webp`.
- **Lit and red are never alike** (both judges, 12-29 and 12-30): where a coal will land the stone stays black in a pool of warm light, smaller and brighter till it is there; the red one is red all over, brighter till it goes, and sags. Between the stones only lava. `paint-4.webp`.
- Sideways his hall goes on to the left (volcano, gold), three black pillars say how far Pokey can go; the floor has World 9's edge of pale ash; rock and lava are dark in their depth. The square ring is soft smoke.
- He has hurt Pokey: 1.3 s of wide eyes, nothing flies, nothing is asked. "Is it for me?" comes in every play (a test with five hands: for a while who never hopped did not hear it), and the coal he kept in his mouth goes to Pokey's own stone.
- A second mouth with its corner up for the laugh and the cup.
- Not good yet: his spikes do not hang when he is wet, Pokey has no nod, the far eye of his bowed head sits high.

## Wed 12-30: on the one base, and finished in paint
- Joined ENG-W6HERD's base 20061a4507 (the release head) and ART-W6's 796d479052: his wall is his own hoard, twelve kinds of thing, each 18 high; the lava has a crust, a line of light and two shores.
- THE SCENE BEFORE: "There is nobody here." "All right. I'll wait." He draws breath for his speech, his spikes go up, a coal slips out: 6.2 s; a tap has it sooner; who has seen it does not wait.
- NOBODY GETS PAST HIS WALL: quick blows carried Pokey over the gap and through the Drake, out of the room. Found by the one base's hands; a test with leaps and blows in every round.
- Pokey holds the kettle up with both arms, holds out the cup, and nods (his own story poses). The hit is the game's own spark. The stones lie in the lava, foot under; the gold follows their edge; red flickers just before it goes; a stone that comes back is black.
- Hearts, measured anew: the base's persons strike when they mean to (before: only on every half second of the clock, which made them clumsier). Normal, 30 plays: child 0.6 (0 to 3), ordinary 0; Easy 0. The game is the same; the 1.4 to 1.7 of 12-29 were the ruler's.
- By real touch in real time with `tools/testlink/guardplay.mjs`, not mine: child upright 186 s, sideways 209 s (two hearts), sloppy upright 185 s; Easy: ordinary sideways 147 s, child upright 164 s. (Eight at once on a full machine all looked far worse: one or two at a time.)
- `tools/testlink/tours/w910.mjs` plays the page to its card at each build. `sheet-upright.webp`, `sheet-sideways.webp`: the child's play, a picture every 6 s.
- He wears no collar in any painting we own, so none is drawn.

## Hooks in the frame
`guardian.ts`, `guardianPiece.ts`: `fists` (a cast keeps his punch), `steps` (sound and dust each step), `GuardHim.swings` and `.blow`, `brief`, `scene` (the last round's own end, the row's waits for it).

## Pictures, by real touch (`film.mjs`)
`round-one.webp` (both rounds' turn as well), `round-two.webp`, `round-two-missed.webp` (right held for ever), `round-three.webp`, `the-end.webp`.

## Not there
The scene before.

## Wed 12-30, the lead's five points after he played 5633571ec8 (this replaces what stands above about "Two hearts gone in it")
- **Round one asks something.** A coal beside him that he lets lie 1.4 s swells for 1 s, shivers, bursts, and singes who is within 96 px. The first is free, the next a heart, Easy none. As it swells it follows him no more: stepping aside is right too. Who stands still is shy with him: nothing bursts. At the first swell Dot: "Tap it back!"
- **The lava round, after the second heart:** the middle stone is cool, and one sees it: pale blue, grass on it, cold air. No coal and no sparks make it red, and who stands on it has the next coal there. Dot: "The middle one stays cool!" (MY WORDS, to be approved.) The hidden times (red held longer) are out.
- A late hand is learnt by 0.05 s a coal (was 0.07).
- **Hearts, 60 plays each, Normal, whole fight:** ordinary 0; the frame's child 0.73, 98 % at most 3; the same child 0.08 s later 1.08, 98 %; 0.18 s later 1.57, 97 %. Nobody is out of lives. Round one costs none of them a heart: they hit in time.
- **No white picture.** Painted steam (the first world's dust puff, made pale; $0) wells out of the pot over him, 1.5 s. A pale light over the whole picture once: at most 0.4, 0.28 s.
- **A tap hurries each line** in the turns after a round and in the end (frame: `GuardRound.hurries`, unset for all others). Who taps: the end in 35 s; who does not: about 51.
- "5.4 s with nothing moving": the turn after round one. He has stood up ("Oh.") and Pokey says "It starts with \"I am to burn you.\" You did that part." Nobody is asked for anything. After "Do something. I am not looking." Dot speaks at once.
- `coal-cool-steam.webp`: these moments, upright.

## Wed 12-30, afternoon: 9-10 IN THE GAME (direct/level910.ts, drakeCast.ts; LEVEL_910 in world9.ts)
- The map opens his hall. Title, card, three rounds, the end, WELCOME, the talk, the memory after it: walked in the real build, both ways up (each round given as won), no page errors. `real-upright.webp`, `real-sideways.webp` (coal, cool stone and steam from the toy page, the same drawing).
- **Mine, to be approved.** (1) NO TALK BEFORE IT, as in 7-10: his first line is "There is nobody here." All he used to say there he says in the level. (2) "Will you come back? After. Bring tea. Two cups." / "Maybe. If you tidy." / "Go. Now. Before I say something nice." have gone from the level's end into the talk after it: he has his cup, and asks for the second. The end is about 10 s shorter: 41 s for who does nothing but the hop, under 30 for who taps. (3) The map's words: "Pay the Drake a visit." (4) Journal, lore and clue stay as they were.
- The level ends by itself, with no shrine (`endsSelf`, ENG-W6HERD's way).
- One Drake everywhere: the last chapter's (drakeSmall.ts): crest, line-up, arrival's shadow, journal card, the talk after (with his cup, no dizzy stars). The old sheet and its data are under reference/art/w9-drake/src.
- Out: his old fight, lair, sprite, vector picture, tip and card line. Tests that only knew his fight went with it (four in giantBoss, one in drawCountsLair); rules of all fights ask the General now; the lists of who is fought or speaks first are without him. The croc's frame `jawbite`, which nobody ever drew, was hidden by the Drake's frame of the same name: its entry is out.
- The golden stone against yellow lava (SCOUT-W7): the lava's top is duller in round two, and it is one picture from shore to wall. Lit against dark, same patch: 1.47 times (was 1.3).
- By real touch, a child, the lava round, seven chances each way: upright 0 1 1 0 0 1 2 hearts, sideways 2 1 2 0 0 1 0. guardplay draws its chances from the screen's width, so one play each way compares luck.
- NOT CHECKED: a person, a phone, sound by ear, drawcheck, clipcheck, paintcheck, a save from an older version on a real page.
- Mugs lie in his room (lair-drake-calm); Pokey's journal for 9-9 says "not one teacup". Not solved.

## Wed 12-30, evening: the lead's 4:39 list, DIRECT-63's cold read (COLD-910), W8-PITCH-2's 8185aa6ae1, and `winds`
- Shorter: the lava round has 7 stones (his laugh shakes two off the wall), shorter waits, a shorter turn and end. By touch (guardplay): ordinary 129 / 127 s, child 175 / 145, sloppy 144 / 145. guardplay can duck now; before, it stood in round three till a stone fell by itself.
- HOT COALS, round one, Normal: from his third on they swell as they come and burst 0.48 s after they land; first free, second a heart, then none any more. That heart counts for the cool stone. 60 plays each: ordinary 0.37 hearts, child 1.43 / 1.73 / 2.18 (0, 0.08, 0.18 s later), 97 to 100 % at most 3.
- A thumb that only pushes on has no coal at all in the lava round: 0 of 40 blind thumbs are through.
- The lava crusts over (cools()); he sits up with the cup (drake-cup.webp), and Pokey's cup is cut from the same picture; the first coal he heads back reddens nothing; Dot after 4 s of "Now me."
- For every guardian (guardianPiece.ts): no card on his face (guideDangers), a word still waiting after 3 s is dropped (`says(text, who, help, waitMs)`).
- `winds` for ENG-W6HERD's guardianAll.test.ts: 9-10 passes all four; its last form (7f7d6bb72a) knows a guardian nobody can reach: `outOfReach: true` in his cast.
- The lead's one look, 6:18 PM: a board from his pile stood on end by his tail, half in the floor (27.8 px at worst). Cause: a thing's middle stopped 9 px over the floor whichever way it was turned. Now it lands on its lowest corner, tips over and lies flat (`tall()`, drakeWall.ts; its own test, red on the old code; lies-flat.webp). Picture only: no rule of the fight reads it.
- guardianAll.test.ts (7f7d6bb72a) was red on one of five for 9-10, "he was reached": the lava throws Pokey back past him, 5 steps of 2226, all in the air. The lead decided: "reached" counts only while Pokey stands. ENG-W6HERD changes the test; nothing changes here.
- DIRECT-63's must, 6:24 PM: he copied a punch with a green tube out of his forehead. `drakeArm` is gone everywhere. HIS TAP IS A BUTT WITH HIS HEAD (`butt`, drakeWallArt.ts): he draws back and out it goes; a coal high in the air he hops up to and heads; the cold coal at the end he nudges with his nose (head-butt.webp).
- With his neck stretched, the cut end of its light plate stood out at his chest. His throat is one line down to his chest now, in every pose, done once as the picture is cut out (`throat`, drakePaint.ts).
- "No. Of course not." has 1.5 s to be read before the next coal (measured 1.53 on Normal and Easy). The old test pinned the old pause, after "No."; it asks for the new one now, by the lead's word.
- RED SINCE 9-10 WENT INTO THE GAME, found 6:59 PM: handMadePace.test.ts, "9-10 ... never over 4 s with nothing to do" (Normal, Easy): no hand of its owner's was on the list, so a road bot played him and got stranded. The whole suite had not come to that file; my short lists left it out. Now `'9-10': guard(DRAKE_TOY, drakeLayout)` in wayHands.ts: one line for any guardian of the shared frame. And wayMovers.ts reads a guardian: what his cast says one does who knows the round (`knows`) is the deed; while it says nothing he watches, 4 s at the most. No limit of the test was changed.
- What it then found was true: the talk about his wrist was up to 10 s with nothing to do (the longer pause of 6:24 PM made it longer), and Dot said "Hit it before it lands!" for it. "Is it for me?" is a question now: a tap from 2.4 s on is Pokey's "No."; who does not tap says it by himself. "No. Of course not." keeps its 1.5 s. No new words.
- DIRECT-63's 11-neck-and-shoulder: his arm is round (ART-W6 e40e6eb776, their drake-parts.webp); the lines of his back, throat and chest go through (`throat`, `chest`, drakePaint.ts; one-line.webp).
- ART-W6's 167ef8d01c (the Drake in the story) is in, by the lead's word. Its cup picture is also the last scene of the fight: looked at again, both ways up. journal-cards.webp is packed again after the join (tools/art/journal/pack.py), as they ask.
- The pale strip beside his neck was the plate of his throat, paler than the chest it runs into: it lies in the chest's shade now.
- Where he sits up behind the high wall ("Oh.") his shoulder was cut off flat and his first spike cut through: ART-W6's cure b55707e592 (`shoulder`, drakePaint.ts). Looked at in the running level at play size, both ways up: high-wall.webp. The neck needs no widening there.

## Wed 12-30, 8:05 to 8:32 PM: the lead's yes on 51fadb1ae3 (real game from the map), and the small commit after it
- The guardians' frame a873cebeaa (ENG-W5H, the lead's ruling): Dot's help every 17 s as long as he gets nothing, both settings; on Easy a round is given after a minute, thumb or none; on Normal it waits. Three tests of drakeWall.test.ts say that now; they need that frame.
- So a child who only watches comes to the last picture on Easy (248 s, no heart lost). Looked at for the first time: the pile flew off as if glued together, and his neck was drawn out to a pillar. It is one tumble now, and he shows no more neck than after a double blow (given.webp).
- DIRECT-65, on Easy: 1. "Tap it back!" with nothing there. Found: a small step every 2.8 to 3.5 s scared him off each time, and no coal came for up to 50 s, on Normal too. Now she says it only while there is one to tap; by his second duck "Stand still. He is shy." (the lead's words, once a play); by the third he throws the next one all the same. Longest gap over 60 rhythms on each setting: 12 s. 2. "It glows.": the petal at Pokey's wrist glows from the question to the end of the answer, and goes out while he hops, strikes or turns.
- Three taps by touch, both ways up (three-taps.webp): the moments were called up on the page, the taps are real. A tap at "Is it for me?": "No." at 2.9 s; none: at 4.3 s; the next coal 1.5 s after "No. Of course not." both times; a punch at "Do something.": he butts.
- ENG-W5H's guardianFair.test.ts (b08a74956d) on this state: 13 of 13. It needs their guardianPlay.ts as well: with this branch's older one five of them say "lay is not a function".

## Wed 12-30, from 8:55 PM: his fist meets the coal (ENG-W5H's film), and a red in the join
- Round two: the coal burst by itself 95 to 125 px over his feet, and he struck straight out at 50. Now it shoots down before his fist as he hits and is struck there (`rush`, `fist`, drakeFloor.ts); when a blow counts has not changed. He turns to the Drake as the blow begins, not in the middle of it.
- Round three, "Both of us. Now.": the same, 100 px of air, found by looking at it too. The coal drops between them, his fist on one side, the Drake's nose on the other, in one moment (`meets`, drakeTurn.ts). fist-meets.webp: rows 1 to 4 round two, 5 to 7 early, late, and when the Drake waits.
- "Hop! He'll copy you." is said only to who has done nothing yet. In the join (Dot's words stand 1.4 s longer) it held up the Drake's own line, and "NOW ME" was red at 7.4 s: the test was right and is as it was.
- Rough, and left: at the end he strikes a hand's breadth over the cold coal that he sends back; and in the scene of the white coal his tap strikes the air before he takes the pot.
- The lead's yes to efeae74db9, 9:19 PM. AFTER THE RELEASE, not before (the lead): the blow over the cold coal at the very end, and the tap into the air in the scene of the white coal.

## Wed 12-30, 9:45 to 10:40 PM: Dot's lines on the real page (ENG-W6LIGHTS' guardreal.mjs), on the closed join ad3754b181
- "Hop to the light!" stood whole for 0.2 s, "The middle one stays cool!" for 2.0 s, played by who is lost for 30 s of each round. 1. The cast did not say what must stay free: her card went down among the stones and had to make way for the coal. It says `wants` now (drakeCast.ts). 2. The second was said while the lava had him, when her card cannot come. It waits till he stands (drakeFloor.ts).
- Seven plays in the real game after it, fresh phone, each to the goal card. On the last code three: lost sideways and upright, shortest line 2.8 and 2.9 s; a child on Easy, no line of hers needed.
- Left: sideways "Hit it before it lands!" once changed its place after 0.3 s, then stood its whole time.
- stageFiles.json, 9-10 alone recorded anew: ground/w9side.webp and props/w9-water.webp were on its list for nothing (no rock hangs there with its side seen: rockSides() is false). openRock.test.ts is green again, unchanged.

## Thu 12-31, afternoon: nothing of his is there or gone at once (ENG-W5H's guardianJumps.test.ts), for the release after 0.10.32
- Round two: his floor was all lava in one picture. Now cracks open between the three stones and at the brink, what stands between them melts, the stones go under to their rim: 0.6 s, while Pokey hops to his stone as before. Nothing can hurt him in it. Round three closes the same way back, in its 0.9 s; before, four pillars of rock stood there at once (`parts`, `shifting`, drakeWallArt.ts: one drawing for both).
- Round three's coal pops out of the last crack before the wall, 0.54 s, and lies where it lay. Round one given: the coal that is still there drops, goes out and fades before he stands up (`goesOut`, drakeWall.ts).
- No rule, heart or word moved, and no round is longer. The six lines of 9-10 are off guardianJumps.known.json. floor-opens.webp: round two and three upright, the same sideways, the coal that goes out.

## Thu 12-31, 2:56 PM on: THE TAPS AT THE WHITE COAL (the lead's word)
- The blow over the COLD coal, on my list as rough, was cured the same morning (e4c4fd355b, ENG-W5H's find). Filmed again: right.
- The first two white coals: hit, the coal leapt 80 px to where it would have met the pot and flew home from there; his fist was out below, and the pot was off his hands in one picture. Now it comes to his fist, is struck there (spark, seen here for the first time), and flies back into his mouth; the pot comes down onto his back meanwhile. About 0.1 s longer for each.
- The third is not hit any more: who tapped at it let the pot down and struck the air. THE LEAD, 3:00 PM: that tap lifts the pot, as one half a second later does already. His arms go up with the tap.
- white-coal.webp: rows 1 and 2 a hit, before and after; 3 and 4 the third, before and after; 5 and 6 the same sideways, after.
- 24 blind hands and three kinds of others through the ending, both settings: nobody loses a heart, all get there (as always: nobody can fail there); mean of the blind 44.9 s, was 44.7; ordinary 43.2, was 43.0; child 43.6, was 43.4.
- Left: a tap whose pot is still on his back shows one picture (1/30 s) of the blow beginning before the arms go up. A tap in the coal's first second is too early and strikes the air, as in round two.
- Checked: ten test files (320 green, all guardians' jump test and guardianFair among them), pace, draw check 9-10 both ways up, the clip check's four steps that open 9-10 (end card, talks, room, goal board; both ways up). By touch: ordinary 132 / 123 s, 4 hearts left; child 152 / 153 s, 4 and 3. Blind on Normal, both ways up: not past round one.
