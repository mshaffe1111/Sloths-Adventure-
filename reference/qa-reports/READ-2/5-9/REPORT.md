# Cold read of 5-9 "Table for One" (READ-2)

t-direct-59 at e464ae72e, 12-23, 10:10 to 10:22 AM ET. Read before opening the builder's report. (The branch
has since moved to e9d030ac; that commit is not read.) Four plays on the real page at phone size, a still about
every half second (kid Normal upright, child Normal sideways, child Easy upright, kid Easy sideways), then 20 plays without pictures (kid and
child, Normal and Easy, five seeds each). All 24 reached the door. No heart and no life lost in any.

## Finds, worst first

1. **The last scene reads as being thrown back down.** x 6335 on. Stills 1a, 1b.
   - No misses (kid Easy sideways, 158 to 168 s): he reaches the table with his name, and is cut back to the room he has just climbed. It plays
     itself for 9 s, his thumbs dead, and no word says why. About 5 s of it is Pokey standing on a ledge (x 6517).
   - With misses (kid Normal upright, 195.7 to 201.5 s): Pokey's "It's been waiting a while." sits on the card over the whole scene. Dot's "Look at
     them all. Look at you." comes up at 200.4 s, a second before it ends. The other Pokeys are as solid as he is, and the bar at the top drops back.
   - A child: "I got to the top and it put me back. Why can't I move? Which one is me?"
2. **He stands still for about a third of the level.** Stands over 5 s add up to 26 to 37% of a Normal play and 23 to 36% of an Easy one.
   Mean and longest, 10 plays a setting. Still 2.
   - Normal: lilies x 5117 11.0 (14.4) s, last room x 6380 12.2 (12.4) s, lily x 2250 10.6 (10.9) s, lantern ledge x 5767 9.4 (10.5) s, stump x 2600 8.7 s.
   - Easy: last room x 6380 14.8 (15.0) s, then its ledge x 6530 9.6 (11.6) s; stump x 2600 11.3 s; first leaves x 2250 9.2 s.
   - A child: "Is it broken? Nothing is coming." The bots watch a whole turn before they go, so this is the careful child, not the bold one.
3. **The two flower rooms teach opposite rules, with no word between them.** Still 3. At x 2600 (39 to 47 s) the stump is there while the flower is
   SHUT and goes when it opens. At x 2250 one floor up (70 to 81 s) the lily is there only while the flower is OPEN. "The flower's breathing. Walk
   with it." came up in both child plays and in neither kid play. Normal, upright and sideways (on Easy that second room has a stump).
   A child: "Open means wait. No, open means go?"
4. **Dot's card lands on top of him.** x 1559, 60.0 s, kid Normal upright. Still 4. "Soft makes you sleepy" slides down as he jumps off the trunk:
   it covers his head and the door he is running to. A child: "Where did I go?" (Child Easy upright, 91.2 s, same place: just above him, clear.)
5. **The table's note is gone before it can be read.** x 371, 6.4 s (child Normal) and 3.1 s (kid Easy), both sideways. Still 5, right-hand pictures. "Seating. Cakes. Silk.
   Tea. The view." shows about a second, touching Dot's first card. In neither upright play did a still catch it at all.
6. **A leaf's string runs down the front of the hanging stump.** Last room, x 6440, 156 to 178 s, upright (small). Still 6. A child: "Is the stump on
   that string?"

## Weighed, not finds

- **For the lead, not 5-9's: the level can open on bare sky with no forest.** All four page plays, about 1 s in the first 3 (still 5, bottom left), on the
  dev page. On the built page:
  clean with the machine free (one load); bare in one of the two busy loads a still caught; at a quarter of the speed one still of 5-9 and one of
  5-6 was bare (one load each). So it is the start of a level on a slow phone, not this level.
- Nothing here takes a heart. Two kid Normal plays of 5-6 lost 3 and 4. Missing a room costs only that room, and the kid bot missed up to 7 times, so it is not empty.
- "Miss one and it's back to its door." is said in the chair room, where there is nothing to miss yet.
- The turn at x 3600 (a wall, and the way on back up to the left): the slow child looked about for 5 s, the petals then led.
- "Slide down and creep under the cloth": the bots hop the table. A child may too; nothing goes wrong.

## Clear

The doors (lit orchid: next; web: done; dark: later) say where to go at a glance in every room. The leaves read as a tune and the yellow says hurry.
Butlers, cookies, chair back: seen coming every time. No rescue, no loop, no page error. Hearts, flags and petals stand clear.

## How far to trust it

Bots, not children: they never tap the screen to skip the scene (a tap ends it), and they watch a full turn before a hop. I looked at the two Normal plays
at about one still a second and the two Easy ones at one every 1.5 s, start to door: not all 1,447 stills. Harder than 5-8? Not judged: I read only 5-9.
Tools: ../tools (pagebot-film.mjs, plays.ts, start.cjs). Every play's lines: plays/.
