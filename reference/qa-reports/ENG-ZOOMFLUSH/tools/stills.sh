#!/bin/bash
# ENG-ZOOMFLUSH (c): same-moment stills of 4-9's look, base (5181) and head (5182), both shapes: game +5.0 s (the widest) and +10.4 s
# (the way back in, the yawn playing), each held at that game time; then the pairs.
cd "$(dirname "$0")"; O=../stills
for sz in 915x412 412x915; do for s in 5.0 10.4; do for t in base:5181 head:5182; do timeout 300 node still.mjs http://localhost:${t##*:}/ $sz 35200:780 $s $O/look-$sz-$s-${t%%:*}.png 4-9; done
  python3 pair.py $O/look-$sz-$s-base.png $O/look-$sz-$s-head.png $O/pair-look-$sz-$s.png; done; done
