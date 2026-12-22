#!/bin/bash
# frames5.sh <worktree> <outdir> <port> <reps> <sizes>: World 5's four beside 4-3 on ONE build, frames.sh's own strict timer and walk, the order turned each rep. Alone on the box.
W=$1; O=$2; PORT=$3; R=$4; Z=$5; mkdir -p $O; cd $W || exit 2; echo "HEAD $(git rev-parse HEAD)" > $O/pass.txt
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $O/vite.txt 2>&1 & V=$!; for i in $(seq 60); do grep -q Local: $O/vite.txt && break; sleep 1; done
one(){ echo "# $(TZ=America/New_York date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg) | $1 $2 r$3" >> $O/pass.txt; mkdir -p $O/$1-$2-r$3; SPIREPROF_Q=0 timeout 150 node reference/qa-reports/ENG-SPIREFOOT/tools/spireprof-flushed.mjs http://127.0.0.1:$PORT/ $1 $2 1 25 $O/$1-$2-r$3 >> $O/pass.txt 2>&1; echo "EXIT $?" >> $O/pass.txt; }
A=(4-3 5-1 5-2 5-3 5-4); for z in $Z; do for r in $(seq $R); do for k in 0 1 2 3 4; do one ${A[$(( (k + r - 1) % 5 ))]} $z $r; done; done; done
kill $V; python3 - $O <<'E'
import re,sys,statistics as st,collections
d=collections.defaultdict(list)
for l in open(sys.argv[1]+'/pass.txt'):
    m=re.match(r'SPIREPROF (\S+?)-(\d+x\d+)-\S+ .*work p50=(\S+) p95=(\S+)',l)
    if m: d[m[2],m[1]].append((float(m[3]),float(m[4])))
for (z,s),v in sorted(d.items()):
    b=d[z,'4-3']; p=[st.median(x[i] for x in v) for i in (0,1)]; q=[st.median(x[i] for x in b) for i in (0,1)]
    print(f'{z} {s}: p50 {p[0]:.1f} p95 {p[1]:.1f} ms, {p[0]/q[0]:.2f}x and {p[1]/q[1]:.2f}x of 4-3 (n {len(v)}; p95s {[x[1] for x in v]})')
E
