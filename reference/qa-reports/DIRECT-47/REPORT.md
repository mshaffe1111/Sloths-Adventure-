# DIRECT-47 report: 4-7 "Off the Edge", the whole level as data (DRAFT: the bar after the release merge is still to run)

**NEXT STEP (if I stop here):** merge release-0.10.15 at the FREEZE head the lead names (one merge commit), then ENG-47B's spray draw fix
and t-eng-mossend's head when named; then castBots 4-7 seeds 1-40 both settings, slideBots-on-4-7, realReach, drawcheck 4-7 alone, the
page passes (lines trace, frame gaps over the whole width, heap vs 4-6), and the beat stills at the final head.

Lane DIRECT-47, branch t-direct-47 from 6fce0a655, fast-forwarded to 99e3ca85d on the lead's word (g). Every time is Eastern, from `date`.
Started 2:33 PM ET; plan sent 2:37 PM; GO 2:41 PM (the lead's clock).

## What is laid (src/game/direct/level47.ts; a chain: each beat starts where the last ends)
| # | Beat (Normal x) | What he does |
|---|---|---|
| 1 | the top (0-800) | stands on a spur; 4-1's gorge under it (face behind, the white 280 px down) |
| 2 | the first slide (800-2700) | 12° onto level moss: can't stop, the surprised face; comes to rest; Dot's moss line where he stops |
| 3 | long slopes (2700-7250) | slopes into dips, nothing pressed; ends on lip A |
| 4 | the lips (7250-9600) | lip A onto a ledge under its throw (safe); lip B over a 550 (Easy 450) gap: only the leaf; a miss lands on a catch ledge, a vine up its far wall |
| 4b | the leaf gap (turn) | after a dip, 680 (Easy 490), nothing under it: a miss costs a life |
| 5 | two roads | Dot's roads line on the calm flat; 4-40's fork: jump at the lip for the high shelf (3 petals), no jump rides on |
| 6 | the rest pool | flag, heart, a fall behind, the panel 'slide.rest' |
| 6b | the high road by leaf (turn) | the fork again, its shelf beyond a jump: Jump held from just before the lip; runs out onto the calm flat where Dot's rock line is |
| 7 | rocks and spray | 4-41's run (2 rocks), the calm flat where the wayside's halfway falls, 4-42's lip beside the side fall: the spray lifts the leaf to the high ledge |
| 7b | rocks into a lip, the climb (turn) | a rock, a lip throws him down onto a catch, a vine 1,000 px up to the next run's top |
| 7c | the leaf chain (turn) | a lip over a wide drop, a spray in it lifts the leaf, the ledge past it higher than the lip |
| 8 | the long one + the pipe (turn) | the longest slide past a tall fall; its lip throws him onto a run that dips into the U; the U's lip throws him out onto the flat |
| 8b | three rocks, the last climb (turn) | 4-41's run with three rocks closer, into a lip, a catch, a vine up to the last run's top |
| 9 | the last lip | a long closing slide onto the last floor (the one stop); the shrine at the sheer edge; the sail down into the white (4-43's ending); no words |
Width 48,800 (the lead's cap 50,000), height 10,290. 52 petals both settings; hearts: 1 Normal, 16 Easy (one by every flag).

## The words (directLevel47.test.ts holds every one verbatim)
- dotLinesData.ts: say.4-7.moss, say.4-7.roads, say.4-7.rock (one row each, teach). No kit line existed for any (checked: slideRocks.ts,
  mossPiece.ts, mossReach.ts, edgeExitPiece.ts; W4Host.tip serves only 4-1's clock rocks' `say`). The kit does have one moss line,
  MOSS_SETBACK_LINE "Too slow! Let's ride it again." (a valley set-back's warn line): not laid by me, the engine's own.
- storyStage.ts 'slide.rest' (Dot, then Pokey) on plate 'w4-day'; stagePlan.ts row 7: S('sprint', 'Off the Edge', ...) with no travel 'down';
  pokeyJournal.ts '4-7' replaced. Kept: stageClue '4-7' 'Soft Landing'; wayside way.4-7 (Petal, at 'half').
- The old 4-7's hint rows (hint.4-7.*, float.warmAir, hint.4-7.slipped) are not laid: proto.hints holds only the three (pinned).

## Found, not mine (each sent to the lead with its log)
1. A moss run whose GROUND end is met on a slope strands him (frozen, v 63, 30-400 s; Right changes nothing); mossFaults accepts it.
   2:44 PM; now ENG-MOSSEND (fix c0e956396). I end every ground end on a level stretch (the toys' shape), pinned in directLevel47.test.
2. flowerReach.ts has no moss: the 12 '4-7/1 flower' rows in flowerReach.test (petals along the slides) are the kit's (ruled A, 3:11 PM).
3. realReach.ts on 4-7: Normal never flies the second leaf gap that the engine crosses with 123 px to spare; Easy names the two high
   shelves traps though the engine walks off both. The engine line's (3:19 PM).
4. coveragecheck FAIL "beat:eaglet nests" and the suite's artUse nestEmpty / climbTime / directLevel32 reds: the same on my base 99e3ca85d.
5. tools/inspect/pageSlideBot.mts cannot play a whole level (60 s cap, no climb): I copied the lead's page bot (DIRECT-46's) into
   trace/pagebot47.mjs with stills, frame gaps and the heap added.
6. Art item (the lead's, later): the spray curtain over the long one (ENG-47A's art item 5) was never made; the long one passes a fall
   painted behind him instead (ruled b).

## The proof table (to fill)
| Bar item | Counts line | Log |
|---|---|---|
