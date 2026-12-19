#!/bin/bash
# REL-48: W2's re-trace: ENG-DOTQ's queue-spy plays (fresh, lessons on) both shapes, then REL-48's pagebot48r plays both shapes with stills
# every 0.3 s at x 3500-4900 and each new card's first frame (the collar's landing, the second lookout on screen)
W=/tmp/claude-0/s/672022429593/scratchpad/wt/u3; O=/tmp/claude-0/s/672022429593/scratchpad/page/trace-w2
bash /tmp/claude-0/s/672022429593/scratchpad/page/dotq/plays-dotq.sh $W w2 5415 $O 4-8:adult:normal:upright:fresh 4-8:kid:easy:sideways:fresh
PB_X=3500-4900 /tmp/claude-0/s/672022429593/scratchpad/plays48.sh $(cd $W && git rev-parse HEAD) $W $O/stills 5416 "4-8" "adult normal upright|kid easy sideways"
echo "W2 TRACE DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $O/w2-done.txt
