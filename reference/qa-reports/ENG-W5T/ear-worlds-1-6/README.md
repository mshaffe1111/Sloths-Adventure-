# What changes to the ear in Worlds 1 to 6, and how loud it is (ENG-W5T, 12-24)

**What it was:** since 0.9.9 (11-15) all 26 effects below played ONE sound, the drifting log's soft knock. **What it is now:** each plays its own recording, the one it had in 0.9.7. All of this comes with 0.10.23 (`0b19bd52e3`). `8c15da3f90`, World 7's table, changes nothing in Worlds 1 to 6: it touches only pieces of Worlds 7 and 8.

**How loud:** each effect played three times in the running game, alone, at a new game's settings, measured where the sound leaves the game (after the mixer and the limiter). The music alone, at the same place, reaches -7.1 at its loudest. "Under the music" is the effect's loudest moment against that; "than the knock" is against the knock it replaces (-17.8). One run; the recordings vary by a dB or two.

| effect | now | where one hears it | under the music's loudest | than the knock |
|---|---|---|---|---|
| jump | his own hop | every level | 14.0 | 3 softer |
| double jump | the second hop | every level | 7.1 | 4 louder |
| big punch | a heavy swing | the third blow of a run | 6.3 | 4 louder |
| petal | a marimba note, rising | every level | 14.4 | 4 softer |
| leaf | a leaf brushes | leaves he picks up, 3-x's ferns, a paper bird, 6-1 and 6-5's basket | 4.0 | 7 louder |
| fruit | a warm note | fruit he picks up, tea cakes in World 5 | 6.3 | 4 louder |
| heart | warm notes | hearts | 3.2 | 8 louder |
| super heart | more of them | super hearts | 2.7 | 8 louder |
| found treasure | warm notes over a swell | relics, 5-5's orchid, World 6's mud finds | 2.6 | 8 louder |
| friend freed | a small glad call | every rescue, 3-9 | 3.2 | 8 louder |
| his hurt | a short "ow" | every lost heart | 2.9 | 8 louder |
| the eagle's cry | a bird's cry | eagles, the heron, a guardian that screeches | level | 11 louder |
| climbing | claws on bark | trees, nets, climbing walls | 16.8 | 6 softer |
| checkpoint | its chime | every flag; a guardian's weak spot opens | 1.2 | 10 louder |
| extra life | a small tune | extra lives | 1.5 | 9 louder |
| button | a soft wooden tap | every menu, his combat lessons | 16.8 | 6 softer |
| yes | a wooden confirm | the end-of-level card, guardian cards | 5.0 | 6 louder |
| back | a leaf rustle | every back button | 2.3 | 8 louder |
| pause, and on again | a leaf curtain closes, opens | the pause menu | 3.7, 2.9 | 7 and 8 louder |
| back at the flag | his return | after a lost life | 5.3 | 5 louder |
| vine | a hand on rope, its creak | every vine and liana | 6.8 | 4 louder |
| falling rock | stone, a thud, grit | World 4 | 12.8 | 2 softer |
| before the rock | grit trickles | World 4, 1-4's vine field | 26.3 | 16 softer |
| wind chime | a hollow wooden clatter | 4-4; 1-7, once the moss hides him | 11.1 | level |
| bounce | a soft, fleshy boing | mushrooms; 6-9's branch; the caiman's mouth in 6-3 and 6-9 | 9.6 | 1 louder |

Pieces of Worlds 5 and 6 (and the calmed animals of 3-9) that used one of these words only as a soft click still knock exactly as they did (`a5ca599bd9`).

## Against what Matt asked for on 11-11 (R-165.125)

His words: "the sound is too loud, especially the sound effects". The answer to them shipped in 0.9.7 on his word: effects start 8 dB down, music 4 dB down.

1. **It is the same sound he shipped.** The recordings (`takes.mp3`), every recording's level (`sfxRecLevels.ts`), the volume curve and its starting points (`volumeCurve.ts`) and the mixer (`core.ts`) are byte for byte those of 0.9.7 (`d8d6a973`). In `sfxRec.ts` the mix levels are unchanged too; what was added since is the knock and the playing speed.
2. **No effect is louder than the music's loudest moment** at the output. The eagle's cry reaches it.
3. **What this does NOT prove.** The engineer's note of 11-12 aimed at effects "about 5 dB under" the music's loudest. Taken one by one, 12 of the 26 stand nearer than that: the eagle, checkpoint, extra life, back, found treasure, super heart, his hurt, both pause sounds, heart, friend freed and leaf. They did in 0.9.7 as well. The music here was 7-2's; in a level with softer music (1-1's is about 2 dB softer) the eagle, the checkpoint and the extra life would come out a little over it. Whether any is too loud is for Matt's ears.

## Measured in 1-1 too, against its own music (12-24, the lead's ask)

1-1's music alone reaches -8.7 at its loudest (eight takes of 5 s). Alone, three takes of three plays each, loudest of all:

| effect | as it ships | with the 3 dB commit |
|---|---|---|
| the eagle's cry | 1.2 over | 0.1 over at most, 0.5 under in two takes of three |
| checkpoint | 0.5 over | 2.2 under |
| extra life | 0.1 over | 2.4 under |

The lead's ruling, 1:28 PM: it ships as it is, the sound Matt had after 11-11, and he hears it before he merges. The commit that takes 3 dB off these three lies ready on t-eng-w5t and is undone by the commit after it, so nobody who merges the branch gets it by accident. If Matt asks: cherry-pick `1927843810f088d1db9f8babbdfdce8bf1410fb2`.
