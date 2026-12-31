# The world map held sideways (ENG-STEPFOOT, 12-23; for the release after 0.10.21)

**Take: de8484a4f8b6fb1e76e260b99f476c7d51cdae8f**, one commit on ENG-W6MUD's map work (850b31a344, itself on main ba83039a1). It needs theirs under it.
Pictures, before beside after, all ten worlds: `568x320.jpg`, `667x375.jpg`, `844x390.jpg`.

## What was broken at 568 x 320
The road lay folded in three rows in a strip 74 px high, stages over one another and under the card. The progress lay under the gear and the arrow. The leaves hung up to 104 px off the screen: in most worlds "Worlds" could not be tapped. World names, stage names and sentences ended in "...". At 667 and in World 10 at 844 the same in small.

## What it does now, on every phone held sideways
- **One road**, at every size.
- **The world's name between the arrows, his progress in one line under it.** The name is as big as its room allows, never cut (World 10 takes two lines at 568).
- **The card** is whole on every stage: name, sentence, best time, points. On phones under 760 px wide the stars stand beside the stage's number and the sentence beside Play. It is equally high on every stage, so the road no longer jumps as he taps through them.
- **A notch:** the first stage and the boss used to lie under it. Now the road keeps clear of it.

At 844 the card is higher than before (139 px), because the sentence now stands there whole. The road has 159 px, it had up to 185.
Upright nothing of mine changes.

## Checked
- New check `tools/perf/mapside.mjs`: ten worlds, every stage's card, three sizes: nothing over anything else, nothing cut, nothing off the screen. PASS. With a notch of 48 px at 667 and 844 (Worlds 1 and 10): PASS. On the old map it fails.
- `mapnames.mjs`, now with 568 x 320 too: no name and no sentence cut.
- Clip check, all menus, both ways up: PASS (10:44 PM).
- Three entries of old notch debt are off its known list.

**Not whole:** 568 x 320 with a 48 px notch at both sides. The road is one row, but its stars touch the card. I know of no such phone.
**Not checked:** a real phone.

## Upright: are the bosses' names still cut? (asked by the lead after REL-52's "Marsh Reav..." on the live version; 10:47 PM)
No, not with ENG-W6MUD's card. On de8484a4f, tapped on the real page: all ten names and their sentences are whole at 390 x 844 (each name on one line), 360 x 640 (two of them on two lines) and 320 x 568 (six on two lines). Nothing built. The live version does not have that card yet, so it stays cut there until the card ships. Picture: `upright-boss-names.jpg` (390).
