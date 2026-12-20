# World 5, the Orchid Sanctuary: rater 3's directions (round 4, lens: THE PLAYER)

Start: Sun Dec 20 13:49:21 EST 2026 (by `date`; the lead's go 1:48 PM ET). Alone: no other rater's round 4 read.
Base 15964ab45; branch t-w5-rater-3. The vote is the lead's 1:48 PM message (every stage two of three or better).
Sketches: reference/design/v2/w5-sketches/rater-3/5-1.png .. 5-9.png (390x844, built by sketches.py in the same folder).

## Held across all nine (the round 3 agreements, the lead's new rule, and my lens)
- **Hands never touch silk.** Not to climb, not to swing, not to hold. Silk is gone round, under or over. A touch costs about a second
  (it holds him, then lets him drop to where he stood before the reach), never a heart, in every stage but 5-9 (there, see its own rule).
- **The danger is a place, not a clock.** Sweet air (pollen, warm steam), soft things (chairs, cushions, moss beds, closed blooms) and
  silk make him drowsy only while he stops ON or IN them. Bare bark, stone, spoons, dew and the soldiers' old pegs are always safe,
  for as long as he likes. No bar on screen; drowsiness shows on him (eyelids, a nod, his arms slowing) and at the screen's soft edges.
- **The dusk wave (5-4) never outpaces a walk and halts at every rest.**
- **The new rule (the lead, 12-20, from 4-5's live bug): every place he must wait or stand still is SHOWN.** World 5's one mark for it,
  used in every stage: **a ring of cold dew on bare bark that catches the light** (a small painted bark patch with a bead of dew; it
  glints once every two seconds). Where waiting needs a partner, Dot sits on it first (dotGuidePerch.ts). If he waits somewhere else
  (on a cushion, in steam), Dot says where, once, and flies to the ring (dotGuide.ts help rung). Each stage's (e) says where its rings are.
- **The seven-year-old who never read a card:** every stage's idea is shown once with nothing that can hurt, then asked. Every new
  thing is taught by a picture before a word. No stage needs a timing window under 300 ms on Easy.
- **The grown-up:** every stage has a harder optional way (a high road, a find, a faster finish against the rival), and 5-9 is the
  hardest stage in World 5.

---

## 5-1 Don't Sit: Wonder Boy (8)
**a.** "The one where Pokey keeps falling asleep and the cold drips wake him up."
**b.** Beats (Wonder Boy's best thing, always being pulled to the next pickup, lands in 3 and 6):
1. The chapter's table at the start, the two soft chairs, the card. Play begins on bare bark beside it: nothing can hurt for the
   first screen. Pokey yawns (one-shot), the edges of the screen go faintly pink. Calm, a little funny.
2. The first chair: it scoots a hand's width toward him as he passes (the chairs look back). If he stops on its cushion he sinks,
   eyelids close, Dot flaps "Up! Up!"; a wiggle frees him. Shown with no gap near it: only a fright.
3. The first drip: a leaf ahead tips and a cold drop falls on a ring of dew on bark. Walking under it: a shiver, eyes snap open, the
   pink edges clear. The pull: the next glint is always in sight ahead. Here the stage's best thing lands.
4. The bounce chair (R2's idea kept): a tall soft armchair at a step too high to jump; land on the cushion and he bounces up to the
   ledge; land and stay and he sinks. The trap is the springboard; he must not stay.
5. Sweet-air stretch: pollen drifts across a meadow of orchids; drowsy only while he lingers in it. Drips on bark islands between.
6. The high road (grown-up): over the orchid tops, fewer drips, more petals; the low road has a drip every few steps (child).
7. Rest: a bare stump, a flag, a heart, a dew ring. He can stand as long as he likes. Dot: nothing (the safety is shown).
8. Two chairs and a drip in one picture: bounce off one, pass the other, reach the drip. Then a gap with a crumble branch over moss.
9. The longest sweet stretch, with three drips set where a steady walk reaches them; a jump over a chair that tugs.
10. The exit: the second carving's trunk is seen ahead (5-2's DON'T EAT) but not reached: the next stage's promise. About 2:15 quick.
   Taken: the pull of the next pickup, the forward stroll. Left out: the bar that always drains (a timer, the round 3 agreement), the
   skateboard, the axe, eating fruit (the carving says don't eat).
**c.** Pokey walks, jumps, and bounces once off a soft thing; his stillness is still his on bark. World 5's place: the golden
   afternoon, orchids beginning to close a few at a time behind him (art only here). Story: "counting the insides of his own eyelids";
   the carving POKEY. DON'T SIT. M. was found in the chapter, and the stage's first tree repeats it (no new line). Dot: "Up! Up!"
   on the first sink only (new line, lead's call), then quiet; she perches on each of the first three dew rings as he comes.
**d.** Unlike 5-2 (a rival sets the pace), 5-4 (the dusk sets the pace) and 5-6 (puzzles): here only his own eyelids set it. Unlike
   4-3 (stand still and the fern grows): here standing still on soft things is the danger, on bark the safety. No World 4 stage has a
   state on Pokey himself.
**e.** Have: w5Kit.ts SIT (stepSit, sitDrowsy), CHAIR (chairPull, seatedIn), w5Play.ts, w5Art.ts chairs, bounce mushrooms' bounce
   (bounceArt.ts) for the bounce chair's spring, crumble, dotGuidePerch.ts. New engine: the cold drip (a leaf that tips on its own
   slow cycle and drops on its ring; standing under it resets the drowse) S; drowse only on soft/sweet ground, bark always 0 (a ground
   flag on SIT, the round 3 agreement) S; the bounce chair (a bounce platform with SIT's sink while he stays) S. Shown waits: the dew
   rings under each drip and on every rest stump; Dot perches on the first three; on a cushion for 1.5 s she says "Not on the soft
   ones. The bark." (new, lead's call) and flies to the nearest ring. New art: the tipping drip leaf (3 frames) and the dew ring on
   bark; Pokey's drowsy face and nod (2-3 frames); the bounce armchair; the pollen drift (painted, light).
**f.** 2:15 quick (two roads, 10 beats). Taught first: the chair (beat 2, nothing near), the drip (3), the bounce (4, a soft ledge
   under). Easy: drips closer together, drowse slower to come, the bounce chair wider; nothing removed. Touch only, upright and
   sideways (every drip and its ring fit one upright screen with the next glint in view). Nothing of Wonder Boy's boy, skateboard,
   fruit, bar or levels.

## 5-2 Don't Eat: Kirby Super Star Ultra (68)
**a.** "The one where you race the greedy coati and he keeps stopping to eat the cakes."
**b.** Beats (the Gourmet Race's best thing, a race against a rival who can't resist the food, lands in 3, 7 and 11):
1. Start line: the DON'T EAT. M. trunk, and beside it a beetle asleep with crumbs on its chin (Meeca's room 2, the picture of the rule).
2. The coati arrives, sniffs, grins at Pokey and dashes off (no words; a cartoon "ready" crouch). A flag-banner of orchids.
3. First cake stand: the coati gets there first, gobbles, and falls asleep where he ate, snoring, a soft heap on the path. Pokey
   climbs over him (a soft step: no drowse as long as he keeps moving). The best thing lands: the fast one stopped.
4. Cakes on the path for Pokey: walk past, or jump the tray; a cake he walks into makes him slow for 3 s (w5Kit CAKE). Taught with
   a single cake on flat bark first.
5. The coati wakes, races past again. Shortcut: a vine up the cake-stand tree; the coati can't climb, runs round the long way.
6. The nudge room (my 5-2 kept small): a cake on a plank; nudge it to the far end and the coati, following his nose, naps there,
   a soft bridge across a gap. One room, no aiming, a walk does it.
7. Middle: Pokey is ahead for the first time. The coati catches up on the flat and passes him on the next straight. Dot: "He's fast!"
   Pokey: "He's hungry." (new, lead's call). Pokey's line is the whole joke.
8. Rest: a bark shelf, a flag, a heart, a dew ring. The coati is asleep two stands ahead.
9. Climb-and-glide shortcut: up a trunk, a leaf glide over a ravine the coati must go round.
10. The last straight: three cake stands in a row, the coati stops at every one; Pokey walks steady and passes him at the third.
11. The finish: a ribbon of orchid petals. Pokey crosses; the coati arrives asleep on a cake, carried by his own momentum, and
   snores across the line second. About 2:10 quick.
   Taken: the visible rival who is faster and greedier; the race as a run through food. Left out: eating to win (the carving), copy
   abilities, the king, the music, any lap or timer on screen.
**c.** Walk, jump, climb (shortcuts), glide, step over a sleeper. Place: cake stands on every stump, the golden afternoon, silk napkins.
   Beat: DON'T EAT is the carving, the coati is its proof; "Slow isn't stopped" is set up here before Pokey says it at 5-5. Dot cheers
   for Pokey and, once, for the coati by mistake ("Go, go! ...wait, no").
**d.** The only race in World 5 and the game (2-7's mail boat races a pacer on water; this rival stops and sleeps and can be climbed
   over). Unlike 5-4 (the dusk paces him from behind) and 4-7 (he was fast): here the slow one wins by not stopping.
**e.** Have: pacerPiece.ts (a rival on its own clock, never hurts, the verdict kept; 2-7) as the coati's base; w5Kit CAKE (touchesCake,
   sleepySpeed, CAKE_KEY); carry/nudge: puzzleKit.ts push block; glide.ts; dotGuide. New engine: the eat-and-nap pacer (the pacer stops at
   each cake stand, eats, sleeps for a set time, becomes a soft platform he may cross while asleep) M; a pacer that cannot climb (its own
   route along the ground) S. Shown waits: none needed (it is a race); the nudge room's plank end shows a dew ring where Pokey waits for
   the coati to arrive; if he waits on a cushion instead, Dot: "Wait on the plank." New art: the coati (run, eat, sleep, snore, wake:
   about 12 frames); cake stands (three sizes); the petal finish ribbon; the sleeping beetle.
**f.** 2:10 quick. Taught first: one cake alone (4), the coati's nap (3) before any shortcut needs him asleep. Easy: the coati naps
   longer at each stand, so a child always wins if he doesn't stop; Normal: the grown-up must take the climbs and the glide to win.
   Losing the race never fails the stage (he still reaches the exit; the badge is for winning). Touch only, both orientations. Nothing of
   Kirby, Dedede, the food, the track or the tune.

## 5-3 Hands Off the Silk: Super Meat Boy (77)
**a.** "The one with the little silk rooms, where you get stuck and pop right back and try again."
**b.** Beats (the instant retry, the best thing, lands in 2 and every room after):
1. The trunk: HANDS OFF THE SILK. M. Beside it the first silk line hangs dead still next to a green vine that sways (the tell:
   vines sway, silk never does, and silk shines).
2. Room 1, the teach: one vine, one silk line, side by side, over bare bark. Reach for the silk and it holds him, a soft "boing", and
   drops him back to the room's door in about a second. Reach for the vine and he climbs. The room's door is a dew ring: the restart.
3. Room 2: a low strand across the path; creep under it (hang and creep, World 3). Room 3: a strand at knee height; jump it.
4. Room 4: a vine between two shining strands; climb straight up the middle (straight up always climbs).
5. Room 5: swaying silk in a breeze: the strand swings on a slow cycle; go when it is away from the vine. The one timing room.
6. Rest: a bark landing, a flag, a heart. A tally of tries shows nowhere (no shame for a child).
7. Room 6, R1's orb web: a great web fills the room; the only way is round it, by a vine behind it and a branch over it.
8. Room 7: a silk curtain hides a gap; Dot flies through the gap's edge to show it once (showPiece.ts), then he jumps it.
9. Rooms 8-10, the grown-up's three: every idea twice in one screen; Normal tight, Easy wider.
10. The last room opens on a vine ladder tied up with a silk knot; Dot pulls the knot's loose end (her beak, not his hands), it
   unrolls, and he climbs out to the exit. About 2:20 quick (ten rooms at ~10 s each plus walks between).
   Taken: short rooms, instant soft retry, many small tries. Left out: speed, saws, blood, a death count, the replay of all tries
   (a replay system; Matt's idea 22 is OUT).
**c.** His hands are the point: climb, hang and creep, jump, all near silk and never on it. Place: golden light through silk, the
   loveliest lines in the world are the ones you mustn't touch. Beat: the third carving. Dot: shows one gap (8) and pulls the knot
   (10); she never says which line.
**d.** The only stage of rooms in World 5 (4-3 had rooms of patience; these are rooms of hands). Unlike 4-4 (swinging on ropes, no
   ground) and 4-5 (climbing nets): here the thing that looks climbable is the trap.
**e.** Have: puzzleKit.ts rooms and their reset posts, puzzleCheck.ts; w5Kit THREAD (threadTouched) for the touch test; w5Sway (a
   swaying line); net.ts and heroRope.ts creep; showPiece.ts; w4Kit DotKnot (Dot picks a knot, 4-5) for the last knot. New engine: the
   silk catch (touching silk holds him ~0.6 s then sets him at the room's door; no heart) S; a vine/silk pair laid side by side with
   the sway tell S. Shown waits: each room's door is a dew ring (where he reappears and may stand to plan); in room 5 a ring marks the
   spot to wait for the sway; if he waits anywhere else for 3 s, Dot: "Wait on the bark ring." and flies to it. New art: silk lines
   (still, shining) and vines (swaying) as a matched pair; the orb web (round it, never climbed); the silk curtain; the tied ladder.
**f.** 2:20 quick. Every kind of silk is met first in a room where it costs one second and nothing else. Easy: strands thinner and
   further apart, the sway slower, rooms 8-10 one idea each. Touch only, both orientations: every room fits an upright screen (under
   800 x 540 like 5-M's rooms). Nothing of the meat, the bandage, the saws or the worlds.

## 5-4 Barely Afternoon: Jungle Hunt (2)
**a.** "The one where the flowers close behind you as the sun goes, and you keep walking, and you swing and glide and climb."
**b.** Beats (Jungle Hunt's best thing, a run that keeps changing how you move, lands in 3-9):
1. Start on a bare bark shelf, the sun low already. Behind him the first orchid folds shut. Dot: "It's barely afternoon." (the
   chapter's word, made hers; new, lead's call). The wave of closing blooms comes walking, never running.
2. The teach: flat bark, the wave arrives, he walks, it follows at exactly his walking pace and never gains while he walks. He stops on
   a dew ring and the wave halts at the ring's edge (shown at once: the round 3 agreement).
3. Mode 1, walk: open blooms as stepping pads over moss; closed ones behind.
4. Mode 2, swing: a short run of pendulum vines (1-6's), real vines only; silk hangs beside them, never touched.
5. Rest ring: the wave stops, he breathes, the light goes a shade more orange.
6. Mode 3, glide: off a high branch with the leaf over a ravine of closing blooms; a warm pot's steam (no drinking) lifts him at
   the far side (riding the temptation for a moment).
7. Mode 4, climb: a net up a trunk (4-5's), the wave climbing behind at a climb's pace.
8. Rest ring on the trunk top. The view: the whole sanctuary closing behind him, gold to rose.
9. Mode 5, the mix: walk, a vine, a glide, a net in one run, the wave behind, one ring between each.
10. The exit: the last bloom ahead stays open. Dusk arrives at the exit with him, not before. About 2:20 quick.
   Taken: the changing modes in one scrolling run; the pressure of something moving. Left out: the river, crocodiles, the cannibals,
   speed (the wave never outpaces a walk).
**c.** All his World 4 moves come back (vine, glide, rising air, net), plus walking at his own pace. Place: the orchids closing
   early, the light going (the code's narration). Beat: the world turns to dusk; Dot's wing goes to her pouch for the first time
   (a look, no words). No carving: a trail mark (her circle) on one rest trunk.
**d.** The only stage where the world moves without him, and the one with every move. Unlike 5-2 (a rival he can pass) and 5-1 (his
   own drowse). Unlike 4-7 (the slide: speed from the ground) and 1-8 (a chase that breaks the branch): this wave never breaks anything
   and never hurries.
**e.** Have: chasePiece.ts / chase.ts (a front that sets off behind him by stretch, stops at its living fork = the rest ring); glide.ts;
   zones.ts and the steam lift (rising air, World 4's); net.ts; pendulum vines (1-6, vineSelfSwing as 4-4). New engine: the closing
   wave as a chase front whose speed is his walk speed and halts at each ring (a chase lay setting) S; a closed bloom tucks him back to
   the last ring (no heart) S. Shown waits: a dew ring at every rest (the wave's stop line drawn as the last open blooms around it);
   if he stops off a ring and the wave reaches him, Dot (once): "Stand on the bark rings. It stops there." New art: orchids open,
   closing, closed (a row strip, painted); the gold-to-rose sky in three tints; the wave's edge (petals folding, a soft shadow).
**f.** 2:20 quick. The wave is taught on flat bark with a ring right there. Easy: the wave a step slower than his walk, rings closer;
   nothing removed (the glide and swing still asked, wider). Touch only, both orientations; the wave's edge is always on screen when
   it matters (never from off screen). Nothing of Jungle Hunt's explorer, river, crocodiles or the rescue.

## 5-5 Where She Ran: Hollow Knight (88)
**a.** "The one where you follow Meeca's little circles on the trees to see where she ran."
**b.** Beats (Hollow Knight's best thing, finding your way through a lovely, lonely place by reading what others left, lands in 2, 5, 9):
1. Dusk. The first trunk carries her trail mark: a circle with an arrow (5-M's prologue mark). The chapter already had Dot's
   "Watch the trees." (the code's line), so here she only gasps and points with her wing (no words).
2. The first fork: two ways, a circle on one trunk. Her way: a climb. The sanctuary's way: soft and easy, chairs in it. Both reach
   the same place; hers is shorter, the soft way is longer and sleepy. Her marks are the "map".
3. What she left: a soft chair with a torn silk seat (she wriggled out); a cake with one bite out, put back (she didn't eat).
   Story told by things, no words.
4. Jumping spiders guard a fork (w5Kit SPIDER5: crouch, then rush, only in full view). Read the tell, wait on the ring, pass.
5. The second fork: her circle is half-hidden by a closing orchid; stand on the dew ring by it and the bloom closes, the circle shows.
6. Rest: a bark hollow, a flag, a heart.
7. The grown-up's branch: a third way at fork three, no mark, high and hard (crumble branches, a glide). Up there: the photo album
   "Where They Went" in a fern (finds.ts hint "Up the Bloom Trees. Try the high branches first.": its words move with it).
8. The two marks that disagree: one circle points back. She doubled back here (lost in the dark, 5-M's "two paths look the same").
   Pokey follows her loop and comes out above where he went in: a small loop, the one "map" moment.
9. The last mark is on the branch where the orchids hang in rows. Pokey stands, because the note said so. THE POUCH plays.
   About 2:30 quick.
   Taken: reading a place by what was left; marks that guide; a loop that pays off. Left out: the map you buy, combat, the bugs, the
   size of a whole kingdom (one stage cannot carry it), the gloom (this is lovely, not ruined).
**c.** Climbing, hanging, a glide, waiting on a ring for a spider's tell. Place: dusk early, the orchids in rows, her trail. Beat:
   "she got away from them" (Pokey's chapter line) made a walk: the hope before the pouch's fear. Dot follows the marks with him,
   excited, and goes quiet on the last branch.
**d.** The only stage where the way is chosen by marks. Unlike 3-3 (footprints in the dark) and 4-2 (the way back along gaps): these
   are her marks in daylight at forks, and a loop. Unlike 5-1/5-4 (drowse paths): the soft way is a choice, not a hazard you must cross.
**e.** Have: over/under routing (1-5), w5Kit SPIDER5, w5Art carvings (the game draws the words), crumble, glide.ts, lostPiece.ts (Dot
   helps when lost: rung 1 names the next mark, rung 2 flies toward it), finds placement. New engine: the trail mark as a carving kind
   (a circle and arrow, drawn like the warnings) S; a bloom that closes to reveal a mark while he stands on a ring S. Shown waits: dew
   rings at the spider fork and the hidden-mark bloom; if he waits elsewhere, Dot flies to the ring (her help rung). New art: the torn
   chair, the bitten cake, the circle marks (crisp, the game's own), the hanging orchid rows for the last branch.
**f.** 2:30 quick. Spiders taught alone with a ring first. Easy: forks show her circle brighter, the spiders crouch longer; the hard
   branch stays (softer: wider crumble branches). Touch only, both orientations; each fork reads on an upright screen (both ways in
   view). Nothing of Hallownest, the Knight, the map, the shades or the lore.

## 5-6 No Tea. Be Rude.: Earthworm Jim (41)
**a.** "The one where you're rude to the spider butlers and it's really funny."
**b.** Beats (Earthworm Jim's best thing, the gag that is the solution, lands in every butler):
1. The trunk: NO TEA. BE RUDE. M. Dot reads it and delights: "Finally. My kind of rule." (new, lead's call).
2. Butler 1, the teach: a waistcoated spider bows and holds out a tray across a low arch. Stop, and he pours: steam, a sleepy moment
   (a nod, no heart). Walk straight on past while he is mid-bow: he is so scandalised he drops the tray; it clatters into a step.
3. The pot gag (Meeca's room 4): a butler guards a high door with his teapot; walk into the pot and it tips; tea runs down a bamboo
   trough into a hanging basket, its weight lifts a platform; he faints on the doily ("How RUDE.").
4. Steam vents: warm pots on a slow puff; the steam is rising air he can ride up a short way (World 4's move), but stay in it and he
   drowses. Ride, step off onto bark.
5. Butler 3, the chair: he slides a chair behind Pokey's knees ("Do sit."); Pokey steps up ON it (feet only) and over the table.
   Feet on the table: rude, and the way.
6. Rest: the kitchen step, a flag, a heart. Dot's bent pin lies low by a pot leg: crouch to pick it up (finds.ts pocket 5; its line
   is the code's).
7. The toast: three butlers raise cups and wait for him to raise one too; he walks out before the toast and the three topple like
   dominoes into a bridge over a gap.
8. The grown-up's room: two pots, one trough, two baskets; tip them in the right order to lift him twice.
9. The Butler Captain (a bigger butler, not a boss): bows, pours, offers, bows; each phase leaves one gap; be rude in all three.
10. Exit: a door marked "Guests only"; he walks through it. About 2:15 quick.
   Taken: each obstacle is a joke the player plays; slapstick reactions. Left out: the suit, the gun, the whip, gross-out, space.
**c.** Walk, jump, ride rising air, step on a chair (never sit), crouch for the pin. Place: warm pots, the polite card, the tray, the
   doily; dusk lanterns lit. Beat: the comedy after the tender pouch scene. Dot: the happiest she is in World 5.
**d.** The only laugh stage. Unlike 5-2 (cakes as a race) and 5-9 (the table as a gauntlet): here the butlers are the puzzles and
   rudeness is the verb. No World 3 or 4 stage made the player laugh at the solution.
**e.** Have: w5Kit BUTLER (trayAt, stepButler: knock and touch), TEAPOT (potAt, inSteam, potFair), puzzleKit.ts teapot, trough,
   basket (5-M room 4), steam as rising air (zones.ts lift), CHAIR. New engine: walk-past knocks the tray (the butler's "rude" reaction
   from being passed mid-bow, no punch) S; the domino toast (three butlers fall into a bridge when he passes) S; the Captain's three
   phases S. Shown waits: a dew ring before each butler where he may stand and watch the bow come round (watching on bark is safe;
   waiting in front of the tray is not); if he stops at the tray, Dot: "Don't wait for him. Go." New art: the butler (bow, pour,
   offer, scandalised, faint: 4 states), the Captain, the trough and basket, the "Guests only" door, steam (painted puffs).
**f.** 2:15 quick. Butler 1 taught with no gap near; steam taught on flat ground. Easy: slower bows, longer gaps, the two-pot room
   one pot; the Captain one phase shorter. Touch only, both orientations. Nothing of Jim, Peter, Psy-Crow, the cow or the levels.

## 5-7 The Guests Who Sat: Castlevania: Symphony of the Night (51)
**a.** "The one where the garden floor turns to silk and you go back under it, hanging upside down."
**b.** Beats (Symphony's best thing, the place you knew turned over, lands at 6):
1. Twilight. A long garden of chairs, and in every chair a guest who sat long ago: a tapir, a toucan, a frog, wrapped in silk and
   snoring softly ("a very still chair", the code's line, made visible). Lovely, a little sad, not scary.
2. The top road: walk the garden left to right past the sitters, every rule once: a chair that tugs, a cake on a stump, a strand,
   a puff of steam. Dew rings between.
3. Remember it: a fountain, a statue of a heron, a gate with a bell. Landmarks the player will see again from below.
4. The garden's end: the floor ahead is silk, the whole lawn a web. No way on. Dot: "Pokey... it's all silk." (new, lead's call)
5. The way down: a root goes under the lawn's edge; he climbs down it and hangs under the garden.
6. The turn: he crosses back the way he came, UNDER the same garden, hanging and creeping along the roots (World 3's creep), the
   lawn above him seen from below: the chairs' legs, the guests' dangling feet, the fountain's pipe, the heron's roots. The best
   thing lands: the place you knew, from the other side.
7. Under-hazards: roots end (drop to the next and grab: a short fall to a catch), silk hanging down through the lawn (never touched),
   a beetle walking along a root toward him (wait on a bark knot, the ring, until it turns).
8. Rest: a hollow under the fountain, a flag, a heart.
9. The bell gate from below: its rope hangs down; Dot pulls it (her beak); the gate above swings open onto a path on the far side.
10. Up and out past the start, behind the garden; a last look at the sitters from a ridge. About 2:30 quick.
   Taken: the same place seen twice, the second time turned over. Left out: the castle, Dracula, levelling, the map's full flip, gore.
**c.** Walk, then hang and creep the whole second half (the sloth's own way); stillness is safe on bark knots under the garden.
   Place: twilight, the guests who sat, silk carpets. Beat: what happens to those who stop, shown kindly; it makes "don't sit" real
   before 5-8's hardest temptation. Dot is subdued, then brave at the bell.
**d.** The only World 5 stage whose verb is hanging, and the only one that is the same place twice. Unlike 3-2 (creep over prowlers
   in a cave) and 4-1 (one creep under a lip): here the creep is half a stage, under a place he just walked. Unlike 5-5's loop
   (a small mark loop), this is the whole stage folded.
**e.** Have: heroRope.ts (the rope creep under roots, 3-2's), the roof-root lay (ENG-ROOT), w5Kit SIT/CHAIR/CAKE/THREAD/TEAPOT,
   rope.ts, dotGuide. New engine: the two-layer garden (the top lawn as a solid ceiling over the under-root layer, drawn twice: from
   above and from below) M; root ends with a catch root under each (the climb-fall rule, 450 px at most) S. Shown waits: bark knots on
   the roots (the ring, drawn on the underside) where he waits for the beetle; if he hangs elsewhere and the beetle comes, Dot: "The
   knot! Hang on the knot." New art: the sitters (four wrapped guests, snoring 2 frames each); the lawn seen from below (chair legs,
   dangling feet, the fountain pipe); the silk lawn; the bell rope.
**f.** 2:30 quick (the hang counts as a climb: 20 s short, so the stage is laid at ~2:50). Taught: the creep first on a short root
   with a soft floor under it before the real under-crossing. Easy: roots wider apart in reach, the beetle slower; the creep stays.
   Touch only, both orientations; the under-layer and the lawn above both fit an upright screen. Nothing of Alucard, the castle or
   its rooms.

## 5-8 Don't Stop to Look: Super Mario Bros. Wonder (100)
**a.** "The one where the whole garden lights up like magic and you mustn't stop to look."
**b.** Beats (Wonder's best thing, the level turning into a surprise you play through, lands at 5):
1. Night falls early. Flicker's kin light the first steps: the path shows only in their light (5-M's room 5, Pokey's turn).
2. The dark path: steps glint (glintPiece.ts) ahead; dew rings are lit by fireflies. A slow, quiet climb.
3. The hidden note, in plain sight: a pink bell flower by the path, with a folded leaf (finds.ts w5_note, the code's words). The
   player who played 5-M knows whose blanket it was.
4. The clearing: in its middle the moonflower, closed. A dew ring before it. Stepping past the ring, the bud opens.
5. The wonder: the whole clearing changes for 40 s: the silk lights up into glowing paths in the air, blooms float up as platforms,
   petals rise like snow, the music swells, and the camera drifts back toward the flower as if it wants to stay. The wonder is the
   trap: stop on any bloom to look and the scent takes him (wrapped: back to the ring). Keep walking and the floating blooms carry him
   up and across. The best thing lands here.
6. Glowing silk paths: never touched (they are for looking); the way is the floating blooms between them.
7. The wonder ends: the blooms drift down, the dark comes back, and he is high on the far side.
8. Rest: a bark ledge, a flag, a heart. Silence.
9. The place she was caught: a trampled ring of grass, a dropped lantern stake (5-M's), and on the trunk the last carving:
   DON'T STOP TO LOOK. LOVE, M. No line from Pokey. Dot, after a long beat, quietly: nothing; she lands on his shoulder.
10. A second, smaller bloom on the way out (the grown-up's): another wonder for 15 s over a gap, harder blooms. Exit. About 2:20 quick.
   Taken: a mid-level transformation you play through. Left out: the elephant, the badges, the talking flowers' jokes, Mario.
**c.** Walk, jump, ride the floating blooms (they move like rising air: the leaf works between them). Place: night, moonflowers, silk
   lit. Beat: the world's emotional peak, where Meeca stopped. Dot is quiet the whole stage after the note.
**d.** The only stage that changes in the middle; the only one where beauty is the hazard. Unlike 4-6 (the eagle's wake is a lift
   you ride): here the lift is the temptation. Unlike 5-4's dusk (pressure from behind): the pull here is toward the thing.
**e.** Have: glintPiece.ts, lampPiece.ts (Dot/fireflies light the steps), patience/stillness for "stopped", ridePiece.ts (platforms
   on a beat: the floating blooms), w5Kit SHEET (admiring: lingering counts double), stagePanel.ts (not used: no panel in the wonder),
   finds. New engine: the wonder event (a stage event that swaps a set of platforms and the look for N seconds, then swaps back; the
   INSPIRED-BY fit row "a stage event piece") M; the camera's drift toward the bloom while he walks (camera lean) S. Shown waits: the
   dew ring before the bloom (the one place to stand and watch it open safely; standing there before stepping on is fine) and the bark
   ledge after; during the wonder, nothing is a safe stop except one ring at its middle. If he stops on a bloom, Dot: "Keep walking!
   Don't look." (new, lead's call) once. New art: the moonflower (closed, opening, open: painted), floating blooms, lit silk paths, the
   trampled place and the lantern stake, the night clearing backdrop.
**f.** 2:20 quick (two wonders, the climb). Taught: the floating bloom alone before the wonder (one bloom rises at beat 2's end).
   Easy: the wonder lasts longer, the blooms slower and wider, a stop takes longer to wrap him. Touch only, both orientations; the
   whole wonder reads upright (blooms rise into view, never from off screen). Nothing of Mario, the Flower Kingdom, its flowers' look.

## 5-9 All That Silk: Ghosts 'n Goblins (6)
**a.** "The one where you climb the Queen's tea table, and if the silk gets you, you've got a doily on your head."
**b.** Beats (Ghosts 'n Goblins' best thing, the hard, fair gauntlet you're proud to beat, with the first hit you can see, lands in 2 and 8-10):
1. Lanterns light one by one ahead of him: she is watching (R2's image). The garden rises to her table.
2. The first silk, taught: a low web at the path's edge; touch it and a doily lands on his head (comic; he wears it). Second touch
   with the doily on: a heart, and the doily goes. A cold drip removes the doily. The rule of this stage only, shown at once.
3. The table's foot: the table she set a week ago, seen at his height. A cup is a step, the saucer a ledge, the sugar bowl a block.
4. Every rule once, in a row: a chair that tugs, a cake on the path, a teapot's sweet steam, a strand to creep under, a silk sheet
   he must not linger in front of (admiring counts double, w5Kit SHEET).
5. The spoons: the only cold metal on a warm table: dew rings drawn on spoon bowls; the places to stand and breathe.
6. Rest: under the table, a flag, a heart, a ring.
7. The Queen's footmen: jumping spiders crouch (the tell) then rush along the tablecloth; wait on a spoon, then go.
8. The great climb: the cake stand's three tiers, the teapot's lid, the hanging napkins (silk: go round). Webs fill the gaps and part
   for a steady walk: walk into a web slowly and it parts; jump into it and it tangles (the round 3 agreement held: his hands never
   touch it; his body walks through at a walk). "He walks straight through." (the General's code line, storyMemories.ts)
9. The head of the table: the chair at the head, the one he never sits in, with its full cup. He walks past it.
10. The last stretch: everything at once, two footmen, two pots, three webs, a crumble saucer. The badge-of-honour moment. Then the
   doily she laid for him, and the scene: "Welcome, darling. Do stay awhile..." (the code's line). The Heartbloom petal: off the
   table, by a fern between two blossom trees near the shrine (finds.ts hint kept: "Slow down."): walk slowly past the fern (not stop)
   and it rustles. About 2:40 quick.
   Taken: the hard fair gauntlet, the armour lost on the first hit shown on the hero. Left out: the knight, the boxers, the demons,
   graveyards, the brutal difficulty beyond World 5's band, sending the player back to the start.
**c.** Every move: climb, creep, jump, glide (the last gap to the table's end), wait on spoons. Place: her garden at twilight, her
   table, all that silk. Beat: the arrival, a week late. Dot: "There's a doily, Pokey. Nothing good has ever had a doily." is the
   scene's (code's); in the stage she says nothing new, only flies to the spoons on struggle.
**d.** The hardest stage of World 5; the only one with a visible one-hit state. Unlike 5-7 (the sitters, a walk then a hang) and 5-6
   (the butlers' gags): no jokes to solve, a gauntlet to master. Unlike 4-9 (the turning spire) and 4-8 (floors with one keeper each):
   here every rule of the world comes at once.
**e.** Have: w5Kit (SIT, CHAIR, CAKE, TEAPOT, THREAD, SHEET, SPIDER5, the gate), lampPiece.ts (lanterns lit ahead), crumble, glide.ts,
   finds. New engine: the doily hit state (first silk touch gives a visible state, the second costs a heart; a drip clears it) S; the
   web that parts at a walk and tangles at a jump (speed test on contact; tangled = a short hold, the doily) S; lanterns that light
   ahead as he comes (lampPiece kin) S. Shown waits: dew rings on the spoons' bowls and at the rest; if he waits on the tablecloth or a
   cushion, Dot: "On the spoons. They're cold." (new, lead's call) and flies to the nearest. New art: the table at Pokey's height (cups,
   saucers, sugar bowl, cake-stand tiers, spoons, the head chair and its full cup), the doily on Pokey's head (a layer on his sprite),
   webs that part, lanterns, her garden backdrop at twilight.
**f.** 2:40 quick. Taught: the doily rule on a low web with nothing near (2); the parting web on a flat web before any jump needs it.
   Easy: the web parts at a jog too, footmen crouch longer, a heart by every flag; the gauntlet stays, softer. Normal: within World 5's
   band, World 5's top. Touch only, both orientations. Nothing of Arthur, his armour, the boxers, the demons, the graves or the music.

---

## The world from the player's chair
- A seven-year-old can say every stage's idea in one breath (the (a) lines), and every stage has one laugh or one "whoa": the yawn
  and the drip, the snoring coati, the boing of silk, the wave, the marks, the fainting butler, the dangling feet, the wonder, the doily.
- A grown-up has: the high road (5-1), winning the race (5-2), rooms 8-10 (5-3), the mix (5-4), the hard branch and the album (5-5),
  the two-pot room (5-6), the under-crossing (5-7), the second wonder (5-8), and 5-9 itself.
- Nine verbs: stroll, race, thread, keep pace, follow marks, be rude, hang, walk through wonder, master. No two neighbours alike.
- One shown mark for every wait in the whole world: the dew ring on bark. A child learns it in 5-1 and it means the same thing in 5-9.

## Sketch check (I looked at all nine at 390x844 before pushing)
Each shows its stage's key moment with labels on a light backing: 5-1 the drip and the bounce chair, 5-2 the coati asleep on the cake
stand and the vine he can't climb, 5-3 one silk room (still silk, swaying vine, the door ring), 5-4 the wave stopping at a bark ring,
5-5 her circle at a fork and the torn chair, 5-6 the butler and the tipped pot, 5-7 the crossing under the lawn, 5-8 the wonder's
floating blooms, 5-9 the doily and the spoons. Rough spots, named: they are shapes, not art; 5-7 shows the chair legs from below but
not the guests' dangling feet; 5-2's 'Shortcut' label sits close to Pokey on the vine. Rebuild: `python3 sketches.py && node shoot.mjs`.

Round 4 end: Sun Dec 20 13:54:20 EST 2026 (by `date`).
