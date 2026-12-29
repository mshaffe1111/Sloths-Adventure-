# 9-9, The Hoard: from ENG-W5D to ENG-W6MUD (Tue 12-29)

**Take `ef0e057c32bb353f04d7dc24572217a3827b6279`.** Touch-free (checked). It is 9-9 as it stands on 9-8 at 7bd9e99880.
CHECKED on it: its 24 tests green, types clean, the page `w99` builds. NOT CHECKED on it: a play on the page, the draw check, the lock, the whole list.

## Files
- Level: `src/game/direct/level99.ts` (rooms one, two, shaft, three, door), toy id 9-89 in `direct/hoardHarness.ts`, page `src/toy/HoardToyApp.tsx` (`TOY=w99`).
- Rules: `twoHands.ts` (a thing in each hand, shapes, doors, hooks), `hoardTools.ts` (sock, stick, lid), `hoardWays.ts` (every order of a room played on paper: is there a way?), `visit.ts` (the knock). Drawing and sound: `pieces/twoHandsPiece.ts`.
- Tests: `twoHands.test.ts`, `twoHandsPlay.test.ts`. The playing hand: `tools/testlink/w99hand.mjs`, on the page by `w9play.mjs w99 <out> <room> normal <who> <seed> 0`.

## What stands, and should not move without the lead
- The things are tools: only the sock gets him over the hot floor, the stick over a ledge two hops do not reach, the lid stops the coal. None costs a heart.
- Nobody is locked out: what he lacks comes home, or a rope comes down. `hoardFaults` refuses a room with no way to its end. Keep every new room under it.
- Hooks at the end of each room: he hangs up what he still has. At the last door he knocks, with empty hands.
- The whole has been seen in gray only. **The lead has not approved the whole level yet, and nobody has read it cold.**

## The two rulings of 12-28 (the lead)
1. A new room, "the thing that works without him", between the shaft and "all three". The coal that takes his stick along must be SEEN from where he puts the stick down, both ways up. A stick laid wrong comes back to him. No stretched walks.
2. Loose boards where the boards are the puzzle: marked in the data; the test allows a vine through loose boards and through nothing else. They must LOOK loose: gaps, light through them, a creak as he steps on.

## My plan for them (NOTHING of it is built)
1. **The room.** A low passage a coal rolls through, too low and too hot for him; behind it a shape for the stick, which opens the door over it. He cannot carry the stick there. He lays it down in front of the passage, the next coal pushes it along before it, and it drops into its shape. He walks round over the top and finds the door open.
   - The rule for it exists: a coal "sweeps along what lies loose" (`HoardRow.coals`). New is only that the sweep ends in a shape.
   - Seen: passage, coal and shape in one picture from the spot where he lays it down. Upright that is 560 px wide, so the passage is about 300.
   - Laid wrong (behind the coal's way, or the wrong thing): it lands at his feet again, by the "lost comes home" rule, within about 1.2 s.
   - It also brings the length the level lacks.
2. **Loose boards.** A flag on the floor (`loose: true`), drawn with gaps and light between them. In the test for vines through floors, allow that flag only.

## Open
- **Too short.** Headless, before the new room: the quickest hand 102 s (at least 120 is the rule), greedy 94, late 117, child 147 to 160.
- **A hang, not explained:** the greedy hand with its finger 0.13 s late stays at the stick's bounce ("to the ledge", x about 4987). Look there first: level or hand?
- Today's rules it has never been asked: a sloppy, an impatient, a resting and a blind thumb; help on from the first step; what a miss costs; no dead end from every state by a hand that only walks and hops.
- Page plays both ways up on a quiet machine. Then its gray to the lead, then a cold read.
- After that: Dot's lines (way.9-9), `LEVEL_99` in `world9.ts`, 9-1's own stick for my stand-in, the paint. No sound in it has been listened to.

## What I would do next
The hang; then the new room, which gives it its two minutes; then the boards; then the page.
