# S-1, THORNBARK, "One bite at a time": all three rounds and the end, in gray (W8-PITCH-2, Tue 12-29)
**Play it:** `python3 tools/testlink/build.py --toy thorns`; the page is `tools/testlink/dist-toy-thorns/index.html`. Menu: each round alone, Normal or Easy. Pictures: `pics/s1-three-rounds.jpg`, `pics/s1-freed.jpg`.
**Files:** the rules `src/game/thornHedge.ts` (one, two) and `thornLash.ts` (three); what they do to Pokey `thornbarkRoom.ts`; the picture `thornbarkArt.ts`; row, words, hand `direct/thornHedgeHarness.ts`; tests `thornHedge.test.ts`. On the guardians' base (t-eng-w6herd 411d4ee24) and main 4b212821e.

## The three rounds
1. **Bite, and run.** Four bites, red eyes, "Run.", and the old roots glow warm. The arm comes out through his own hole, as high as the hole. Whoever is struck is carried back to the roots and the hole closes by one bite; struck again at once, by two; and then by all he had bitten. Through: Thornbark opens his eyes and looks at him, 1.7 s, before anything else happens. Then it all grows shut and puts him out.
2. **It grows back.** The arm pulls its own hole shut behind it: 2, 2, 2, 1, 1, 1 bites, then no more, and the hedge pales to straw. It takes the deepest hole: a high one sends it over his head, and he eats on below.
3. **Behind me.** The thorns let go of Thornbark, grow over the old roots and go for Pokey. Red runs along the whole floor; Thornbark's arm comes down, the red stops at it, and so does the thorn. It hangs in his arm: two bites. Three alone, then three in pairs (one more bite, or back behind the arm?), then the stump, which only backs away: six bites.
- **The end:** "One is left. In my paw." Pokey walks over, pulls, *plop*, goes over backwards with it, and Thornbark shuts his eyes and hums three notes. If Pokey stands still at the roots in rounds one or two, he hums two and breaks off; the third time three.
- **A lost life:** rounds one and two keep the holes, round three begins again. **Easy:** no heart, longer red, less closing, and after 6 misses or a minute it is given.

## Words (the lead says yes or no)
From the page and the story: "Nibble! Then back to the roots!", "Run.". MINE: "That was not me." · "Red eyes? Back to the roots!" · "It grows back. So come back." · "Bite high! The arm takes the deepest hole." · "They want you now. Get behind me." · "It's stuck! Bite it!" · "Behind his arm! Then bite the thorn!" · "That's all of it! Eat it up!" · "One is left. In my paw." · the card "FREE AT LAST · THORNBARK".

## Still gray, for ART-W6 (all drawn in `thornbarkArt.ts`, sizes in world px, Pokey about 72 high)
| What | Size | What it has to do |
|---|---|---|
| Thornbark sitting | about 230 wide, 300 high | faces left; four faces: asleep or resting (eyes shut), red eyes, awake and looking at Pokey (his eyes follow), content (eyes shut, a small smile). Head as its own part: it bends down to him. The painted one stands, snarls in every frame and faces right |
| His arm, long | up to 270 long, 88 high | shot out straight, three claws, thorns wound round it; also as one claw, thin |
| His arm as a shield | from the shoulder to the floor, 90 to 320 away, about 45 thick | no thorns on it; the hand flat on the floor; must bend, for it lands in six places |
| His paw, open | about 80 x 40 | lies on the floor, one thorn in it |
| The hedge | 154 wide, 484 high, in bites of 22 x 44 | leaves in three greens and in straw; thorns on its near side; the edge with tooth marks; thorns that stand up in a bitten place; one nibbled corner; what is left as straw |
| The old roots | 96 wide, 190 high | brown, worn, no green, a little light; the warm glow; old scratches in the floor that end before them |
| The thorns over the roots | about 150 wide, up to 240 high | alive, six stems that move; green to straw; smaller as they lose; a stump that leans away |
| The thorn that lashes out | up to 170 long, 34 thick | flies, hangs and jerks, bitten once; a second over it |
| The room | the whole of it | his hollow has no painting that I found; World 1's deep wood at night was my thought. Upright there is much empty air over the hedge |
| Pokey | | bites with his whole head, leaf in his mouth; carried off in a tumble; pulls the thorn. Done with today's sprite turned in code, but a bite of his own would carry the fight |
**Sounds nobody has listened to:** the crunch (made in code), and the ones borrowed: none has been judged for this fight.
**In the story, done in code, $0:** once freed he is drawn as `idle` with his eyes shut and his mouth at rest (`thornbarkSprite.ts calmThornbark`), no longer as the snarling `rest`. The old fight still in the game ends on `rest` too: it goes with it.
