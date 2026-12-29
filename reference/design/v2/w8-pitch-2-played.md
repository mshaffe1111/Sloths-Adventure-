# World 8, played by W8-PITCH-2 (12-24 and 12-25)

The player on the sofa: gray toys, played by real touches from a script. Not a phone, not a real thumb, no sound heard.
**A yes counts only for its hash.** Where it says "by hand", Pokey was set down there and not played there.

| Level | Hash | Word | Still open |
|---|---|---|---|
| 8-2 "Night Blooms", the whole level, gray | 5c6d893e3 (t-direct-65) | YES | the bed at x 13125: thrown while he runs, he drops into the gap; the tree has one pair of turns too many; the door cuts the last joke short; Easy played upright only |
| 8-2 whole, in paint | fda4e9b2f (t-direct-65) | YES | the mango before the trunk teaches nothing (the tapir eats it by itself); a whole play in real time in paint and Easy not done |
| 8-2 in paint, without the mountain | a4fd3bd15 | hops YES, painting NOT YET | dark square patches in the rock, gone in fda4e9b2f |
| 8-4 the lights | 3a2fd39d9 (t-direct-68) | YES | the last picture is empty for about 3 s upright: it goes straight to the bed while the road stays low; Easy not played |
| 8-6 the flight, painted | 3163eb0d8 (t-eng-swim) | YES (last valleys only; whole flights on a6e13ae6e) | sideways the deep valleys' floor comes into the picture late; the peek after a light bump never seen |
| 8-7 the tree | 10b4ee2a1 | YES | the ground (2d58c4046) not yet, the bridge as a door (1784c40dc) left out, the joined version never played |
| 8-9 the wood | 87ae2d567 | YES (sideways, Easy) | the first tap (7598e3567) went to W8-PITCH-1 |

## 8-6, whole flight, live and Normal unless the row says otherwise

| Hash | Thumb late | Upright | Sideways |
|---|---|---|---|
| 4bc51e8cd | 100 to 260 ms | 115 s, 3 lost | 109 s, 2 lost |
| 4bc51e8cd | 220 to 380 ms | 183 s, 16 lost | 191 s, 21 lost |
| 44a371fdd | 100 to 260 ms | 167 s, 6 lost | 146 s, 4 lost |
| 44a371fdd | 220 to 380 ms | 284 s, 37 lost | 316 s, 42 lost |
| a6e13ae6e, clock held | 100 to 260 ms | 158 s, 2 lost | 157 s, 1 lost |
| a6e13ae6e, clock held | 220 to 380 ms | 225 s, 15 lost | 209 s, 10 lost |
| a6e13ae6e, Easy, held | 100 to 260 ms | 151 s, 0 lost | 141 s, 0 lost |
| a6e13ae6e, Easy, held | 220 to 380 ms | 168 s, 3 lost | 164 s, 2 lost |

## 8-2, whole level, live, 5c6d893e3

| Hand | Way up | Time | Falls |
|---|---|---|---|
| ordinary, Normal | upright | 211 s | 0 |
| ordinary, Normal | sideways | 218 s | 1 |
| slow (600 to 1000 ms), Normal | sideways | 276 s | 0, thrown twice |
| ordinary, Easy | upright | 201 s | 0 |

a4fd3bd15 to the mountain's flower, clock held, Normal: 165 s upright, 165 s sideways, 0 falls.
fda4e9b2f through the door, clock held, Normal: about 181 s upright, 176 s sideways, 0 falls.
No fall costs a heart. The one cold play (96b9ee437, upright) took about 417 s, with detours.

## What I learned about my own hand (look here before you blame the game)
- A flick must be fast: 70 px in 30 ms. At 60 px in 60 ms the game often counts it only when the finger lifts, and the second hop comes too late.
- A thumb lifted in the air keeps his speed. To reach a ledge close by: walk under it, hop straight up.
- A finger that lies completely still sends nothing. Move it 3 px to be like a real one.
- A thumb that is late by exactly the same time every try loses at the same place for ever. Use a spread.
- An open menu swallows the touches at its place.
- Look at the BUILT page, not only at numbers: in 4bc51e8cd his leaf was invisible, because the toy's picture list did not name its folder, and four whole flights did not notice.

- Several painted pages open at once make live touches arrive 1 to 4 s late: fly one at a time, or hold the clock and say so.
- Something set down by hand must be moved whole: the tapir's drawing without its solid left Pokey standing on air.

