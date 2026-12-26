#!/bin/bash
# ENG-ZOOMFLUSH bar (a)+(b): 4-9 x 35200 look down and back, 3 reps sideways plain and 3 upright under gpuprof, on the base (5181) then
# the head (5182), one run at a time; then the head on 1-1 with the zoom ease (both shapes, 3 reps). bash bar.sh <log>
cd "$(dirname "$0")"
L=$1
for tag in base:5181 head:5182; do n=${tag%%:*}; p=${tag##*:}
  for r in 1 2 3; do echo "== $n rep $r sideways plain" ; timeout 300 node zf.mjs http://localhost:$p/ 915x412 35200:780 4-9 12 2>&1 | grep -v "^  around"; done
  for r in 1 2 3; do echo "== $n rep $r upright gpuprof"; GPUPROF=1 timeout 300 node zf.mjs http://localhost:$p/ 412x915 35200:780 4-9 12 2>&1 | grep -v "^  around"; done
done
for sz in 915x412 412x915; do for r in 1 2 3; do echo "== head rep $r 1-1 zoom ease 1-0.6-1 $sz"; ZOOMEASE=0.6 timeout 300 node zf.mjs http://localhost:5182/ $sz - 1-1 12 2>&1 | grep -v "^  around"; done; done
