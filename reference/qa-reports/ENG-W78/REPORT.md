# 7-8's tower: what its level needs (ENG-W78, on ENG-W6MUD's tower), Wed 12-23

Newest: 5e27c8f213ead405cbcfa6746018dda2352cd2d2, `w78.bundle` (branch local-w7ways, on World 7's base 8c634cfbe). Toy 7-43 (`?fixture=foot`). Pictures: `foot-upright.webp`, `foot-sideways.webp`.

**Worst first.** No person has played it. Who stands at the foot and watches instead of climbing has a still thumb for up to 6.0 s sideways on Easy; who climbs, 4.3 s at most (a child on Easy, waiting for his friend to wake). The rows of 7-5 and 7-8 must each say one word for the thanks to count (below).

## 1. A knock at the foot of a small climb, the stone out at its end: `climb: true` on a stone
The lead: "the breath in which the friend works is a climb of Pokey's". It comes a breath after the knock, as ever; not before it is in the picture (1.5 s later at the latest); as long as he is on the climb it stays, however slow he is; at the foot its 4 s run on. Held sideways the picture opens so that he sees it.
**The storey 400 high** (DIRECT-68's shape): ledges at 80 and 150, the stone's top at 275, the floor at 400. Every hand gets up, no falls; who climbs at once stands 0 to 0.8 s for the stone. **Nobody gets up without it:** 60 hands of 40 s a setting that never got a stone stood no higher than 150.
**His friend beside the stone he pushes:** his floors lie BETWEEN Pokey's (240, then 400 where they meet). Rows only.
## 2. His friend asleep at the foot: `asleep: true` on the row, `foot: true` on a change of sides
He sleeps standing at his own low door. A knock on him or on the wall: a breath, his eyes, 0.8 s for a look, and he goes in by himself; it shuts behind him, and the worn spot is on it. To Pokey it is shut from the start. Without `asleep` he goes as soon as Pokey has come. What he was asked for meanwhile is kept. Moment: `ways:<id>:awake`.
His floor may take him up from the foot by itself: `foot: 'up'` (DIRECT-56's ask).
## 3. Put back at a flag: `rests: [{ floor, at }]` (DIRECT-68's patch, taken in)
His friend stands awake at that flag's place; the stones under it are out, the faces done, the windows shut.
## 4. Storey 9 (DIRECT-68's harness, toy 7-158)
Plays on this base as they counted it: tries lost on Normal 1.0 / 0 / 0.4 / 4.6 (rush, sure, ordinary, child), on Easy 1.0 / 0 / 0 / 0.1. A fall from over 120 px costs the climb back and one heart on Normal, none on Easy (`missFloors`). The heart under it (`hearts`) stays while he is whole and comes once a run: not again after a fall, nor after a lost life. PROVEN by a test; no code needed.
**Too hard for a child, and cured** (the lead, 10:12 PM: 2 hearts or less for a child, the ordinary hand to go on missing): the heart under it comes again after every second fall that cost him one; one earned while the last still lies there is kept for him (`missFloors: [{ ..., heart: { x, every: 2 } }]`). DIRECT-68's hands, taught to fetch it, 100 goes each on Normal:

| | tries lost | hearts it costs in the end | runs out of hearts |
|---|---|---|---|
| sure | 0 | 0 | 0 of 100 |
| ordinary | 0.67 | 0.4 | 0 |
| child, before (one heart, once) | 4.2 | 3.1 | 24 |
| child, now | 4.2 | **2.0** (one in ten pays 3 or more) | 1 |

Tried and left: the second tile 0.15 s longer. A child paid 2.2, but the ordinary hand never missed again (0.67 to 0). (DIRECT-68's 4.0 was a child who fetches no heart at all.)
## 6. His friend remembers (the lead, 10:12 PM; settled with DIRECT-63)
`keeps: true` on the sentry in 7-5, `asleep: 'unthanked'` on the tower's row in 7-8. Whoever stayed beside him till the moss was up finds him awake at his door, on his feet, looking for Pokey, and he goes in with no knock. Everybody else finds him there asleep. It counts at once and nothing takes it back. Kept as `sloth_w7_thanked` (`friendThanked.ts`): in the save file, gone with a new game.
## 5. The top: `ends: { stand, near, door: { x, edge } }` and `endsSelf: true` on the level
Picture: `top-upright.webp`. Side by side he looks down over the edge once (1.1 s, his thumbs held), turns, and his friend looks at him; as the breath is over the moss goes up and his thumbs are his again; half a second later the door goes in, and the level is over as he walks into it. From the first look to the end 3.2 to 4.0 s. Nobody says a word. Moment: `ways:<id>:door`. The door is a gray slab: it wants paint.
## 7. "You first" (DIRECT-56's asks, 10:13 PM)
Picture: `you-first.webp`. Knocked for from a floor he is not on yet, his friend looks up to where he is wanted and waves, and the face that would send him there stirs, till Pokey treads on it; held upright that face comes into the picture. Moment for a line: `ways:<id>:first:<face>`. As soon as Pokey knocks he looks to where it came from, down or up. Knocked awake at the WALL at the foot he skips most of his look and hurries in, that once: whoever climbs at once has under 3.9 s to stand up there, on Easy too, by the rule.
## Found on the way
The tower broke the draw check: nine gradients a frame, two allowed. Its glows are painted once now: one.

CHECKED: 32 tests of the tower and the foot; planted faults red but two (one changes nothing to be seen, one is only a number moved); lock 3264 of 3264 against World 7's newest base, draw check PASS (7-96, 7-43, 7-158, 7-95), the first on every hash, last on b0278e53c with 7-43, 7-158 and 7-75; the newest differs from that in tests only. The base's own ten changed stages (5-8, 6-1 to 6-9) build the same with the join as without.
