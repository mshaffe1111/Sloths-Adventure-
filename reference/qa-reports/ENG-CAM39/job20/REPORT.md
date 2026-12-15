# ENG-CAM39 job 20: the boulder drawn off its box: NO FAULT, my measuring error

Branch t-eng-wall43, base c80536218. Started on the lead's 11:15 AM ET message (this machine's clock read 11:10 AM); stopped at the cause 11:12 AM ET by that clock. No code changed.

## What happened
In job 19 I reported the 4-3 boulder as drawn ~150 world px left of its box (box 10325..10421, drawn ~10175..10341). That was wrong.
I read the drawn rock's place by eye from the FRAMED stills and turned it into world x with the camera numbers measured in the game's own
view, an earlier frame: he had walked on between the two, so the camera had moved. The two were never the same frame.

## The check that settles it
m19-box.mjs: the same FRAMED shot, with the boulder's box outlined in red and Pokey's point in green, both placed from the very camera the
frame was drawn with (the lifted view). Pokey's green point sits on his feet in both shapes (the mapping is right). The drawn rock sits on
its box, as drawBoulder (w4Play.ts:1129) draws it: centred on the box (translate to its middle), 1.25 times its width (drawW4
'boulderRound', 120 x 109 px for a 96 x 88 box), turning about its own middle as it rolls.
- 4-3-under-boulder-sideways-FRAMED-BOX.jpg, 4-3-under-boulder-upright-FRAMED-BOX.jpg.

## Countermeasure (proposed for LESSONS)
A drawn-vs-box claim is measured with the box drawn over the same frame (an overlay from that frame's camera), never by eye across two
frames.
