# DIRECT-47: 4-7 "Off the Edge", checkpoint (a): the plan (no level laid yet)

Branch t-direct-47 at 6fce0a655 (the brief's base, `git log -1` = 6fce0a655). y grows down; Pokey is 89 px tall.
Every piece below is ENG-47A/47B's, as their toys lay it (4-95 moss, 4-40 roads, 4-41 rocks, 4-42 spray, 4-43 last lip, mossPipe's U).
Speeds from mossSlide.ts MOSS: top 600 (Easy 510), so a slope covers ~550 px/s across; a wall climbs ~144 px at top (104 Easy).

## The beats (Normal; x and y are first numbers, tuned while laying, never past a piece's own check)
| # | Beat | x | y (feet) | What is laid |
|---|---|---|---|---|
| 1 | THE TOP | 0-1200 | 1000 | top floor (moss_stone), spawn 200. Under it 4-1's gorge: `face` x 0-3000 from y 400 down, `mist` x 0-3000 top 1280 (280 under the top, 80 under beat 2's flat) |
| 2 | FIRST SLIDE | 1200-3000 | 1000 -> 1200 | run (1200,1000) -> (2150,1200) 12° -> level moss to (2700,1200), ground end, floor 2700-3000. He slides, can't stop, the 1.1 s surprised face; comes to rest on the level moss (~350 px). No words on the slide |
| 3 | LONG SLOPES, DIPS | 3000-7700 | 1200 -> ~2300 | one run: 3 slopes of 12-20° into 3 dips, each rise <= 100 px (under the 144 climb), no valley he can stop in. Nothing to press |
| 4 | LIPS + LEAF | 7700-11600 | ~2300 -> ~2900 | lip A (end 'lip', up-ramp 12°): its no-leaf arc lands on the next run (taught safe: a throw, no gap to fear). Lip B over a ~650 px gap: only Jump held (leaf) reaches the landing ledge; a miss falls (a life). Each landing a short floor then the next run |
| 5 | TWO ROADS | 11600-14800 | ~2900 -> ~3500 | rest flat (floor) first: Dot's roads line. Then 4-40's shape: slope, inner lip (`lips`), steep slope on to a floor = the low road. High road: thin shelf 500 px over the slope past the lip with the petals (and the find: QUESTION c). Easy: shelf reaches nearer the lip (4-40's Easy) |
| 6 | THE REST POOL | 14800-16800 | ~3500 | floor; flag, heart, a fall painted behind (`cascades`, loud: the falls' sound); panel 'slide.rest' at ~16200; the wayside 'half' on its first stretch (QUESTION d) |
| 7 | ROCKS + SPRAY | 16800-23500 | ~3500 -> ~4800 | rest flat: Dot's rock line (QUESTION e). Run with 3 trip rocks (`slideRocks`, 4-41's spacing: each far enough down for warn+fall+lead, slideRockFaults). Then 4-42's shape: lip beside a side fall (`cascades`), basin under, `sprays` lifting the open leaf to a high ledge over the lip |
| 8 | THE LONG ONE + HALF-PIPE | 23500-33500 | ~4800 -> ~6500 | the longest run (~6000 px, 4 dips) passing a tall fall painted behind it (QUESTION b), then mossPipe's U (near wall ~31°, far wall ~32° and short, its LIP throws him out onto the flat past it) |
| 9 | THE LAST LIP | 33500-36500 | ~6500 | run down to the last floor (ground end): he slides out and stops, the one stop; the floor ends at a sheer edge, `edgeExit` (drop 700) with the white (`mist`) under it within EDGE_EXIT.sink; the exit (shrine) at the edge. No words |
Flags at every floor he stands on (no two over ~2,300 apart); petals along walks and the high road; height ~8,000.

## Easy (never harder in any number)
The pieces' own Easy (slideRocks: longer shadow, slower fall; top 510); wider landings: every landing ledge's near end 100 px nearer the lip it is
thrown from and laid for Easy's shorter throw (the check flies both); the high shelf nearer (4-40's); a heart by every flag on Easy (4-6's rule).
Nothing removed.

## The words (one row each in dotLinesData.ts, ids say.4-7.*, held verbatim in directLevel47.test.ts; every teach `teach: true`)
- No kit line exists for any of the three (CHECKED: slideRocks.ts, mossPiece.ts, mossReach.ts, edgeExitPiece.ts have no say/tip; W4Host.tip
  is only for Beat.rocks' `say`, the 4-1 clock rocks). So I lay all three:
  moss "On wet moss you slide. You can still jump!" on beat 2's flat where he stops (~2550);
  roads "Jump at the edge for the high road!" on beat 5's rest flat; rock "A shadow means a rock. Jump it!" (QUESTION e).
- Panel 'slide.rest', two lines in storyStage.ts as a SLIDE chapter on plate 'w4-day' (4-6's: no pool plate exists in plateData.ts).
- Stage row (stagePlan.ts world 4 row 7): S('sprint', 'Off the Edge', 'Wet moss all the way down. The mountain does the running.') (QUESTION f).
- Journal '4-7' replaced. stageClue '4-7' 'Soft Landing' kept. way.4-7 EXISTS: Petal, at 'half': "Dot flies with her bare patch to the wind,
  so it won't show. It shows." (kept; laid at a calm spot: d).
- The old 4-7 hint rows (hint.4-7.*, float.warmAir, hint.4-7.slipped): a direct level lays only its own says, so none shows (pinned as 4-6's).

## The opening's answer (a)
With what exists: 4-1's gorge is its face (Beat.face) and its white (Beat.mist). The top sits on a spur with the white 280 px under it across
the opening (x 0-3000), the face painted behind. Sideways his feet sit ~68% down a 540-tall view (~170 px under him), upright ~430 px: so the
white shows under the spur and under beat 2's flat ahead in both shapes. No new camera piece. The white ends at x 3000 where beat 3 dives
below it (its right edge checked in the stills; if it shows a hard edge I say so).

## Questions (one line each)
b. The long one "through a spray curtain behind a fall": no front spray-curtain piece exists (ENG-47A's art item 5 was never made); falls
   (`cascades`) draw BEHIND him. I lay a tall fall behind the long one and NO curtain. OK?
c. "the find" on the high road: 4-7 has NO find (finds.ts findForStage(4,7) = undefined; W4 finds sit on 4-2/3/6/8/9). Petals only, or a heart?
d. way.4-7 is at 'half' (the bar's half). I place the rest pool so half falls on its first stretch, before the panel (4-6's way, flagsMet if
   needed). If the numbers will not put half there, a calm flat at half. OK?
e. The rock line "where he first sees a shadow": a slide gives no time to read. I lay it on the rest flat at the head of the rocks run (calm,
   read before the first shadow; the first rock ~1,000 px on). OK?
f. Stage row: 'sprint' (the old 4-7's type) with travel 'down' DROPPED (the route is ~36,000 across and ~7,000 down; 'down' makes the bar
   read y). OK?
g. Base: t-eng-47b has one commit past 6fce0a655: 99e3ca85d (mossSlide.test.ts only, ENG-47B's fix of the layer names). Take it now
   (fast-forward), or stay on 6fce0a655?
h. The old 4-7's file w4LongDrop.ts: not mine (the brief does not list it); left in place unless you say.

## Length (the honest number)
The sum above: slides ~26,000 px at ~550/s = 47 s; walks ~7,000 px at 285 = 25 s; glides ~10 s; panel ~8 s; three teach cards; slide-outs
~8 s; the ending ~5 s: about 1:55, SHORT of 2:15. Lay at ~36,500 first, measure the quick bot, then add the proven shapes again in new
places (a second lip gap, a second rocks slope, a second roads fork, each a distinct use, never a longer walk) until quick median >= 2:15
and no run under 2:00. If that pushes width past ~45,000 I tell you before going on.
