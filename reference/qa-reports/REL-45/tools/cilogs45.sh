#!/bin/bash
# REL-45: save every COMPLETED job's log of a candidate run as <name>-<jobid>.txt (REL-44's ci-<run>/ shape: "gates / rolled (3)" -> rolled_3).
# usage: cilogs45.sh <run id> <out dir>; re-run to fetch jobs that finished since (a saved log is not fetched again)
RUN=$1; O=$2; mkdir -p $O
gh api "repos/mshaffe1111/Sloths-Adventure-/actions/runs/$RUN/jobs?per_page=100" | python3 -c "
import json,sys,re
for j in json.load(sys.stdin)['jobs']:
    if j['status'] != 'completed': continue
    n = re.sub(r'^gates / ', '', j['name']); n = re.sub(r' \((\d+)\)$', r'_\1', n)
    print(j['id'], n, j['conclusion'])" | while read id n c; do
  f=$O/$n-$id.txt; [ -s $f ] && continue
  gh api repos/mshaffe1111/Sloths-Adventure-/actions/jobs/$id/logs > $f 2>/dev/null || echo "FETCH FAILED $n $id" >&2
  echo "$n $c $(wc -c < $f) B"
done
