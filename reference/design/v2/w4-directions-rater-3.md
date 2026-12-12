# World 4 (Mist Cascades): directions, RATER 3 (the player lens)

Round 4 start: Fri Dec 11 22:34:51 EST 2026

Design only, no game code. Base: origin/main db2b3351a. This file holds my own pitch for each winning game, alone (the lead's count,
10:34 PM). The vote stands and is not reopened here. 4-2 went to Matt as a split between Wonder Boy III and Demon's Crest. Matt chose Wonder Boy III
(the lead, 10:37 PM), and 4-2 is written last, after the other eight (the lead's instruction). Every engine file named below was opened on this base, and its header was read; a
claim about what a piece does cites that header. Sketches: reference/design/v2/w4-sketches/rater-3/, one PNG per stage, 390x844 (upright).

The lens throughout: a seven-year-old with one thumb, a grown-up who wants a real challenge, and nine stages that never feel alike. Each
stage has a one-thumb line to the exit, with the grown-up's challenge on the side routes and in the late parts. "Kid" means Easy and
"grown-up" means Normal (STAGE-RULES §0.5). Every new line for Dot or Pokey is marked "(new, needs Matt's approval)". Story lines are
quoted from STORY-REWRITE.md and are not changed.

---

## 4-1 Out of the Gorge: Ninja Gaiden (14)

**a. The one where** you climb out of the gorge with Dot hanging on to your claw, and the story happens on the ledges.

**b. The beats**
1. *Hanging.* The stage opens on the act card's last picture: Pokey on the vine over the long white nothing. Up climbs (straight up always
   climbs). Nothing can hurt. The camera shows the down, and he feels small.
