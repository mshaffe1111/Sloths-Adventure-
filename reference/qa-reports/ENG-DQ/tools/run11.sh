#!/bin/bash
# ENG-DQ bar 4: 1-1 on a fresh save, adult Normal upright, on the base (5301) and the head (5302), at the same time: every card in order
S=/tmp/claude-0/s/427511903045/scratchpad; cd $S/pb; unset PB_Q
one() { local out=$S/runs/$1-1-1-adult-normal-upright-fresh; rm -rf $out; node pagebot2.mjs 1-1 adult normal upright $out $2 > $out.txt 2>&1; echo "EXIT $?" >> $out.txt; }
one base 5301 &
one h2 5302 &
wait
echo ALLDONE11 >> $S/runs/h2-summary.txt
