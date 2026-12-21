#!/bin/bash
# watch.sh: analyze each stage the runner finishes, in order
O=/home/user/runs/out
while true; do
  for s in $(grep -E ' (IDENTICAL|MOVED) ' $O/progress.txt | awk '{print $1}'); do
    [ -f $O/cmp-$s.txt ] && grep -q ANALYZED $O/cmp-$s.txt && continue
    /home/user/runs/analyze.sh $s
  done
  grep -q 'RUNNER END' $O/progress.txt && [ -z "$(grep -E ' (IDENTICAL|MOVED) ' $O/progress.txt | awk '{print $1}' | while read s; do grep -q ANALYZED $O/cmp-$s.txt 2>/dev/null || echo $s; done)" ] && break
  sleep 20
done
echo "WATCH END $(TZ=America/New_York date '+%-I:%M %p')" >> $O/progress.txt