2. *The first panel* (the game's best thing lands here). On the first ledge, play holds and a panel plays over the play view, word for
   word: "I'm looking down." / "Don't look at the down! Look at the up! The up is nice!" Then the climb goes on. The story is paced by
   the climb, never dumped before it.
3. *Pitch 1.* Vine to rock face: cracks to climb, ledges to rest on. It re-teaches climbing at World 4's scale.
4. *The ledge still breaks.* The cut ledge above keeps shedding: a shadow grows on the face, then a rock falls (rockfall.ts). An overhang
   stands right beside the first drop point. He tucks in, the rock passes, and he climbs on. Taught safe.
5. *The second panel.* "Dot. Let go. If I fall, I'm not taking you with me." / "Don't you dare say that. Don't you dare."
6. *Pitch 2.* Hop gaps between crack lines, with a catch ledge under each gap (w4Catch.test.ts's rule). It's the first real work, and two
   drop points now run on different rhythms.
7. *The third panel, the horn.* "That was a loud horn." / "It was a horn, Pokey. Horns have somebody on the other end. Thunder doesn't. I
   always listen for which one it is. Every time." No stage won the thunder-or-horn beat, and the act card is where the line lives, so
   it is played here.
8. *Pitch 3, the grown-up's stretch.* He creeps hand over hand under the broken lip itself (rope.ts root creep, at a rope's speed), with
   rocks falling past the lip's edge on a beat, then climbs the last face.
9. *The top.* Dot sits down hard. The last panel: "That wasn't the Prowler. That was the General. He used the Prowler like a hand." /
   "I know." The stage ends with him still holding the vine, both hands (the picture the act card ends on).
- Taken from Ninja Gaiden: short scenes BETWEEN climbing pitches, so the play carries the drama; a wall with things coming at you.
  Left out: all fighting; the birds that knock you off a wall (cruel one minute after the fall); the wall-jump (not his).

**c. Still Pokey's adventure.** Climb, hang, creep and stand still are all his own moves. The place is World 4's: the gorge wall, the spray of
a fall off to the side, the white mist below. The story beat is the act card itself, played. Dot's part: she holds his claw for the whole
stage, drawn on his paw as he climbs, and "the vine didn't notice": her weight changes nothing in play, which IS the point.

**d. How it differs.** It's the only World 4 stage told in panels between its moves. 4-5 climbs a mesh as a team, 4-8 runs floors, and 4-9
turns a spire; this is a bare, breaking rock face in daylight. Against World 3: 3-2 Glowworm Path hung under roots in the dark, and 3-8
Throw the Light climbed a shaft behind a glow-bead. Here it is open sky, and the drama is in the ledges.

**e. What it needs**
- Have: climbing vines (heroVine.ts), rockfall.ts (the shadow warning; "a drop point never lands where the stage puts an overhang"), the
  root creep (rope.ts), catch ledges (the w4Catch rule), the story scene direction (storyDirect.ts), a hand-made level in one file
  (direct/lay.ts, as level38.ts).
- New engine (one line each): ledge panels (play holds when he stands on a marked ledge, a story frame plays over the play view, no input,
  never mid-jump) S-M; Dot-on-his-claw drawn on Pokey while he climbs S.
- New art (Hugging Face): the gorge wall face with crack lines and ledges; the white-nothing mist below; Dot gripping his claw (a small
  overlay pose); four panel pictures in the story's painted style.

**f. Rules met.** 2 minutes: about six pitches of 20-25 s plus four panels; climbs count 20 s short, so the built length aims for 2:45 for a
quick player. Taught before it hurts: the first rock falls beside an overhang with the longest warning. Easy never harder: fewer drop
points, slower rhythms, wider catch ledges. Touch only: up is climb, and a panel needs no tap (a tap only hurries the text). Upright and
sideways: a tall stage suits upright; sideways, the camera leads up so a pitch and a half shows. Nothing of Ninja Gaiden's name, ninja,
art or layouts: the panels are our storybook pictures, not its cinema bars.

Sketch: w4-sketches/rater-3/4-1-panel-on-the-ledge.png

---

## 4-3 Not in a Hurry: Braid (76)

**a. The one where** the path grows if you stand still.

**b. The beats** (rooms, each a new twist on one rule; the game's best thing is "no filler room")
1. *The grove.* A shelf behind the falls, quiet after 4-2. A curled frond hangs over a gap with soft moss under it. He stands on the
   patience spot, the frond unrolls into a leafy bridge (patience.ts 'frond': "once unrolled it stays"), and he walks over. A miss costs nothing.
2. *Across the gap.* The spot that grows this frond is on the far side of a little climb: he must find where to stand, not just stand.
3. *The bud that lifts.* A closed bud on the floor: stand on it, and it opens and lifts him to a ledge. A second kind, the same rule.
4. *The mist that shows the way* (patience.ts 'mist'). Stand still and the hidden ledges show; move and the mist rises again. The way must
   be remembered. This is the first "you must stop to see" room.
5. *Meeca's note in plain sight,* tucked in a fern by the path (the stage's quiet middle and its rest). Dot reads it: "Grandma said the
   Heartbloom only opens for people who aren't in a hurry... I'm starting to think she was giving instructions."
6. *The order matters* (the grown-up's room). Two spots: standing at A first grows a frond that shades spot B, so B's bud won't open.
   Stand at B first, ride up, then come down and stand at A. Done wrong, he walks round the long way. Never stuck, never a life.
7. *Two rules pull apart* (the twist, where Braid's best thing lands hardest). The only spot for the last frond is on a crumbling ledge:
   standing still grows the bridge, but standing still also breaks the ledge. He has to find the second spot that also feeds the frond.
8. *The Heartbloom's cousin.* The exit is a great closed bud that opens only while he stands before it, the longest wait in the stage:
   about five seconds, with petals falling. Dot says nothing. The flower opens.
- Taken from Braid: one rule, learned in a room, then turned in every room after; the story tucked in plain sight. Left out: rewinding time,
  the puzzle pieces, more than one rule per world.

**c. Still Pokey's adventure.** Stillness is his signature move, and here it BUILDS: World 3 used it to hide. The place is World 4's: a fern
shelf behind the falls, with mist that settles when he is still. The beat is Meeca's note, and the stage teaches the Heartbloom's
lesson before the game ends on it. Dot reads the note and gives no answers: hints only on struggle, in steps (STAGE-RULES §1).

**d. How it differs.** It's World 4's one puzzle stage. In 4-5 stillness sends Dot; here it grows the world by itself. In 4-6 the wind lifts
him, and here a bud does, slowly. Against World 3: 3-4 The Humming Glowworms said "stand still and listen, then creep", and 3-5 Sleeping
Vines hid him in stillness. Here nothing is hunting; stillness makes things.

**e. What it needs**
- Have: patience.ts ('frond' and 'mist' spots), puzzleKit.ts / puzzleCheck.ts (rooms as data, checked), crumbling platforms, the puzzle
  camera.
- New engine: a 'bud' patience kind that lifts S; a spot that shades another (order matters) S; a puzzle check that every room's
  stillness order has a way through and no soft-lock M.
- New art: frond stages, curled to unrolled (check the frond art 4-1 already shipped; extend it); a bud, closed and opened; the great bud of
  the exit; the fern-shelf backdrop.

**f. Rules met.** 2 minutes: eight rooms of 15-25 s each. Taught first on soft moss. Easy: fewer spots per room, faster fill, and a silent
sparkle on the right spot once clearly stuck. Normal: rooms 6 and 7 are 2-3 steps. Touch only: growing is no input at all. Upright and
sideways: each room fits one screen sideways, and upright the puzzle camera pulls back to show it whole. Nothing of Braid's name, look, man
in a suit or puzzles.

Sketch: w4-sketches/rater-3/4-3-the-frond-grows.png

---

## 4-4 Both Hands: Bionic Commando (11)

**a. The one with** no ground: you cross the storm on the soldiers' ropes and never let go.

**b. The beats**
1. *The lip.* A liana over a short drop with ground under it. He swings, and one tap lets go. The swing is taught where a miss is safe.
2. *The soldiers' first line.* A rope strung post to post across the gorge. He creeps along it hand over hand (rope.ts), with lianas
   hanging from it ahead.
3. *Off the edge, no ground* (the game's best thing lands here). From here to the far cliff there is no floor, only the next hold. Every
   crossing is one swing he commits to, and the only choice is when to let go.
4. *The storm.* Bamboo chimes hang from the soldiers' posts, and they "start to swing and ring the way the next gust will blow" (w4Kit.ts).
   A let-go with the wind behind goes far; against it, short.
5. *Rest.* A soldiers' lookout platform, empty, with a flag.
6. *Develop.* Chains of three swings where the gust lengthens one release and shortens the next.
7. *The twist: the horn above.* A horn sounds high on the cliff, and seconds later a line ahead goes slack and sags. Dot: "Somebody's on the other
   end of that." (new, needs Matt's approval). He crosses before it drops, or rides it down to the lower line.
8. *The finale.* Crosswind, a slack line and a liana chain, ten seconds dense, to the far cliff. He lets go only onto solid rock, and
   holds the last liana with both hands a beat too long.
- Taken from Bionic Commando: a long stretch where swinging replaces jumping, getting across an army's works on its own lines. Left out: the
  arm, every gun, the soldiers themselves, the enemy base.

**c. Still Pokey's adventure.** Swing, let go, creep and hang are all his moves. World 4's wind decides every release, high in a storm over
the gorge. The beat is "He still had hold of the vine. Both hands": the act card's fear turned into his strength. Dot flies the gaps beside
him and lands on each chime post a beat before the gust. She points by going there, never with an arrow.

**d. How it differs.** It's World 4's only groundless stage. 4-5 climbs a net (a wall), 4-6 rises on air, 4-7 races on the ground; here he
never touches it. Against World 3: 3-2 Glowworm Path crept roots under a cave roof, slow and dark. This is lianas in the open storm, swung,
and World 1's single pendulum gaps (1-6) grown into a whole crossing.

**e. What it needs**
- Have: swinging lianas and their let-go (physics.ts self-swing; runnerLiana.ts "a liana phased to a runner's arrival"), shimmy ropes
  (rope.ts, heroRope.ts), the chimes and gusts (w4Kit.ts, zones.ts).
- New engine: a gust that adds to a swinging liana's arc S-M; a slack line that sags on a horn cue and rises again later M; the horn cue
  (sound and a far flash on the cliff) S.
- New art: the soldiers' lines with knots and posts; the storm sky over the gorge; an empty wooden lookout platform.

**f. Rules met.** 2 minutes: about 14 swings and two shimmies, plus rests. Taught: the let-go over ground; the first gust with the chimes
on a rest. Easy: tailwinds on the first chains, longer let-go windows, a catch liana under each long gap. Touch only: the catch is
automatic, and one tap lets go. Upright and sideways: sideways shows the next two holds; upright, the camera pulls back so the next hold is
always in view. Nothing of Bionic Commando's name, arm, soldiers' look or maps.

Sketch: w4-sketches/rater-3/4-4-no-ground.png

---

## 4-5 Feathers: Shadow Dancer (24)

**a. The one where** Dot unpicks the knots you can't reach, and once you go back for her.

**b. The beats**
1. *The halfway scene* plays before the stage, word for word ("Still here." / "Dot. Turn around." / "I'll cry, and I can't afford the
   water weight."). The stage opens on the soldiers' netting strung across a cascade.
2. *The mesh is a ladder.* To a sloth, netting is a wall he can climb. It's taught on a net over solid ground.
3. *The first knot* (the game's best thing lands here). A knot ties shut the way up, out of his reach. He stands still under it and Dot
   goes ("standing still under it for a moment sends" her, w4Kit.ts dot help), picks it, and the way opens. The partner does what he can't.
4. *He holds, she slips through.* He hangs in a torn gap and holds it wide (still on the hold), Dot slips through to a knot on the far side.
   Trading turns: each does what the other can't.
5. *Develop: wind on the nets.* Dot can't fly into a gust, so a send waits for the chimes to settle. The grown-up times a send while a rock
   or a gust comes round.
6. *The twist: Dot tangles.* Picking a high knot, she catches in old netting and cries out. Pokey climbs to her and frees her (stands
   still beside her for a moment). She turns her bare side away. Nothing is said. It never costs a life, and there is no timer.
7. *After.* She is slower, and it shows: longer picks, a rest between sends. The grown-up's stretch asks him to climb more on his own.
8. *The finale.* The last net over the falls, three knots in order, sends and climbs alternating, out on top.
- Taken from Shadow Dancer: a partner you send at the right moment, who opens what you can't; the bond. Left out: the dog's attacks, every
  weapon, the ninja.

**c. Still Pokey's adventure.** Climb, hang and stillness are his moves, and here stillness sends Dot. The place is World 4's: the
soldiers' nets over the cascades, wind and spray. The beat is Feathers, where Pokey sees what the notes cost her. Dot is the other half of
every crossing, and the stage turns once so he looks after her.

**d. How it differs.** It's World 4's one team stage. 4-3's stillness grows the world; here it sends a friend. 4-4's ropes are swung; these
nets are climbed. Against World 3: 3-6 Grandma's Things had Dot lead with her light; here she can't do it alone either, and once she needs him.

**e. What it needs**
- Have: Dot's knots (w4Kit.ts dot help: the stand-still send, her fly-up and pick times), stillness.ts, Dot flying to the object (dotGuide),
  chimes and gusts.
- New engine: a climbable net surface (if the engine has none, M; a mesh is a wall he climbs, with torn gaps); Dot tangled, and freed by
  his standing beside her S; a "tired" setting for her pick times after the tangle (data) S.
- New art: the soldiers' netting, whole and torn; Dot tangled; Dot with the bare patch on her tail (check what the halfway scene uses; paint
  it for play if it isn't there).

**f. Rules met.** 2 minutes: eight beats, about 2:20 quick. Taught: the first net over ground, and the first knot with nothing else
happening. Easy: Dot faster, one knot fewer per net, no send timed against a gust. Touch only: standing still is the send. Upright and
sideways: a tall net suits upright; sideways shows the knot and Pokey together. Nothing of Shadow Dancer's name, dog, ninja or levels.

Sketch: w4-sketches/rater-3/4-5-he-frees-her.png

---

## 4-6 Mid-Dive: Ori and the Blind Forest (84)

**a. The one where** the eagle dives at you, and you ride her wind up the falls.

**b. The beats**
1. *Her falls.* The Sovereign circles high over the tallest fall. Dot: "She has orders. Don't be where she's going." (new, needs Matt's approval)
2. *The tell, taught.* Her shadow grows on the cliff, and the mist parts in a straight line: that line is where she will come. He steps out
   of it onto a side ledge, and she tears down the falls past him. Only solid ground is near, and the warning is long.
3. *The wake* (the game's best thing lands here). Where she pulls up, a column of rising wind stands for a few seconds. He jumps in and
   holds, the leaf opens, and the wind that was meant to scatter him lifts him to a ledge he couldn't reach. What was sent to hit him is his way up.
4. *Rest* under an overhang, a flag.
5. *Develop.* Dive, step aside, ride the wake: three in a chain, each wake to a higher ledge.
6. *The twist: two lines.* Two dives in turn. The first wake carries him up into the second dive's line, so he lets go early (releases
   Jump) to drop out of it, then rides the second.
7. *The breather.* An underside: a stretch of creep under a rock roof while she passes overhead, still. The one quiet moment.
8. *The finale.* Her last dive comes down the full height of the falls. Its wake carries him up the whole cliff, past every ledge he
   climbed, to the top. She lands on a rock, looks at him with one gold eye, then the other, and goes. (That sets up the guardian scene.)
- Taken from Ori and the Blind Forest: using what attacks you to move; a stage that's beautiful enough to stop and look at. Left out: Bash
  as a power, combat, spirit light, the escape chases.

**c. Still Pokey's adventure.** The leaf (from 4-2), stepping aside on the ground, stillness and creep are all his. The place is World 4's
falls at their tallest, with wind and mist. The beat is "I have orders concerning whatever follows her": the Sovereign, doing her job,
and Pokey answering with patience instead of a fight. Dot says one line at the start, then sits tight in his fur.

**d. How it differs.** It's World 4's only stage where the guardian shapes the play before the fight. 4-2 glides calm; 4-7 goes down fast;
4-4 swings. Against World 3: 3-3 In Its Footsteps followed a giant at its pace, and 3-5 hid from hunters. Here, for the first time, a
hunter is USED.

**e. What it needs**
- Have: the leaf (glide.ts), a lift zone under the leaf (zones.ts ventLift, "over a vent's warm air in World 9 it lifts him"), the
  Sovereign's and the eagle's painted sprites (sovereignSprite.ts, eagleSprite.ts), stillness, flags.
- New engine: the dive piece (shadow tell, a dive line, a timed wake column that lifts like ventLift) M; leaving a lift early to drop out
  (glide release, check it already works) S.
- New art: the Sovereign in a full dive (check her atlas; paint it if missing); wake streaks in the spray (painted, not code lines); the
  tallest fall's backdrop.

**f. Rules met.** 2 minutes: about eight dives and the climb between. Taught: the first dive over safe ground with the longest tell, and the
first wake at a low ledge. Easy: a longer tell, a wider wake column, no double dive. Touch only: hold Jump to ride, release to drop. Upright
and sideways: a vertical stage suits upright; sideways, the camera pulls back on a tell so the shadow and the line show together. Nothing
of Ori's name, spirit, owl, art or levels.

Sketch: w4-sketches/rater-3/4-6-ride-her-wake.png

---

## 4-7 Not Falling: Sonic the Hedgehog (28)

**a. The one where** the slowest animal in the forest is the fastest thing on the mountain.

**b. The beats**
1. *The top of the gorge.* He looks down the way he fell in 4-1. Dot: "Same gorge. Your way this time." (new, needs Matt's approval)
2. *The first wet-moss slope* (the game's best thing lands here). Hold right and he slides, faster and faster, on a gentle slope with a
   long flat run-out: speed he didn't earn by pressing faster.
3. *The first lip.* The slope throws him off a lip, he taps, and the leaf opens over a short drop with ground under it.
4. *Rest,* a flag.
5. *Develop: high line and low line.* Slides that fork: the high line (the finds, a tap at the lip exactly right) or the low line (safe,
   longer). A late tap means the low road, never a death.
6. *The twist: the mountain lets go.* Rocks fall behind him on a slide (rockfall.ts), so stopping is the danger, and one crumbling ledge
   has to be crossed at speed.
7. *The bowl.* A mossy half-pipe throws him up, back and down again. The one moment the slope plays with him.
8. *The finale: the chosen fall.* The last lip is the gorge's edge. Rock lets go above, and he steps off on purpose into the white. The
   leaf holds, and he glides down a long way until the white clears and the river shows below. 4-1's fall, answered.
- Taken from Sonic: momentum from the ground, slopes that throw you, high and low routes. Left out: loops, the spin, rings, speed shoes.

**c. Still Pokey's adventure.** The leaf, a jump and a slide all ride on his own weight; he never runs faster. The place is World 4's gorge,
the same one he climbed in 4-1, seen going down. The beat is "I fell off the last ledge. I'd rather not do it twice": he doesn't fall, he
chooses. Dot rides on his shoulder and cheers on the slides.

**d. How it differs.** It's World 4's only fast stage, the only one going down, and the mirror of 4-1 (the same gorge). 4-6 rises on wind;
this falls on purpose. Against World 3: no World 3 level is fast. 3-3 In Its Footsteps keeps a giant's slow pace.

**e. What it needs**
- Have: the leaf and the drop only the leaf can cross (glide.ts: "from 4-7 a stage may have a drop only the leaf can cross"), rockfall.ts,
  crumbling platforms, the 1-8 keep-moving rules (chase.ts) if the rocks follow him, the older long-drop ledges (w4LongDrop.ts) for art reuse.
- New engine: a wet-moss slide surface (low friction, speed builds downhill, capped; physics) M; a launch lip S; a camera that leads ahead
  and down at speed S.
- New art: wet-moss slopes; the half-pipe bowl; the white-out over the gorge and the river below for the finale.

**f. Rules met.** 2 minutes: at speed that is a long stage (about twice 4-1's run length), set by the quick bot, not by guessing. Taught: the
first slope is gentle, with a flat run-out; the first lip has ground under it. Easy: a lower top speed, wider landings, no crumble at speed.
Touch only: hold right; one tap. Upright and sideways: sideways is natural; upright, the camera leads ahead and down. Fast scrolling must
hold the 30 fps budget (PERFORMANCE-RULES §1, drawcheck). Nothing of Sonic's name, hedgehog, rings or zones.

Sketch: w4-sketches/rater-3/4-7-the-chosen-fall.png

---

## 4-8 Her Cliff, Floor by Floor: Kung-Fu Master (4)

**a. The one where** you climb her cliff a floor at a time, and every floor has a collared monkey to get past.

**b. The beats** (five floors, each a long ledge, the direction switching each floor as Kung-Fu Master's floors do; a carved notch by
each stair shows the floor, so the kid always sees how far he has come: that is where the game's best thing lands)
1. *Floor 1, the lookout.* A capuchin lookout stares along the ledge, then looks away. He crosses while it looks away and freezes when it
   looks back (stillness). It is taught with a bush beside the first stretch. Dot: "That collar. That's his." (new, needs Matt's approval)
2. *Floor 2, the guard.* A guard paces a narrow ledge over the falls. The chimes swing, and a gust "knocks it off its feet and it tumbles out
   of the way" (capuchin.ts guard). He waits for the gust, then goes.
3. *Floor 3, the thief.* A thief grabs a petal and runs along the floor, teasing at each post. Catch up while it teases and it drops the
   petal. "A chase, never a loss" (capuchin.ts).
4. *Rest between floors 3 and 4,* a flag at the stair.
5. *Floor 4, two guards and a crumbling floor.* Gusts from both ways, and the floor breaks behind him if he stops on it.
6. *Floor 5, the horn.* The last lookout wears the General's horn on its collar. If it sees him, it blows: rocks come down from the top.
   He gets past it, gust and look-away together. At the top it fumbles the horn and the horn falls into the mist, gone. The General's
   hand off one collar.
7. *The top floor.* The spire stands across the gap, in the falls: 4-9 seen from here.
- Taken from Kung-Fu Master: a climb counted in floors, a new guard on every floor, the direction switching, the big one waiting on top. Left
  out: every punch and kick, the waves of grabbers, its rescue premise.

**c. Still Pokey's adventure.** Walk, freeze, wait for the wind, climb the stairs between floors: all his moves, never a punch. The place is
World 4's: the Sovereign's cliff, falls between the floors, gusts. The beat is "mind the next collar. The General's hand is on every one of
them, and it does not ask": the capuchins are not the enemy, their collars are. Dot names the collars, and on floor 5 watches the horn fall.

**d. How it differs.** It's World 4's only stage counted out in floors, and the only one with the General's own animals. 4-9 is one
continuous climb around; 4-1 is a story climb; 4-5 is a net climbed as a team. Against World 3: 3-5 Sleeping Vines hid from vines in the
dark. Here the watchers are monkeys in daylight, wearing someone else's collars.

**e. What it needs**
- Have: capuchin.ts (thief, lookout, guard, and the guard knocked off by a gust), the chimes and gusts (w4Kit.ts, zones.ts), stillness,
  crumbling platforms, rockfall.ts (the horn's rocks).
- New engine: the horn lookout (a lookout that, seeing him, fires a rock drop point; at the end, the horn falls) S; floor markers (carved
  notches as props, no HUD) S.
- New art: capuchins with the General's collar (check whether the cast art has collars; paint one on if not), a horn on a collar, carved
  floor notches, the cliff floors with falls between.

**f. Rules met.** 2 minutes: five floors of about 25-30 s each. Taught: each capuchin job is met alone first, on safe ground. Easy: slower
guards, longer look-aways, one guard per floor. Touch only: freeze is no input; waiting is no input. Upright and sideways: each floor fits
sideways with its stair; upright shows a floor and the stair above it. Nothing of Kung-Fu Master's name, fighters, temple or bosses.

Sketch: w4-sketches/rater-3/4-8-floor-three-of-five.png

---

## 4-9 Nothing Climbs My Cliffs: Tower Toppler (Matt's favourite)

**a. The one where** you climb round and round the eagle's spire, and it turns under you.

**b. The beats**
1. *The foot of the spire,* a tall rock needle standing in the falls. Dot: "That's hers. All of it." (new, needs Matt's approval)
2. *Ring 1: it turns* (the game's best thing lands here). When he walks, the spire turns under him and the next ledge comes round to meet
   him. The ledges spiral up gently, with a flag.
3. *The first door.* A cave mouth goes into the rock and comes out on the far face, where the light changes and the wind blows from the
   open sky. Taught with nothing else happening.
4. *Ring 2: stones round the ring.* Loose stones roll round the spiral toward him (the tower's rolling things, in our rock). He hops them
   or ducks into a door. A flag at the ring's top.
5. *Ring 3: crumbling steps and a dead-end door.* One door leads nowhere: back out and go round. The grown-up's ring.
6. *Ring 4: her shadow.* She passes overhead; he freezes in a door mouth till she's gone. World 4's patience on the last climb.
7. *Ring 5, the dense finish.* Gusts on the far face, rolling stones and crumbling steps, fifteen seconds, with a flag at the start of it
   (respawn in about 2 s, §0b.8).
8. *Her door.* The top ring opens onto her ledge. The boss scene begins: "Nothing climbs my cliffs. State your business, sloth..."
- Taken from Tower Toppler: the tower that turns as you climb it, doors through to the far side, things rolling round at you. Left out: the
  submarine bonus, any shooting, its creature, its timer.

**c. Still Pokey's adventure.** Walk, climb, jump, freeze and the leaf (a short glide down to a lower ledge on the same ring) are all his.
The place is World 4's at its highest: a spire in the falls, mist far below, wind. The beat is "Nothing climbs out of that gorge. How?"
"Slowly." This is the climb nobody makes, done at his pace. Dot rides in his fur; on ring 4 she hides with him.

**d. How it differs.** It's World 4's only climb that goes ROUND. 4-8 climbed a flat cliff in floors; 4-1 a flat face; 4-6 rode air up the
falls. Against World 3: no World 3 level turns, and none climbs this high.

**e. What it needs**
- Have: flags, crumbling platforms, rockfall.ts (stones that let go), glide.ts, stillness, the door pieces 3-7 The Hidden Door
  uses (direct/doorHarness.ts, its toy row) as a reference.
- New engine: the turning spire, L: a stage whose x wraps round a cylinder, the rock drawn as painted bands squeezed toward the edges, doors
  that cross to the far face. Its drawing must meet PERFORMANCE-RULES §1 (drawcheck) at 30 fps.
- Fallback (if the turning spire costs too much): a flat spire whose two faces join at the screen's edges, with doors crossing to the far
  face drawn darker (M), and Castlevania (7) as the fallback game: its clock-tower climb of deliberate steps and things in rhythm.
  Kung-Fu Master is 4-8's now, so it can't be the fallback.
- New art: spire rock bands (tiling, painted), door mouths, rolling stones, the view down from ring 5.

**f. Rules met.** 2 minutes: five rings of about 25-30 s. Taught: the turn first, on ring 1 with no hazard; the door with nothing else;
the stones on a ring with a door beside. Easy: fewer stones, slower, no dead-end door, a flag every ring. Touch only: left/right walks
(and turns), up climbs. Upright and sideways: a tall spire suits upright best; sideways, the camera shows a ring and a half. Nothing of
Tower Toppler's name, creature, towers' look or layouts.

Sketch: w4-sketches/rater-3/4-9-the-spire-turns.png

---

## 4-2 The Falls: Wonder Boy III: The Dragon's Trap (19) (Matt's choice, 10:37 PM)

**a. The one where** you walk past a gap you can't cross, learn the leaf from a falling feather, and come back over it.

**b. The beats**
1. *The falls.* The scene plays first, word for word: the falls "as tall as the sky", the cloudy water, the arm-long feather, "Her Majesty
   the Sky Sovereign", "I'll wait till she's done." / "She took a sandwich." Then play opens at the foot of the first fall: wide, bright and calm.
2. *The gaps he can't cross.* The path along the falls passes two wide drops. Across each is something he wants: a petal cluster on a
   ledge, and a mossy shelf with a fern. He can't reach either, and nothing hurts: a plain fence of rock keeps him from the edge. The kid
   just sees it and walks on.
3. *"Look at the up!"* Dot says it again, light now (the act card's line, turned). The Sovereign's feather drifts down past him and over a
   drop, slowly, and lands on the far side. The feather is the teacher.
4. *The leaf.* On the clearing under a great leaf-tree, a leaf the size of his body has fallen. He takes it. It's taught at a step-off over
   soft moss: hold Jump while falling, and the leaf opens and he drifts (glide.ts). Then a bigger step, then a real gap with moss under it.
5. *The first gust,* behind him. The chimes swing the way it will blow (w4Kit.ts), and he opens the leaf into it and goes far. Gentle:
   only tailwinds in this stage.
6. *The way back* (the game's best thing lands here). The path climbs and turns back left along a higher shelf, over the same two drops
   from beat 2, seen from above. Now they're doors: he glides down to the petal ledge and the fern shelf he couldn't reach. The world he
   walked through reads differently, because he moves differently.
7. *The grown-up's routes.* From the fern shelf a chain of tailwind glides runs to a high ledge with the stage's hidden find, and a second
   way out over the top of the falls. The kid's way stays below.
8. *Out over the first fall.* The exit is one long, calm glide across the face of the first fall, the longest in the stage, and onto the
   far cliff. Nothing to do but hold, and look.
- Taken from Wonder Boy III: a new way of moving that turns places you already passed into doors, so the same world is read twice. Left out:
  the curse and the forms, shops, swords and armour, the open map, any change to his jump (the leaf only slows a fall).

**c. Still Pokey's adventure.** Walk, jump and the leaf: the leaf is his own World 4 move, found, not bought. The place is World 4's first
sight of the falls, with mist, spray and the cloudy water. The beat is the day after the fall: a sloth who just fell learns to trust the
air again, taught by her feather. Dot says "Look at the up!" once, as a joke now, and flies the gaps ahead of him to show where they land.

**d. How it differs.** It's World 4's calm air stage and its only loop-back. 4-6 rides the Sovereign's dive wake, which is dangerous and
vertical; 4-7 falls fast on purpose; this glides slow and kind. Against World 3: World 3 was
under the forest in the dark; none of its levels is open sky, and none comes back over its own path.

**e. What it needs**
- Have: the leaf (glide.ts, "holding Jump opens a leaf over his head and his fall slows to a gentle drift"), the chimes and the gusts
  (w4Kit.ts, zones.ts), the skill a stage teaches (skills.ts), flags, the falls' art and water (w4FallsArt.ts, w4FallsData.ts).
- New engine: a feather that drifts on the stage's wind and lands (a prop on a path, no collision) S; a soft rock fence at a drop that
  later turns out to be the glide's launch (data) S.
- New art: the leaf-tree and the fallen leaf in the clearing; the arm-long feather (painted, large); the falls' first panorama for the
  last glide.

**f. Rules met.** 2 minutes: the walk out, the teach, and the long loop back over the same drops is about 2:20 quick. Taught before it
can hurt: the leaf on soft moss, three steps, before the first drop that matters; only tailwinds here. Easy never harder: wider landings,
and the loop-back drops land on wide shelves. Touch only: hold Jump while falling. Upright and sideways: sideways shows a whole drop and
its far side; upright, the camera pulls back over a drop so the landing shows. Nothing of Wonder Boy III's name, dragon, forms or map.

Sketch: w4-sketches/rater-3/4-2-the-way-back.png

---

## Notes for the lead

- **The world as one line-up** (the player lens): calm air with a loop-back (4-2) after the story climb (4-1); a puzzle (4-3); no ground
  (4-4); a team climb (4-5); riding the guardian's wind (4-6); fast and down (4-7); floors against an army (4-8); round the spire (4-9).
  The one-thumb line runs through every stage; the grown-up's peaks are 4-4's finale, 4-7's high lines and 4-9's ring 5.
- **Dot's horn line** (no stage won "thunder or horn"): played in 4-1's third panel, where the act card has it; echoed by the horn
  in 4-4's twist (a new line) and by the horn on 4-8's last collar.
- **New lines** marked "(new, needs Matt's approval)": 4-4, 4-6, 4-7, 4-8, 4-9 (one Dot line each). Every other word is the story's.
- **The biggest engine costs**: 4-9's turning spire (L, with a flat fallback, M); 4-7's wet-moss slide (M); 4-6's dive and wake (M);
  4-5's climbable net (M if there is none); 4-4's slack line (M); 4-3's soft-lock check (M). The rest are S on pieces we have.
- **Sketches** are rough layout pictures, not art: code shapes to show the key moment and where the thumb acts. Checked by eye at 390x844:
  titles fit, and no label covers the moment.
- **Method used:** the brief (w4-raters.txt), STAGE-RULES §0/§0b/§1/§2, each engine file's own header read before it is named.
  **Lessons applied:** check a fact in code before writing it (every "have" above cites the file's own header); times pasted from `date`;
  inspired-by research (what made the game great, what we take and leave, STAGE-RULES §0.5); every piece has a purpose where it is laid;
  the first appearance taught; Dot points by flying to the thing, never with an arrow. **Method update (proposed):** a rater's direction
  should open each engine file's header before naming it as "have". Two of my round 1 lines claimed things about World 3 that I hadn't
  checked, and I had to take them back in the same round.

Round 4 end: Fri Dec 11 22:40:58 EST 2026
