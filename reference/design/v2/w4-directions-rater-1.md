# World 4 directions: Rater 1 (the game lens)

Round 4 start: Fri Dec 11 22:34:54 EST 2026
Base: origin/main db2b3351a. The vote (the lead's count, 10:34 PM ET) stands; these are my own pitches for each winning game.

How to read each pitch: (a) the line a player says; (b) the beats in order, what Pokey does and feels, and where the game's best thing
lands, then what we took, what we left out and why; (c) why it's still Pokey's adventure; (d) how it differs, by name; (e) what it needs;
(f) the rules it meets. Engine files named in (e) were checked on the base (heads read); "new" pieces are built once, for every stage.
The sketch for each stage is reference/design/v2/w4-sketches/rater-1/<stage>.png (390x844, upright).
Rules every pitch meets, said once: touch only, upright and sideways (every beat reads in a phone-wide view; no beat needs the far side
of the screen); anything new is taught over a soft landing before it can hurt; Easy is never harder (wider margins, slower rhythms, more
flags); at least 2 minutes for a quick player (climbs counted 20 s short); nothing taken from any game's name, characters, art or layouts.
Our own rainforest version each time, and only the principle borrowed.

---

## 4-1 Out of the Gorge: Ninja Gaiden (14)

**a.** "The one where you climb out of the gorge and the story plays on the ledges between climbs."

**b. Beats** (the act card, played; Normal target about 40 on the meter, a 4 for World 4):
1. *Cut-in, then hanging.* Three painted panels: the vine over the long white nothing, Dot pulling at his claw, "I'm looking down." /
   "Don't look at the down! Look at the up!" Play starts with Pokey hanging from the vine's end. Up climbs. Fear, then the first pull.
2. *The first pitch.* A rock face with root cracks and old vine strips (straight up always climbs). Short side steps between cracks,
   resting ledges. He's slow and sure; the camera keeps the drop in view below.
3. *Cut-in on the first big ledge.* "Dot. Let go. If I fall, I'm not taking you with me." / "Don't you dare say that." Dot stays on
   his claw for the rest of the stage, drawn holding on (a small tug in his climb pose). The game's best thing lands here: the story
   arrives as a reward for a pitch climbed, and you climb the next pitch carrying it.
4. *Loose rock.* Bits of the cut ledge above let go: shadow and grit first, then the rock (rockfall.ts). Overhangs are always safe. Teach
   one alone, then two out of step.
5. *Under the broken lip.* The ledge's cut underside: hang and creep along a root line under it, rock shadows crossing the face below.
6. *Cut-in at the halfway flag.* "That wasn't the Prowler. That was the General. He used the Prowler like a hand." / "I know."
7. *The last pitch, the hard one (the grown-up's).* Cracks that end, a sideways step to the next with a loose-rock beat between, a
   crumble ledge (taught in World 1, whole again on respawn).
8. *The top. Final cut-in.* Dot sits down hard. "That was a loud horn." / "Horns have somebody on the other end. Thunder doesn't." He
   still holds the vine, both hands. (Dot's horn line lives here, in its own scene; 4-4 brings the horn back as sound.)
- *Took:* story told in short scenes between the hard parts, earned by the climb. *Left out:* the birds that knock you off the wall (cruel
  a minute after the fall), all fighting, the sword, the wall-jump. Pokey's climb is his own.

**c.** All climbing, hanging and creeping, his own moves. World 4's place: the gorge wall over the mist, the cut ledge. The beat is the act
card word for word. Dot's part: she holds his claw from the first panel to the last. She does nothing useful, and that's the point.

**d.** 1-4 Up the Kapok climbs a living tree on two vines; this is bare broken rock with story. 3-8 Throw the Light climbs a shaft lit by a
bead; this one climbs in daylight, with the drop always shown. No other World 4 stage tells its story in panels.

**e.** *Have:* climbing (vine and crack strips), hang and creep (rope.ts, root look), rockfall.ts with w4Grit.ts, crumble, flags, Dot's
lines (dotLinesData.ts). *New engine:* the in-stage cut-in (M): on a safe ledge, play pauses for 1-3 painted panels with the act card's
lines, tap to go on, never over a hazard, with the line text from dotLinesData.ts. A "Dot on his claw" pose layer for the climb (S).
*New art:* four cut-in panels (vine over the white; Dot on his claw; the ledge talk; the top) and the gorge's cut-ledge face. Hugging
Face first, painted, Pokey sized from his drawn height (89.1 units).

**f.** About 2.5 minutes quick (eight pitches of climbing counted 20 s short, plus the panels). The loose rock is taught alone with an
overhang a step away before two arrive out of step; the crumble ledge was taught in World 1. On Easy: longer rock warnings, wider ledges,
a flag at every panel. Touch only; the panels need one tap. Climbs read the same upright and sideways (the climb camera keeps the face
centred). No ninja, no sword, no scene shot copied: our panels, our words.

---
## 4-2 Look at the Up: Wonder Boy III: The Dragon's Trap (19)

(Matt chose it at 10:37 PM ET from the three-way split. The beat is the one all three raters wrote: the falls, the feather, "Look at the
up!", his first leaf, taught calm.)

**a.** "The one where you can't cross the falls, a feather shows you how, and then every gap you walked past is a way across."

**b. Beats** (out low, back high, on; Normal target about 33, the calm stage after 4-1):
1. *The falls.* Pokey steps out of the gorge onto a wet ledge, and the falls fill the screen, as tall as the sky, the water cloudy. A
   wide low path runs right under the spray. Above it, three gaps in the upper ledges he can see and can't cross (too wide for any jump,
   with a soft ledge below so a try is never a fall into nothing). He feels small and a little stuck. The way goes on low.
2. *The feather.* An arm-long feather drifts down out of the mist, slow, rocking side to side, and settles at his feet. Dot: "That's Her
   Majesty the Sky Sovereign, so please, please be polite." Far off up the falls a shape goes into a dive. "I'll wait till she's done." /
   "She took a sandwich." Wonder and a laugh after 4-1's fear.
3. *The leaf, taught calm.* A soft moss hollow, a short drop. The feather showed how slow a fall can be: jump, start to fall, hold, and
   the big leaf (glide.ts) opens over his head and he drifts. Dot: "Look at the up!" (on Tips, once). Nothing here can hurt. Relief: a fall
   that's gentle.
4. *A little further each time.* Two more drops, each wider, each over moss, the second with a petal line that only a held leaf collects.
   He learns how long a leaf lasts (glide.ts maxTime) by seeing where he lands.
5. *The first gust, taught flat.* A gust lane over flat moss (zones.ts), the chimes (w4Kit.ts) swinging before it blows: open the leaf
   with the wind behind you and you drift further. Read the chimes, then go. No gap yet.
6. *The low road ends.* A wall of rock and spray. A vine goes up (straight up always climbs) to the upper ledges, and the way on is BACK,
   left, along the top. A small "oh" moment.
7. *Back over the gaps.* The three gaps from beat 1, now from above: each is a jump, a hold, and a drift across. The first is short, the second
   has the gust behind him, the third is the widest. The game's best thing lands here: the same falls, read again with a new way to move,
   and each gap he walked under is now a way across. A seven-year-old says "I couldn't do that before!"
8. *The finds in the air.* Above the third gap, a ledge high in the spray, reachable only by a long glide off the very top. The world's
   first hidden find for whoever looks up.
9. *On.* Past the gaps, the path turns right again along the top of the falls to the exit, the mist far below. A flag before the third gap and
   one before the exit.
- *Took:* a new way to move that turns the same place into a new one, and the joy of going back to where you were stuck. *Left out:* changing
  into animals, the shops and gear, the curse, the castle's maze, and any combat. Why: the leaf is Pokey's own learned move, it only slows a
  fall and never changes his jump (our fit rule), and one level carries one idea.

**c.** Walk, climb, jump and his new leaf. World 4's place: the falls as tall as the sky, the cloudy water ("the Heartbloom has stayed closed
too long"), the first wind. The story beat is "The falls" scene, played as written (the feather, the dive, the sandwich, "I'll wait till
she's done"), with the act card's "Look at the up!" now as the lesson. Dot's part: she names the Sovereign and makes the joke, says "Look at
the up!" once, then lets the feather and the falls do the teaching.

**d.** World 3's levels are in the dark of the Mossy Grotto (its games include Abe's Oddysee, Inside and Metroid Dread, three with
something hunting or watching him): this is open sky with nothing hunting him, and what opens the way is a move he learned. In World 4: 4-1 climbs and
tells a story; 4-3 is a puzzle; 4-6 rides a moving force with her dive. This is the only stage that goes back over its own first half, and
the only one taught with no danger at all.

**e.** *Have:* glide.ts (the leaf), skills.ts (unlockedBy '4-1', skills.ts:50: he has the leaf as 4-2 starts, and this is the stage that
teaches it; no change), zones.ts gusts, the chimes (w4Kit.ts), climbing, flags, Dot's lines (dotLinesData.ts), World 4's falls art
(w4FallsArt.ts, w4FallsData.ts). *New engine:* the drifting feather, a slow rocking fall that settles on the ground, a scripted prop (S);
a far-off backdrop moment of her dive, played once on a trigger (S); a layout that runs out and back along two heights (data only, no
engine). *New painted art:* the arm-long feather (one piece, two tilts); the sky-tall falls backdrop for this stage (if w4FallsArt's
doesn't reach high enough, check first); moss hollows (a soft-landing piece, sized to Pokey's 89.1-unit height); the far dive silhouette.

**f.** About 2 minutes quick (out, the lessons, back, on; the return over the gaps doubles the distance). The leaf is taught over moss three
times before any gap needs it; the gust on a flat before a gap; the three gaps have soft ledges below, so a short drift is a climb back up,
never a lost life. On Easy the gaps are narrower and the gust gentler. Touch only (jump, hold). Each gap fits one phone view upright and
sideways. Nothing from the original's name, characters, art or layout: no dragon, no forms, no town, no castle.

---

## 4-3 Not in a Hurry: Braid (76)

**a.** "The one where the ferns grow you a bridge, but only while you stand still."

**b. Beats** (one rule, every room a fair new twist; Normal target about 35):
1. *The rule shown.* A short gap with a curled frond at its lip. Pokey walks up and stops. As he stands, it unrolls across the gap, a
   frond's slow uncurl, about 2 s. He walks over. It stays open while he's on it and curls back slowly once he's past. Nothing can hurt here.
2. *Move and it stops.* A longer frond. Take a step and it pauses where it is; stand again and it goes on. "Slow is not stopped",
   shown, not said.
3. *The lift.* A bud at a cliff foot: stand on it and it swells, lifting him a storey; step off at the top. Hop on it and it sinks back.
4. *Two plants, one patient sloth.* Standing still grows every plant he can reach, so where he stands decides which ones grow. A frond
   bridge and a bud tangle each other, so which one to grow first is the room. The game's best thing lands here: same rule, a new
   thought, no new button.
5. *Rest and petals.* A quiet pool, a heart, a flag; a long frond to a ledge of petals for the patient.
6. *Wind against stillness.* A gust lane (zones.ts, read on the chimes, w4Kit.ts) across a growing bridge: stand through the gust or
   lose the growth. Standing on the ground in a gust is safe: only a frond in mid-uncurl folds.
7. *Rock against stillness.* A bud lift under a rock drop point (rockfall.ts): start growing right after one falls, and you're up before the next.
8. *The grown-up's room.* Three plants and a crumble ledge: the right order (bud, then frond, then the second frond from the frond itself)
   reaches the high road and the hidden find. The low road is always there, slower, so no one is ever stuck.
9. *The note.* At the top of the last bud, in plain sight on a branch, Meeca's note: "It's a plant, not a door."
- *Took:* one rule learned in a few rooms, then turned in every room so the player keeps thinking; the order of actions is the puzzle;
  the story found in the world. *Left out:* rewinding time, the jigsaw pieces, the gloomy ending. Matt parked time-stop (Superhot): here only
  these plants grow; time never stops.

**c.** Standing still is his signature (stillness.ts). Here it builds instead of hides. World 4's place: the wet ferns at the foot of the
falls, mist and gust. The beat is Meeca's note and Grandma's "Slow is not stopped". Dot's part: on Tips she says one line at the first frond
(her words, the lead's choice), then sits on a stem and watches, because the answer must never be given. On real struggle, she flies to
the right plant, never names it.

**d.** In 1-7 A Very Good Bush and World 3's hunted stages, stillness hides him from watchers; here it makes the path. 3-8's bead puzzles
were things carried and thrown; this stage has nothing to carry, only where to stand. No other World 4 stage is a puzzle stage.

**e.** *Have:* stillness.ts (the still state and the calm tell), zones.ts wind, w4Kit.ts chimes, rockfall.ts, crumble, flags. *New engine:*
plants that grow while he is still in reach (M): a frond that becomes a bridge, a bud that lifts, a curl that becomes a step. Each stops
when he moves and curls back slowly when he leaves. The builder's check proves every room on every setting. *New art:* the frond in 4-5 frames (curl
to flat), the bud in 3 (closed to full), a curl step, Meeca's note on a branch. Hugging Face, sized to Pokey's height.

**f.** About 2.5 minutes quick (nine rooms; the patience is the length). The rule is shown in a room where nothing hurts, and every
twist (gust, rock, order) gets its own safe first room. On Easy plants grow faster, curl back slower, and the third plant of room 8 is
already open. Touch only (the rule is no input). Rooms fit a phone-wide view upright and sideways. No time powers, no jigsaw, no castle.

---

## 4-4 Both Hands: Bionic Commando (11)

**a.** "The one where there's no ground at all, just the soldiers' ropes in a storm, and you don't let go."

**b. Beats** (Normal target about 36):
1. *The last ledge.* The soldiers' lines strung across the gorge: taut ropes to shimmy (hand over hand, rope.ts) and hanging lines that
   swing. A flag on the last rock; past it there's no ground until the end.
2. *Teach the swing-to-grab.* A hanging line a short hop from a taut rope, a net strung safely below for the first two crossings. Swing,
   let go at the top of the arc, catch. The game's best thing lands here: the jump is gone, and every gap is a question of where you catch.
3. *The storm begins.* The chimes (w4Kit.ts) on a soldiers' post swing before each gust. Hold still on a line through a gust and you're
   safe, both hands; let go into a gust with it behind you and it carries you further.
4. *The horn.* A soldier's horn sounds far above, and two seconds later the line ahead jerks (they're working a winch) and sags. Stop on
   your line, wait for it to settle, go. Thunder is a gust soon; a horn is a line about to jerk. The player learns to tell them apart (the
   sound and a flash of light for thunder; a call and a figure on the rim for the horn).
5. *A rest.* A soldiers' platform hung under a rope: a flag, a heart. Dot lands on the rope beside him.
6. *Gust and horn together.* A long run of swinging lines where the gust and the horn land out of step. The grown-up's stretch.
7. *The broken line.* A line ends short; the only way is a long let-go with the gust behind him to a line far out. A big moment, read
   from the chimes.
8. *Cut-in at the far rock.* His paws won't open for a moment. "Both hands," says Dot, quietly. He lets go onto the rock.
- *Took:* no jump, swinging as the whole way across, the commitment of each let-go, and getting through an army's works by its own lines.
  *Left out:* the mechanical arm, guns, the overhead map, the enemy base, the soldiers as enemies (they're far above, a sound and a shape).

**c.** Hanging and creeping are his; a sloth spends his life hanging. World 4's place: the gorge, the storm, the wind. The beat is
the act card's "Both hands", now a strength. Dot rides on the rope beside him, small in the wind, and calls "Thunder!" or "Horn!" the first
time each comes, then lets him listen.

**d.** 1-6's pendulum vines are single swings over a gap with ground on both sides; here there's no ground for most of the stage. World 3's
Donkey Kong Country level mixes swings with running. 4-8 Kung-Fu Master is floors of ground. No other stage reads two sounds as two different warnings.

**e.** *Have:* shimmy ropes (rope.ts, heroRope.ts), swinging vines (physics.ts swing, vineSelfSwing), zones.ts gusts and the chimes
(w4Kit.ts), flags, Dot's lines. *New engine:* a line that jerks and sags after a horn, on a rhythm (S); gust force on a hanging or
swinging Pokey (M, if zones.ts doesn't already push a swing: to check in code first); the cut-in from 4-1. *New art:* the soldiers'
lines and posts, a hung platform, the storm sky with lightning flashes; horn and thunder sounds (audio).

**f.** About 2.5 minutes quick (long crossings at shimmy speed). The let-go is taught over a safety net; gusts are taught on a line
with no gap; the horn on a line with a rest after it. On Easy the nets stay under the first half, gusts are weaker, and horn jerks are
gentler. One thumb: direction to swing and shimmy, a tap to let go. Upright and sideways both fit one gap per view. No arm, no gun, no base.

---

## 4-5 Feathers: Shadow Dancer (24)

**a.** "The one with Dot in the soldiers' nets, where you climb the mesh, she picks the knots, and once you go back for her."

**b. Beats** (Normal target about 35):
1. *The halfway scene, played.* The note, "Still here." Dot keeps turning one side away. "Dot. Turn around." The bare patch. ("It's
   nine scratches. I'm fine.") A short cut-in, then the nets: the soldiers' netting strung across the falls.
2. *The mesh is a ladder.* Pokey climbs netting like a vine, any direction, slow. A sloth on a net is at home. Taught on a low net
   over moss.
3. *Send her.* A knot high on a net's tie he can't reach: stand still under it and Dot flies up and picks it, and a net drops into a
   ramp (w4Kit.ts dot help). The game's best thing lands here: the partner goes when you choose, and the two of you get through what one can't.
4. *Hold it open.* A slit in a tight net, too small for him: he climbs to it and holds it open, and Dot slips through to the knot on the far
   side. Holding is standing still on the net, his own move.
5. *Timing her trips.* A knot under a falling-rock point (rockfall.ts) or a gust lane: send her between rocks, or after the chimes go quiet.
   She waits for his call; he chooses the moment.
6. *Rest.* A ledge with a heart. Dot sits close; one line, hers.
7. *She tangles.* Halfway up the last wall, a gust throws Dot into old netting and she's caught. Now he climbs to her (the route is the
   puzzle: around a slack net, under a rock point) and holds still beside her while she works free. Dot never costs a life; she just waits for him.
8. *The top.* The last knot is one he reaches himself; he picks it with his own claw. He puts the note on top in the satchel, "where it wouldn't get squashed".
- *Took:* the partner who acts when you send her, and the two of you as a team. *Left out:* the dog's attacks, the ninja's stars and
  sword, hostages, and any rule that punishes the player for hurting the partner (Dot is never at risk from the player).

**c.** Climb, hang and stand still are his. World 4's place: the falls hung with the General's netting. The beat is the halfway scene,
"Feathers", where her scratches come from. Dot's part is half the stage.

**d.** 3-6's Dot leads with her light while he follows; here he sends her and goes back for her. 4-4's soldiers' lines are crossed with no
ground; here the soldiers' nets are climbed, a wall to go up. No other stage has a partner rescue.

**e.** *Have:* climbing, dot help (w4Kit.ts DotKnot), rockfall.ts, zones.ts gusts, flags, the cut-in from 4-1. *New engine:* a climbable
net surface (climb in any direction, slow) (M); hold-open (still on a slit, and Dot goes through) (S); Dot tangled (a short Dot state:
caught, then free when he's beside her and still) (S). *New art:* painted netting in three states (taut, slack, torn), a slit, Dot tangled
(2-3 frames), the knot.

**f.** About 2.5 minutes quick (net climbing is slow on purpose). Net climbing is taught over moss, sending her on a knot with nothing
around, holding open with no rock or gust. On Easy rocks and gusts are slower and the tangle route has one fewer turn. Touch only:
sending and holding are standing still. Mesh walls fit one view, upright and sideways. No ninja, no dog's look, no city.

---
## 4-6 Mid-Dive: Ori and the Blind Forest (84)

**a.** "The one where the giant eagle dives at you, and you ride the wind she leaves straight up the cliff."

**b. Beats** (Normal target about 37):
1. *She has orders.* Open cliff steps over the mist. Far off, the Sovereign circles, a speck, then her screech, and her shadow sweeps the
   steps (the watcher rhythm, watcher.ts: calm, warn, pass). Hide under a rock lip while she passes. "I'll wait till she's done."
2. *The wake, shown.* As she pulls up out of her dive, her wings leave a rising column of wind in the spray: torn mist, feathers spinning
   up. Pokey, safe on a ledge, watches a feather ride it up. A teaching moment with no danger.
3. *The first ride.* A short wall. After her pass, run into the wake, jump, and hold: the leaf (learned in 4-2, glide.ts) catches the
   column and lifts him up the wall. The game's best thing lands here: what was meant to hit you is your way up.
4. *Hide, then ride.* Her passes come in rhythm; out in the open when her shadow crosses means a dive at him (a heart). So: hide under a
   lip, wait for her to pull up, then leave cover into her wake. Two of his moves, still and leaf, in one breath.
5. *Rest.* A cave behind a fall, a flag, a heart. Dot: one line about the Sovereign's moods (hers, the lead's words).
6. *Wakes in steps.* A tall wall climbed by three wakes in a row, a ledge between each, her passes coming closer together.
7. *Wake and gust.* A crosswind (zones.ts) leans the wake column; read the chimes and drift into it from the right side.
8. *The great dive.* Her biggest dive, the whole screen of spray, and the longest wake. He rides it to the top of her cliffs and lands
   above the mist for the first time.
- *Took:* turning the danger into the way forward, an air move that rides a force, and a big creature shaping the stage. *Left out:* the
  Bash aim (no new input: the leaf only rides the column), combat, the spirit light, the owl's sad story. The Sovereign stays proud,
  not cruel; she's doing her orders.

**c.** Stillness and the leaf are his. World 4's place: open cliffs, mist and spray, her sky. The beat is "she has orders" and "I'll
wait till she's done", turned around. Dot hides with him and says "Now!" only the first time.

**d.** 1-7 A Very Good Bush only hides from an eagle; here the eagle's dive is also the lift. In 4-2 he learns the leaf in calm air; here
he rides a moving force. In 4-7 the ground throws him down; here her wind throws him up. No World 3 level uses a hunter.

**e.** *Have:* watcher.ts (the eagle's rhythm, shadow and dive), stillness.ts and cover, glide.ts (leaf and ventLift lift), zones.ts
gusts and chimes, the Sovereign's painted sprite and animation (sovereignSprite.ts, eagleAnimData.ts), flags. *New engine:* a dive wake: a
lift zone that appears where her pass pulls up, lasts a few seconds, and leans with a crosswind (M, built on glide's ventLift). The leaf becomes required here, not from 4-7: skills.ts requiredFromStage '4-7' moves to '4-6' (a one-line data change; the beatability check simulates the glide). Her
watcher pass with a pull-up at a chosen x (S). *New art:* the wake (torn spray, spinning feathers, a few layers), her dive pose if the
atlas has none (check first).

**f.** About 2.5 minutes quick (passes are waited for). The wake is shown with no danger before he rides it; the first ride is over a
soft ledge; the dive-at-him rule is taught with cover a step away. On Easy passes come slower, wakes last longer and lift higher. Touch
only: jump and hold. Walls fit one view upright; sideways the camera leads up the wall. No spirit, no bash, no owl, no forest.

---

## 4-7 Not Falling: Sonic the Hedgehog (28)

**a.** "The one where the slowest animal goes down the whole waterfall gorge fast, and at the end he steps off the edge on purpose."

**b. Beats** (Normal target about 38):
1. *The wet moss.* At the top, the rock is slick with spray: step onto a moss slope and he slides. A short one, over a flat landing. A
   sloth's surprised face (painted art) is the joke.
2. *Let the ground carry you.* Long slopes into dips and up the other side: speed from the ground, not from pressing. Hold right or do
   nothing. The game's best thing lands here: the mountain throws you and you ride it.
3. *Lips launch.* A slope ends at a lip, and he flies; hold jump and the leaf turns the flight into a long sail to the next slope. A kid
   just rides; a grown-up takes the high line by opening the leaf late.
4. *Two roads.* A high road (petals, the find) and a low road (safe). A late leaf drops you to the low road, never into a pit.
5. *Rest pools.* Flat pools between runs: a flag, a heart, the falls loud. Dot catching up, breathless.
6. *Rocks in the run.* Spray-loosened rock drops across a slope (rockfall.ts, `air` drops): jump it or leaf over it. A shadow on the slope warns.
7. *The long one.* The longest slide, through a spray curtain behind a fall, speed you can feel at 30 fps, every hazard warned.
8. *The last lip.* The slope runs out at the top of a sheer drop into the white, the same nothing as 4-1. Rock lets go behind him. He
   walks to the edge, and on Tips, Dot doesn't say a word. He steps off. Hold, and the leaf holds. A long, slow sail down through the mist to
   the river at the bottom, the world's quietest minute. 4-1's fall, answered by choice.
- *Took:* speed from slopes, momentum you ride rather than make, launches. *Left out:* loops (a sloth on a loop is a different game),
  rings, enemies to bounce on, the spin-dash (a power), the attitude. The last moment is our own: no chase, a choice.

**c.** Sliding, jumping and the leaf, all his; no power changes his jump. World 4's place: the gorge's wet rock and spray, down to the
river. The beat is "I fell off the last ledge. I'd rather not do it twice", so he does it his own way. Dot: she can't keep up, and is
waiting at the river.

**d.** 1-8 The Long Branch is a chase that pushes him forward; nothing chases here, the slope invites him. 7-4's slide turns the view behind his back (w7Slide.ts header)
down a stone chute; this one stays side-on, on his normal moves. 4-6 rides wind up; this rides the ground down. No World 3 level is fast.

**e.** *Have:* glide.ts, rockfall.ts air drops, flags, the river art of World 4 (w4Water.ts, w4FallsArt.ts). *New engine:* a slide surface
(wet moss): he slides with momentum, keeps speed into dips and up rises, launches off a lip (M-L; the pick list's "slide surface", built once
for every world: World 10's storm wants it too). The camera leads ahead at speed (S, check cameraFollow.ts first). *New art:* wet-moss slope
pieces (top, slope, dip, lip), spray curtains, Pokey's sliding pose and surprised face, the white-drop backdrop.

**f.** About 2 minutes quick even at speed: the stage is long (four runs, three pools, the long glide down). Sliding is taught on a short
slope over a flat; the leaf from 4-2; rocks with shadows on a slope you can stop on. On Easy slopes are slower and lips launch shorter
onto wide landings. Touch only (right, jump, hold). The camera leads in both orientations. No hedgehog, no rings, no loops, no zones.

---
## 4-8 Her Cliff, Floor by Floor: Kung-Fu Master (4)

**a.** "The one where you climb her cliff one floor at a time, and every floor has one of the General's lookouts to get past."

**b. Beats** (five floors, five gatekeepers, each got past by patience or the wind, never a punch; Normal target about 39):
- *The count.* Each floor is a long ledge across the cliff face, and the next goes back the other way above it, a switchback. At each
  floor's stair a carved notch in the rock shows the floor (I to V), painted into the cliff, no HUD. The game's best thing lands in this
  count: you always know how far you've come, and the top is always above you.
1. *Floor I: the lookout.* A collared capuchin lookout (capuchin.ts lookout) watches the ledge. Out in the open while it stares, it screeches
   and calls the Sovereign's pass. Its fur bristles first, the fair warning. Knock a fruit down near it and it eats; slip past while it does.
2. *Floor II: the guard.* A collared guard paces the stair-head (capuchin.ts guard). A gust from the chimes' lane knocks it off its feet and
   it tumbles aside: wait for the gust, then go.
3. *Floor III: the soldiers' works.* A winch-gate across the ledge, worked from above to the horn (the horn from 4-4): it lifts after the
   horn, then drops. Go under while it's up; the horn is the warning. Floors III to V have a rest ledge each (flag, heart).
4. *Floor IV: two at once.* A lookout and a guard on one ledge: the fruit for one, the gust for the other, in the right order.
5. *Floor V: the old netting.* The last ledge is crumbling under old soldiers' netting. Climb the net (from 4-5) above the crumble while a
   lookout's back is turned. At the top an eaglet is tangled in that netting: Dot picks it loose (4-5's knot), and it flaps up to her spire.
   Small, and it's why "I am relieved".
- *Took:* the climb counted floor by floor, a gatekeeper at each floor, the floors switching direction, and the pull of the top.
  *Left out:* the fighting, the grabbers and the knife-throwers, the kidnapped-girlfriend frame, and the boss on every floor.

**c.** Walk, climb, stand still, and wait for the wind: his ways past, never a fight. World 4's place: her cliffs, the General's collared
animals on them. The beat is "mind the next collar... the General's hand is on every one of them, and it does not ask". Dot: she picks the
eaglet's knot at the top, and she's angry about the collars, one line.

**d.** 4-4 has no ground; this stage is all ground, floors and stairs. 4-9 turns around a spire; this one zigzags up a flat face. In 1-7 he
only hides; here each floor's gatekeeper has its own answer. In World 3's Abe's Oddysee level he leads followers; here he has none.

**e.** *Have:* capuchin.ts (lookout, guard, the fruit draw, gust knock-off), watcher.ts (the Sovereign's pass the lookout calls), zones.ts
and the chimes, dot help (w4Kit.ts), crumble, flags. *New engine:* the winch-gate on a horn rhythm (S, shares the horn clock with 4-4's
line jerk); the climbable net from 4-5. *New art:* the General's collar on the capuchins (a painted overlay), floor notches I to V in the
rock, the winch-gate and its post, the tangled eaglet (the nest pieces of w4Nests.ts may already have one: check first).

**f.** About 2.5 minutes quick (five floors with a gatekeeper each). Every gatekeeper is taught alone on its first floor before two share a
ledge; the horn was taught in 4-4, the net in 4-5. On Easy lookouts warn longer, gusts come more often, and the gate stays up longer. Touch
only. Each floor fits one view across, upright and sideways. No kung fu, no temple, no boss per floor, no grabbers.

---

## 4-9 Nothing Climbs My Cliffs: Tower Toppler (Matt's favourite, Atari 7800)

**a.** "The one where you climb all the way around the eagle's spire, and it turns as you go."

**b. Beats** (the world's last climb and its peak; Normal target about 40):
- *How it works.* Her spire stands alone in the falls. The camera faces the spire; as Pokey walks left or right the spire turns under
  him, ledges coming round from behind it into view. Tunnels go through to the far face. The game's best thing lands from the first
  step: the whole cliff turns as you climb it.
1. *The foot.* A wide ring ledge round the base. Walk and watch the spire turn: just walking, nothing to fear. "Nothing climbs my cliffs."
2. *Rings up.* Steps spiral up around the spire; vine bands to climb between rings (straight up climbs). A flag at each ring.
3. *Through the rock.* A tunnel mouth: in on this side, out on the far face, where the falls pour past. Tunnels are the shortcuts and
   the hiding places.
4. *Everything the world taught, one at a time, a ring each:* a crumble ring (whole on respawn); a gust lane round one face (chimes); a
   frond that grows while he's still (4-3) to bridge a broken ring; a wake ride (4-6) up a sheer band; a shimmy rope across a gap in
   the spire (4-4).
5. *The longest look down.* Near the top the rings narrow and the mist is far below: the act card's fear, finished. He stops, looks down.
   Dot, beside him: "Look at the up." He looks up.
6. *Her door.* The last ring opens onto her ledge. A feather drifts down. The guardian scene begins: "State your business, sloth." "How?" "Slowly."
- *Took:* the climb around a turning tower; tunnels through it to the other face; steps that come round from behind; the steady rise.
  *Left out:* the pushed blocks, the bouncing balls and enemies of the original, its timer, the score and the fishing bonus game.
  The tower is a living rock spire, not a tower of bricks.

**c.** Walk, climb, hang, the leaf, stillness: all his, all combined. World 4's place: the highest point of the Mist Cascades, the
Sovereign's spire. The beat is "Nothing climbs my cliffs" answered with "Slowly". Dot's part: she climbs it with him, a wing on his
shoulder for the look down.

**d.** 1-4 and 4-1 climb flat faces, and 4-8 zigzags across one; only this one goes around. 3-8's shaft is dark and straight up; this
spire is in open sky. It is the World 4 stage that uses every World 4 move, where every other stage uses one.

**e.** *Have:* climbing, crumble, zones.ts gusts and chimes, the 4-3 plants, the 4-6 wake, rope.ts, flags, the Sovereign's lair art
(lairSovereign.ts) for the door at the top. *New engine:* the turning spire view (L): a cylinder of rings drawn as the spire turns, Pokey kept
at the front, ledges and tunnels in angle and height (both the drawing and the check). *Fallback if the spire costs too much:* two flat
faces of the spire (front and back), joined by tunnels: walk into a tunnel and come out on the other face (S-M). That keeps the original's
doors-through-the-tower and the turning only in the backdrop (a slow parallax of the spire turning). Kung-Fu Master is 4-8's, so it is
not the fallback. *New art:* the spire's rock in ring strips that tile around, tunnel mouths, her ledge at the top, far mist below.

**f.** About 3 minutes quick (the world's longest climb, counted 20 s short). Everything in it was taught in 4-1 to 4-8; the turning
view is taught on the safe base ring. On Easy rings are wider, gusts weaker, and there's a flag on every ring. Touch only (left/right
turns the spire). Upright suits a tall spire best; sideways shows more of the turn. No bricks, no pogo creatures, no submarine, no sea.

---
## The sketches

reference/design/v2/w4-sketches/rater-1/4-1.png to 4-9.png (390x844, upright, rough key moments, with the SVG beside each), drawn by
sketch.mjs in the same folder (`NODE_PATH=$(npm root -g) node sketch.mjs <out dir>`). They are design sketches only: shapes and labels,
no game art. Each one shows its stage's key moment: 4-1 the panel on the ledge; 4-2 the leaf over moss, the gaps above; 4-3 the frond
unrolling while he stands; 4-4 the let-go on the soldiers' lines, chimes and horn; 4-5 holding the slit while Dot goes to the knot; 4-6
riding her wake; 4-7 the step off the last lip; 4-8 the five floors and their gatekeepers; 4-9 the turning spire and its tunnel.

## Method used, lessons applied, method update

- *Method:* the brief (briefs-1211/w4-raters.txt) with STAGE-RULES §0 and §1 and level.md's "read first". Each engine claim was checked
  in the file's head on the base before it was named (law 3). Two were caught and fixed in this round: the leaf is unlocked by 4-1, not
  learned in 4-2 (skills.ts:50); 7-4's slide is a behind-the-back chute (w7Slide.ts header).
- *Lessons applied:* D41 (sized against Pokey's drawn height); D58 / tribute rule (each pitch says what was loved, what we took, what we
  left); D46 is NOT yet applied: these pitches give no geometry, so the builder proves every landing (walk-off fall or full jump); D16 (every prop stands on
  something, fixed in sketch 4-8); D30 and D42 (every time from `date`); D57 (queue read at each push).
- *Method update (proposed):* a direction's (e) should name each engine piece with the file:line that proves it exists. Two of my first
  claims were wrong until I read the code, and a builder would have built on them.

Round 4 first push (before the lead's two redos): Fri Dec 11 22:40:05 EST 2026

Redo (the lead, 10:41 PM): 4-2 written in full (a-f, in stage order, Matt's pick); every sketch label now sits on a light backing; 4-3, 4-4 and 4-6 labels moved into open sky or backed, 4-2's clipped label moved, all nine re-rendered and looked at again as a sheet.
Round 4 end: Fri Dec 11 22:42:22 EST 2026