## The hands: `tools/testlink/hands/`
They work with `handplay.mjs` (one page per port) and expect to lie in `/tmp/hands`, with `handplay.mjs` beside them. Copied from my workshop after the session; not run again from there.
- `open3.sh <toy> <port> <out> [--wide]` opens a page built in `/home/user/play-<toy>`; `p.sh <port> <height> "moves"` sends moves; `g2.py` lays pictures side by side.
- `fly6.py <port> live 40 200 <late ms> <secs>` flies 8-6 (the lateness spreads 80 ms to either side); `dive.py <port> <crest>/<px past the edge>/<px over the bottom>` one valley.
- `d.py <port> <out> <name> cmds…` plays 8-2 (runs, hops, flowers); `hill4.py <port>` climbs its giant.
- `fly7.py <port> held|live 40 200 <late ms> <secs>` flies the painted 8-6. `pol.py <port> <out> <secs> <stop x>` plays 8-2 from wherever he stands, one rule per ledge (`rules.py`, fits fda4e9b2f; the word `held` at the end holds the clock, better for painted pages); `hill6.py <port> <out> held|live` then climbs the giant; `wander.py`, same arguments as `pol.py`, makes random moves to look for traps.

## S-1, round one, gray: "One bite at a time" (built and played Sat 12-26, by W8-PITCH-2)
- **Runs on** World 8's tree 9b9836c47 (a piece's own tap, `takesTap`, is only there; not on 4f4881911, not on t-eng-w6herd at cf51b5172). On this branch the files lie ready, but taps do nothing.
  `git checkout 9b9836c47`, then `git checkout t-w8-pitch-2 -- src/game/thornHedge.ts src/game/thornHedge.test.ts src/game/thornHedgeSound.ts src/game/direct/thornHedgeHarness.ts src/game/pieces/thornHedgePiece.ts src/toy/ThornHedgeToyApp.tsx tools/testlink/vite.thornhedge.config.ts`, then `npx vite build -c tools/testlink/vite.thornhedge.config.ts`.
- **Picture:** `pics/s1-hedge-gray.jpg` (a bite; the red through his hole; safe at the old roots; below, the same sideways).
- **Found by playing, and cured:** who never ran was the quickest (4.8 s, no heart). Now thorns stand up in the hole while the eyes are red, and no bite takes. And two bites deep a tap was a punch in the air: now a tap takes him a step in.
- **Hands (stepped clock, script):** careful 12.5 s, no heart; 0.7 s late 15.3 s, no heart; never runs 9.3 s, two hearts; struck once and then runs 11.9 s, no heart; Easy, never runs 12.8 s, no heart. Live, both ways up: about 13 s, no heart.
- **Open:** a bite comes 0.2 to 0.27 s after the finger goes down (the game waits to see that it is no flick); nobody has heard the crunch; the round is short; no child and no real thumb yet.
- **S-1's list, for when the new S-1 is built:** (1) lines 5 to 7 (journal, the two tips) go in with it, never before; (2) after the fight, while he says "Tell her an old sloth is listening", the picture is still the snarling one with red eyes and the club up: ART-W6 calms his face from our own paint, $0 (the lead, 12-26 3:27 PM).

## 2-10, the Ferry, round one in gray (t-direct-64 at bc3a8f93c): THE IDEA YES, THE BITE NOT YET (played Sat 12-26)
By touch, stepped clock, Normal, both ways up; picture `pics/ferry-played.jpg`. Not played: Easy, real time, sound, a real thumb.
- **YES:** the back answers at the first step; the open mouth by itself says "away from there"; about 3 s from the tell to the teeth for who only stands; upright the teeth stay in the picture through the tip; the head going up and snapping at air is funny.
- **WORST: the bite does not look like one.** The mouth opens out over the water, away from him. He slides on to the TOP of the head, stands on the shut snout, and loses a heart (upper right). The head has to turn back over the shoulder with the tell, the mouth open towards him, so he slides IN and is spat out.
- **After a bite** he is thrown to the tail, and 2.7 s after the bite the tail throws him off again, with no thumb down: "the tail is safe" is taken back at once. Let the bite throw him to the middle.

## S-1, rounds one and two (Sat 12-26, 3:55 PM)
All of it in `s1-hedge.md`. It stands on the guardians' tree 31740772c as one commit, 4c794b9fb31d964e2a4f211a5473c96b9b2dbddb: check THAT out to play it. The tip of this branch only carries papers and a merge nobody has run whole: never ship or build on it. (What is said above about round one's tree 9b9836c47 is past.)

## 2-10, the Ferry, whole in gray (t-direct-64 at 564869150), played Tue 12-29 before reading its notes
By touch, stepped clock, Normal. Rounds two and three; round one not again. Not played: Easy, real time, sound, a real thumb. Pictures `pics/ferry-2-close.jpg`, `pics/ferry-3-level.jpg`.
- **The bite: YES, cured.** He turns his head back, Pokey is gone in the jaws, "Ptoo! Still fur."
- **Round two, does close make the bite bigger? Seen: YES** (the mouth opens twice as wide, he flies to the liana: the best moment of it). **Learned: not sure.** The first great bite comes at 12 s and the next 10 to 11 s later, with two plain tips between that earn nothing. And "Come closer" comes first while the next bite is a plain one that swallows whoever obeys.
- **Round three: FUN once understood, but a stranger does not get in.** Who stands still sees nothing for 20 s: one villager hidden behind Pokey, no wave. Going to the other side it is charming, three hats aboard. That a wave wants him level is not to be seen before the heart is gone.
