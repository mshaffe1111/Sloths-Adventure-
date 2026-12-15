# DIRECT-42: 4-2 "First Glide" (The Falls), checkpoint (a), the plan. 9:33 PM ET 12-14. Base 0597afad6, branch t-direct-42.

Built from the toys ENG-42A proved: leafHarness 4-85 (step-off 260 / wider 360 / real gap 480, far side 60 lower, hollow 250 deep, vine 30 in),
backHarness 4-89 (the way back: shelves stepping 60 down westward, gaps about 400, misses land soft on the low road), sprayHarness 4-86
(basin 250 deep, spray top 140 over the high ledge), gustHarness 4-87 (chime 40 before a 1100 lane, GUST defaults), featherHarness 4-84.

Floors (y, Normal = Easy): LOW 1760 (the low road), the hollows' far sides 1820 / 1880 / 1940, the gust flat 1940; the high path, east to
west, H1 1100 (the vine top) / H2 1160 / H3 1220 / H4 1280 (each 60 down westward: ENG-42A Learned, the bots read it); TOP 760 (the top
of the falls, the exit's floor); the keepsake ledge 600 (the highest). World about 10,000 x 2300.

| # | beat | x (Normal) | what he does |
|---|---|---|---|
| 0 | the falls' west end | 0-900 | the TOP route's west end, the spray basin and the keepsake ledge stand over a rock mass; nothing he meets first |
| 1 | the low path | 900-1900, y 1760 | spawn x 1000. The kit's leaf lesson (LEAF_TEACH, the 4-85 words) at x 1120, a teach line: on screen long before the first step-off (about 9 s of walk) |
| 2 | the feather + panels | 1900-2900 | gap C above (H4 east end x 1900 .. H3 west end x 2300, 400 wide). The feather lets go as he passes x 1800 (in view both ways, never under the HUD), from over gap C's west lip (x 1900, y 1280-330) and lands on H3 (x 2390, y 1220): lying there for good, where he will launch later. 'falls.feather' at x 2520 on the low road (beside, under the feather, safe), 'falls.sovereign' at x 2800, a sky-tall cascade behind x 2900-3200 |
| 3 | the hollows (the leaf, taught) | 3300-5300 | Dot "I've got you." 220 before the step-off. A step-off 260 (x 3600, far 1820), a wider one 360 (x 4300, far 1880), a real gap 480 (x 5000, far 1940), each over a soft moss hollow 250 deep with a vine 30 in from the near wall (backOutStep). Gap B above at x 4000-4420 (H2..H3) |
| 4 | the first gust | 5500-7000, y 1940 | flat moss; a chime at x 5560, a tailwind lane 5600-6700 (GUST defaults: 1.4 s warn of chimes, 2.2 s gust); no gap; a flag at x 6900 |
| 5 | the rock end and the vine | 7000-8700 | gap A above at x 7600-8000 (H1..H2). The low road ends at rock at x 8700; a vine at x 8676 up 840 to H1 (the vine top) |
| 6 | the way back: the doors | 8700 -> 400, westward on the high path | H1 (x 8000-8700) -> gap A 400 (Dot's show once: from x 8080 on H1 to x 7510 on H2) -> H2 -> gap B 420 -> H3 (the feather lies at its west end) -> gap C 400 -> H4. Each miss lands soft on the low road and goes round by the vine (4-89's proven shape). A flag on H1, H2, H3. A heart by every flag |
| 7 | the grown-up's route (optional) | 250-750 | at H4's west end a basin (moss 250 deep, a fall from the sky into it, spray rising to 460, top 140 over the keepsake ledge): with the leaf held he rides it to the keepsake ledge (y 600): the keepsake w4_keepsake, then drifts east down onto TOP. A miss: the basin's vine back to H4 |
| 8 | the kids' way up and out along the top | 400 -> 9800 at y 760 | a vine from H4 (x 820) up to TOP. East along the top of the falls: two more doors (about 360, 60 down each) and the last gap (400) with a flag before it, and the exit at x 9700 with a flag before it |

The three gaps both settings: Normal 400 / 420 / 400 (the toy's 400); Easy 360 / 380 / 360 (narrower on the way back, landings wider by the same).
The hollows: Normal 260 / 360 / 480; Easy 240 / 340 / 460 (4-85's easier 20). Every Easy number is softer, never harder.

THE FENCE (my reading; please rule): a plain waist-high rock wall (80 tall, 60 wide, a block) on H1 at gap A's east lip. It keeps him
from walking off the edge at the vine top; Dot's show starts from it; he hops on it and launches: the fence is the launch. (Other
readings I tried, a fence at the low road's start or end, either block the way east or open a skip to the exit.)

Time: about 8000 px of low road, 8300 back, 9400 along the top, at 285 px/s = 91 s, plus the panels (4 lines), the show, three climbs,
the gust and the glides: my estimate 125-140 s quick. NOT enough margin on paper: I check castBots' quick tier the moment it is laid,
and lengthen the top route (one more door, wider shelves) until every run is over 2:00 and the quick median at or over 2:20.

The words: 'falls.feather' and 'falls.sovereign' by id; Dot's "I've got you." held in ONE place (the level's line const) and in
directLevel42.test.ts; LEAF_TEACH imported from leafHarness (the kit's own leaf lesson), not retyped. Stage row 4-2 keeps 'First Glide'
and its line, kind 'sprint' already. Old 4-2 hint rows: going dead as 3-8's / 3-9's.
Data moves: skills.ts glide requiredFromStage '4-7' -> '4-2' (moves 4-3, 4-6 in the lock); the keepsake: finds.ts FIND_STAGE_IN 4
keepsake 3 -> 2 (moves 4-3).

KEEPSAKE ART: CHECKED: the painted pink ribbon exists (src/assets/pickups/ribbon.webp, catalog B4:pickups/ribbon; items/ribbon.webp
for the card). It shows torn ends, NO knot. I build the beat with it; the lead rules whether a knot is needed (the lead paints).
