# S-1, THORNBARK, "One bite at a time": all three rounds and the end, in gray (W8-PITCH-2, Tue 12-29)
**Play it:** `python3 tools/testlink/build.py --toy thorns`; the page is `tools/testlink/dist-toy-thorns/index.html`. Menu: each round alone, Normal or Easy. Pictures: `pics/s1-three-rounds.jpg`, `pics/s1-freed.jpg`.
**Files:** the rules `src/game/thornHedge.ts` (one), `thornWay.ts` (two), `thornLash.ts` (three); what they do to Pokey `thornbarkRoom.ts`; the picture `thornbarkArt.ts`; row, words, hand `direct/thornHedgeHarness.ts`; tests `thornHedge.test.ts`. On the guardians' base (t-eng-w6herd 411d4ee24) and main 4b212821e.

## The three rounds (SCOUT-W7 played it cold, 12-29; its four points and the lead's order are in)
1. **Bite, and run.** Four bites, red eyes, "Run.", and the old roots glow warm. The arm comes out through his own hole, as high as the hole. Whoever is struck is carried back to the roots and the hole closes by one bite; struck again at once, by two; and then by all he had bitten. Through: Thornbark opens his eyes and looks at him, 1.7 s, before anything else happens. Then it all grows shut and puts him out.
2. **His arm is the way in** (`thornWay.ts`). "It grows back. Follow my arm in." A bite closes at once. Three nibbles, or 4 s of nothing, and the whole way through the hedge glows red. The arm tears it open; as it goes back, the way stands open behind it, 3.1 s (Easy 4.1; half a second more each time he came too late). At its end a root: two bites and it snaps, the hedge closes and puts him gently out. Three roots. Whoever is struck: the arm takes the thorns back with it, and no way opens. Too late costs nothing, and what is bitten stays bitten.
3. **Behind me.** The thorns let go of Thornbark, grow over the old roots and go for Pokey. Red runs along the whole floor; Thornbark's arm comes down, the red stops at it, and so does the thorn. It hangs in his arm: two bites, from as far as 78 px. Three alone, then three in pairs (one more bite, or back behind the arm?), then the stump: three bites.
- **The last thorn is the player's.** "One is left. In my paw." His paw lies open, the thorn stands in it, and nothing happens. He looks at Pokey, then at the thorn, every 6 s; after 12 s Dot: "Pull it out!" A tap, a slipped tap, a flick up or sideways, or a step back from it: Pokey goes there, holds on, pulls. *Plop.*
- **The end answers:** Pokey climbs into the open paw, it lifts him and closes round him, Thornbark shuts his eyes and hums three notes. Only then the picture stops. If Pokey stands still at the roots in rounds one or two, he hums two and breaks off; the third time three.
- **A lost life:** round one keeps the holes, round two the roots he is through, round three begins again. **Easy:** no heart, more time, and after 6 misses or a minute it is given.

## Words (all YES, the lead 12-29; NEW since, the lead left the first to me: "It grows back. Follow my arm in." · "Right behind his arm! Run in!" · "Pull it out!")
From the page and the story: "Nibble! Then back to the roots!", "Run.". MINE: "That was not me." · "Red eyes? Back to the roots!" · "They want you now. Get behind me." · "It's stuck! Bite it!" · "Behind his arm! Then bite the thorn!" · "That's all of it! Eat it up!" · "One is left. In my paw." · the card "FREE AT LAST · THORNBARK".

## PAINT: what is ours, and what must be bought (looked at one by one, Tue 12-29, 11:20 AM)
`pics/s1-painted-from-ours.jpg` is a paste-up of our own pieces at the fight's sizes, nothing bought: left rounds one and two, right round three. A phone shows about 2 picture px for each world px here.

**Found: Thornbark himself, sitting, old, his eyes shut, his club laid down**, 516 x 520, painted, in no level: `src/assets/w6to10/props/guardiansfree.webp`, frame `free-thornbark`. (The other guardians are in it too: worth a look for every boss.) The 25 pictures called `freed` in `thornbark-anim` are no use: red eyes and the club in each.

