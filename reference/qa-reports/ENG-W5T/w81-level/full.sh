S=/tmp/claude-0/s/482744204183/scratchpad; cd $S/wt2; touch $S/full.res $S/gates.res
( BASE_PATH=/Sloths-Adventure-/ npx vite build > $S/fb.log 2>&1; echo "build $?" >> $S/gates.res; node tools/perf/chunkcheck.mjs > $S/fchunk.log 2>&1; echo "chunkcheck $?" >> $S/gates.res
  for g in artcheck knowncheck; do node tools/perf/$g.mjs > $S/f$g.log 2>&1; echo "$g $?" >> $S/gates.res; done; npx tsx tools/engine/generalitycheck.ts > $S/fgen.log 2>&1; echo "generality $?" >> $S/gates.res
  node tools/perf/drawcheck.mjs > $S/fdraw.log 2>&1; echo "drawcheck $?" >> $S/gates.res; node tools/perf/clipcheck.mjs > $S/fclip.log 2>&1; echo "clipcheck $?" >> $S/gates.res; echo gates-finished >> $S/gates.res ) &
one() { f=$1; o=$S/al/$(echo $f | tr / _).log; if timeout 3000 npx tsx --test $f > $o 2>&1; then echo "ok $f" >> $S/full.res; else echo "RED $? $f" >> $S/full.res; fi; }; export -f one; export S
grep -vxFf <(sed "s/^ok //;s/^RED [0-9]* //" $S/full.res) $S/all.txt > $S/left.txt; xargs -a $S/left.txt -P 3 -I{} bash -c 'one {}'; echo finished >> $S/full.res; wait
