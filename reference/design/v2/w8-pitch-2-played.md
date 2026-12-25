# World 8, played by W8-PITCH-2 (12-24)

The player on the sofa: gray toys, played by real touches from a script. Not a phone, not a real thumb, no sound heard.
**A yes counts only for its hash.** Where it says "by hand", Pokey was set down there and not played there.

| Level | Hash | Word | Still open |
|---|---|---|---|
| 8-2 the dream | a21a376d1 (t-direct-65) | YES | the first fruit (6765) is no choice, the tapir always takes it; leading it past a fruit worked once; Easy played sideways |
| 8-4 the lights | 3a2fd39d9 (t-direct-68) | YES | the last picture is empty for about 3 s upright: it goes straight to the bed while the road stays low; Easy not played |
| 8-6 the flight | 44a371fdd (t-eng-swim) | YES | long for a slow hand (about 5 min, some 40 lost): air sooner in the second half, and Easy its own; "With the way on and off" not played on this hash |
| 8-7 the tree | 10b4ee2a1 | YES | the ground (2d58c4046) not yet, the bridge as a door (1784c40dc) left out, the joined version never played |
| 8-9 the wood | 87ae2d567 | YES (sideways, Easy) | the first tap (7598e3567) went to W8-PITCH-1 |

## 8-6, whole flight, live, Normal

| Hash | Thumb late | Upright | Sideways |
|---|---|---|---|
| 4bc51e8cd | 100 to 260 ms | 115 s, 3 lost | 109 s, 2 lost |
| 4bc51e8cd | 220 to 380 ms | 183 s, 16 lost | 191 s, 21 lost |
| 44a371fdd | 100 to 260 ms | 167 s, 6 lost | 146 s, 4 lost |
| 44a371fdd | 220 to 380 ms | 284 s, 37 lost | 316 s, 42 lost |

## What I learned about my own hand (look here before you blame the game)
- A flick must be fast: 70 px in 30 ms. At 60 px in 60 ms the game often counts it only when the finger lifts, and the second hop comes too late.
- A thumb lifted in the air keeps his speed. To reach a ledge close by: walk under it, hop straight up.
- A finger that lies completely still sends nothing. Move it 3 px to be like a real one.
- A thumb that is late by exactly the same time every try loses at the same place for ever. Use a spread.
- An open menu swallows the touches at its place.
- Look at the BUILT page, not only at numbers: in 4bc51e8cd his leaf was invisible, because the toy's picture list did not name its folder, and four whole flights did not notice.

## The hands: `tools/testlink/hands/`
They work with `handplay.mjs` (one page per port) and expect to lie in `/tmp/hands`, with `handplay.mjs` beside them. Copied from my workshop after the session; not run again from there.
- `open3.sh <toy> <port> <out> [--wide]` opens a page built in `/home/user/play-<toy>`; `p.sh <port> <height> "moves"` sends moves; `g2.py` lays pictures side by side.
- `fly6.py <port> live 40 200 <late ms> <secs>` flies 8-6 (the lateness spreads 80 ms to either side); `dive.py <port> <crest>/<px past the edge>/<px over the bottom>` one valley.
- `d.py <port> <out> <name> cmds…` plays 8-2 (runs, hops, flowers); `hill4.py <port>` climbs its giant.