| What | From | How | Cost |
|---|---|---|---|
| Thornbark sitting | `free-thornbark` (thorns already cut off: `src/assets/bosses/thornbark-free.webp`) | mirrored; head, near arm and body as three parts; the fur behind the arm filled in. Shown at 600 px of its 520: a little soft | $0 |
| His thorns, rounds one and two | `w1-thorn-vine-column`, `w1-thorn-hang-a, b, c` (branch art-director, `reference/art/cut`), and the spikes he had | laid over his shoulders and feet | $0 |
| Red eyes | code | a glow in the painted sockets | $0 |
| **His face awake, and content** | nothing of ours looks at Pokey kindly | **NEW, job A** | A |
| **His long arm** with claws; **the arm as a shield** | `hook` in his atlas has the arm, but 200 px long and with speed lines: three times too small | **NEW, job B**, one arm for both: straight, and bent in code | B |
| **The open paw** | nothing (7-6's stone hand is stone) | **NEW, job C** | C |
| The hedge | `w1-bush-hedge-tall`, 307 x 893: needed 308 x 968 | cut into bites by a mask with tooth marks; straw by recolouring; `thorn-vine-column` on its near side. Its brown foot goes behind the first bites | $0 |
| Thorns that stand up in a hole | `w1-thorn-row`, 379 x 235 | six single thorns cut out | $0 |
| The old roots | `w1-hide-root-arch`, 345 x 180 | its right half, standing. Soft (stretched about 2 times); the roots painted into World 7's middle ground (`w7dusk-mid`) are sharper and the better source | $0 |
| The thorns over the roots | `w1-thorn-mound`, 375 x 219, and the three hanging ones as stems that move | | $0 |
| The thorn that lashes | `w1-thorn-hang-b`, 72 x 427, lying | bent in code; bites by the same mask | $0 |
| The root at the end of the way (round two) | the same painted roots of `w7dusk-mid` | three, upright, with the bite mask | $0 |
| The last thorn | a spike off his own back | | $0 |
| The room | World 7 at dusk (`w7dusk-sky, -far, -mid`) and its floor | he is found from 7-7, and the story shows him in these ruins already | $0 |
| Pokey biting | today's sprite, turned in code | enough. A clip of his own would be nicer: job D, only if there is money over | D |

### To buy: 3 pictures, about $1.00; with Pokey's clip about $1.70 (GUESSES from `HF-SPEND.md`: Qwen-Image-Edit-2511, 60 to 104 s a take, $0.89 for 19.5 minutes)
Four takes of each picture, one sandbox: 12 takes, about 18 minutes with the loading and the image pull, **$0.80 to $1.00**. Reference picture for all: `src/assets/bosses/thornbark-free.webp`, on plain flat green (#8c9b91). One picture, one start, seed by seed.
- **A. His face, awake** (start: the head of `thornbark-free`, 2 times as big). "The same old giant sloth, the same head and the same painted ink style, dark grey-brown fur, cream face, dark patches round the eyes. His head is bowed down and forward, looking down at someone very small in front of him. Both eyes open, round, soft green-brown, gentle and a little surprised, white highlights. Mouth closed, relaxed. No teeth, no red, no armour, no thorns. Side view facing right. Bold dark outline, plain flat green background, nothing else." The content face is the same picture with the lids of `thornbark-free`: carved.
- **B. His arm** (start: the near arm of `thornbark-free`, turned level and stretched). "One very long sloth arm by itself, stretched out perfectly straight and level from the shoulder at the left to the hand at the right, long dark grey-brown shaggy fur, a wide hand with three long curved cream claws, open, reaching. The arm is the same thickness all along. Same painted ink style, bold dark outline. No body, no armour, no bracer, no thorns, no motion lines. Plain flat green background, nothing else." 1536 x 512.
- **C. His paw, open, and closing** (start: B's hand, turned; the fingers cut off it as a part of their own, so that they can close round Pokey in code). "One big sloth hand by itself, lying on its back on the ground, palm up and open, three long curved cream claws, a soft dark leathery palm in the middle, shaggy grey-brown fur at the wrist, which goes out of the picture at the right. Calm and gentle. Same painted ink style, bold dark outline, plain flat green background, nothing else." 768 x 512.
- **D. Only if there is money over: Pokey bites** (Wan2.2 image to video, first and last frame pinned to his standing picture, 8 takes, about 15 minutes, **about $0.70** as ART-NEXT-d's). "The little orange-brown sloth leans forward, takes one big quick bite with his whole head, leans back and chews with full cheeks. His feet stay where they are. Flat background, no camera movement."

**Nothing bought.** Work for ART-W6 without buying, a guess: the cutting S to M, his three parts M.
**In the story, done, $0:** once freed he is that same sitting sloth, a sprig of leaves on his head (`thornbarkSprite.ts freedThornbark`; `pics/s1-freed.jpg`). The old fight still in the game ends on the snarling `rest`: it goes with it.
**Sounds nobody has listened to:** the crunch (made in code) and all the borrowed ones.
