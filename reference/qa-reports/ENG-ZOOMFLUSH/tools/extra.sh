#!/bin/bash
# ENG-ZOOMFLUSH, the lead's added items (4:24 PM): re-decodes in play (traces), memory, stage-load time, the pixel A/B. One run at a time.
cd "$(dirname "$0")"; S=/tmp/claude-0/s/563116577919/scratchpad
echo "=== RE-DECODES in play, 4-9 x 35200 sideways, early traces"
for t in base:5181 head:5182; do n=${t%%:*}; TRACE=$S/trace-early2-$n.json TRACE_EARLY=1 timeout 400 node zf.mjs http://localhost:${t##*:}/ 915x412 35200:780 4-9 12 2>&1 | grep RESULT; python3 redecodes.py $S/trace-early2-$n.json "$n 4-9"; rm -f $S/trace-early2-$n.json; done
echo "=== MEMORY (renderer, memory-infra dump), 8 s into play"
for st in 4-9:35200:780 1-1:-; do s=${st%%:*}; at=${st#*:}; for t in base:5181 head:5182; do echo "-- ${t%%:*}"; timeout 300 node memdump.mjs http://localhost:${t##*:}/ 915x412 $at $s 8 2>&1 | grep MEM; done; done
echo "=== LOAD (ready line under the card; live from navigation), 3 reps each"
for s in 1-1 4-9; do for sz in 915x412 412x915; do for t in base:5181 head:5182; do echo "-- ${t%%:*} $s $sz"; timeout 600 node readyline.mjs http://localhost:${t##*:}/ $s $sz 3 2>&1 | grep READY; done; done; done
echo "=== PIXEL A/B (head server; the sheets are the same files on both)"
timeout 300 node pixab.mjs http://localhost:5182/
