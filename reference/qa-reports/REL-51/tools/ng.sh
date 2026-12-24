#!/bin/bash
# ng.sh <worktree> <outdir> <port> <stages> [reps]: newground.mjs, World 5 beside 4-3, both ways up, at 4x slower, alone on the box
W=$1; O=$2; P=$3; L=$4; R=${5:-1}; mkdir -p $O; cp /tmp/claude-0/s/948420356233/scratchpad/tools/newground.mjs $W/tools/perf/zz-newground.mjs; cd $W || exit 2; echo "HEAD $(git rev-parse HEAD)" > $O/ng.txt
node_modules/.bin/vite --port $P --strictPort --host 127.0.0.1 > $O/vite.txt 2>&1 & V=$!; for i in $(seq 60); do grep -q Local: $O/vite.txt && break; sleep 1; done
for r in $(seq $R); do for h in sideways upright; do echo "# $(TZ=America/New_York date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg) $h r$r" >> $O/ng.txt; timeout 500 node tools/perf/zz-newground.mjs $P $O/$h-$r.json $h $L 4 >> $O/ng.txt 2>&1; echo "EXIT $?" >> $O/ng.txt; done; done
kill $V; rm -f $W/tools/perf/zz-newground.mjs
python3 - $O $R <<'E'
import json,sys
o,R=sys.argv[1],int(sys.argv[2])
for h in ('sideways','upright'):
  for r in range(1,R+1):
    try: d=json.load(open(f'{o}/{h}-{r}.json'))
    except Exception as e: print(h,r,'no result',e); continue
    for k,v in d.items():
        q=v['legs']['run']; print(f"{k} r{r} run: new ground middle {q['paint']} p95 {q['p95']} peak {q['peak']} ms ({q['frames'][0]} frames) | quiet {q['quiet']} ms ({q['frames'][1]}) | over 33 ms: {q['over33']} | most squares {q['most']}")
E
