# Who of the cast is near a side edge, all story pages (1-1)
Asked by the lead after the nest of the Singing Storm. Measured on the painted pixels (edges.mjs, edges.py: the game's own drawing on a dev page, sharpness 2, four moments a page; the nest matched a real screenshot to 1 px), on story hash 7d646ee51f and, for the nest, f91db55226. Sizes: 360x800, 390x844, 412x915, 844x390, 667x375.
The most that is cut, css px at 360 / 390 / 412 wide; "-" is nothing nearer than 6 px. One picture may hold a tail, a cape or a wall with the figure.

| scene (pages from 0) | who | 360 | 390 | 412 | what is cut |
|---|---|---|---|---|---|
| prologue 34-44 | the General | 97 | 67 | 48 | his arm and cape; no room on the other side |
| prologue 43, 52 | Meeca; Pokey | 9; 5 | - | - | an arm; as the picture moves |
| 1-10 before 1, 4; after 1, 4 | Venom Fang | 16; 26 | -; 4 left | - | coil; tail |
| World 2 arrival 4-10 | the town crier | 11 | 0 | - | an arm |
| 2-10 before 0-4; after 1, 3 | Crocus Rex | 68; 7 | 61; - | 61; - | back and tail |
| World 3 arrival 10 | the dark shape | 29 | 29 | 29 | only the eyes are seen |
| 3-10 before, after | Shadow Prowler | 2 | - | - | tail |
| The Horn 4-14 | Shadow Prowler | 57 | 42 | 30 | tail and hind leg |
| The Map | the General; Pell | 4; 1 left | 4; 1 left | 4; 1 left | cape; an arm |
| 4-10 before; after | Sky Sovereign | 64; 65 | 34; 35 | 14; 15 | wing; tail and nest |
| Grandma's Garden 10 | Grandma | 3 | - | - | an arm |
| 5-10 before; after | Tarantula Queen | 37; 40 | 7; 10 | - | legs |
| Tea with the Queen 11-14 | Pokey | 22 | 22 | 2 | his back, as the camera goes to the empty chair |
| 6-10 before; after | Marsh Reaver | 51; 34 | 21; 4 | 1; - | rings on the water; the fruit, the raft |
| World 7 arrival 6 | the Golem's shape | 30 | 33 | 34 | his shoulder |
| 7-10 after | the Golem | 52 | 22 | 2 | his stones (a giant, by ruling) |
| World 8 arrival 2 | the Monarch's shape | 36 | 11 | - | a wing |
| The Lieutenant 0-14 | Pell; Pokey (3) | 9; 14 | 10; - | 10; - | his side; Pokey's as the picture moves |
| World 9 halfway 0, 4 | Pell | 6 | 4 | 1 left | his side |
| 9-10 after 1 | Magma Drake | 14 | - | - | tail |
| The Open Gates 26-30 | small ones on the walls | 12 | 13 | 5 | the outermost on each side |
| The Blessing | Grandpa | 3 | - | - | an arm |
| 10-10 before | the General | 71 | 41 | 21 | club and cape |
| 10-10 after 0-3 | the General, lying | 35% | 28% | 23% | his legs and the broken wall (also 21 px at 667x375) |
| the ending 0-5 | the same | | | | the same painting |
| the ending 6-14 | the ten in a row | 38 | 19 | 36 | the General's cape, the snake's back; the row fills the width |
| the ending 15-18, 83-92 | the General, Pell, Grandpa, the Drake | 2-8 | 2-9 | 4-9 | cape, side, arm, tail |
Sideways (844x390, 667x375) the story pages cut nobody but: the General's and the Drake's dark shapes in the prologue and World 9 arrival, Crocus Rex's tail at 667 (17), the General lying at 667 (21), Pell at 667 (5), and 8 to 40 px of four other dark shapes (World 2, 3, 5 and 7 arrivals).
NO FACE is over a side edge on any page at any of the five sizes (the boxes of storyFaces.ts).

## Why a narrow phone cuts more, and the rule for the next release (upright-rule.patch, NOT in the game)
The zoom is capped by canvas pixels, and a narrower phone has fewer: at 360 wide the camera comes to 1.2, at 412 to 1.05. The patch lets every upright phone show a picture as the 412 wide one does today (that one does not change). With it, at 360 and 390, nothing is cut of: Venom Fang, the Queen, the otter's fruit, the crier, Meeca, the Golem's stones but 2 px; the Horn 26, 4-10 12 to 13, 10-10 before 18.
Tried: 243 story, level and small-sheet tests pass with it, the 18 talks looked at in the built game at 360. It moves every upright page on phones under 412 wide, so all upright pictures want looking at again.
