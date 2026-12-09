#!/bin/bash
# REL-33 step 5a/5f: a candidate run's jobs, each job's result and minutes, every test shard's counts lines, every rolled shard's units and
# counts, the seed-list times per list (seedtimes.py), each against its job's timeout. usage: collect.sh <run id> <out dir>
RUN=$1; OUT=$2; mkdir -p $OUT/jobs; REPO=repos/mshaffe1111/Sloths-Adventure-
# (GitHub answers 502 now and then: each call is tried up to 5 times and its output kept only when it succeeded (gh prints an error's
#  body on stdout); stdin closed so a call never eats the loop's list)
api() { local o; for i in 1 2 3 4 5; do o=$(gh api "$@" < /dev/null 2>/dev/null) && { printf '%s\n' "$o"; return 0; }; sleep $((i * 3)); done; echo "api FAILED 5 times: $*" >&2; return 1; }
api $REPO/actions/runs/$RUN --jq '"run \(.id): \(.name); head_sha \(.head_sha); event \(.event); status \(.status); conclusion \(.conclusion)"' > $OUT/summary.txt
api "$REPO/actions/runs/$RUN/jobs?per_page=100" --jq '.jobs[] | [.id, .name, .started_at, .completed_at, (.conclusion // "-")] | @tsv' | sort -t$'\t' -k2 > $OUT/jobs.tsv
echo "Jobs: name, result, minutes" >> $OUT/summary.txt
while IFS=$'\t' read -r id name st en concl; do
  m=$(python3 -I -c "import datetime as d,sys;f=lambda s:d.datetime.fromisoformat(s.replace('Z','+00:00'));print(f'{(f(sys.argv[2])-f(sys.argv[1])).total_seconds()/60:.1f}')" "$st" "$en" 2>/dev/null || echo "-")
  echo "  $name: $concl, $m min" >> $OUT/summary.txt
  api $REPO/actions/jobs/$id/logs > "$OUT/jobs/$id.log" 2>/dev/null
done < $OUT/jobs.tsv
echo "Test shards (deploy.yml's suite in 6): their counts lines" >> $OUT/summary.txt
while IFS=$'\t' read -r id name st en concl; do
  case "$name" in
    "gates / gates"|"gates / drawcheck"|"gates / paintcheck ("*) echo "  $name:" >> $OUT/summary.txt; python3 -I "$(dirname "$0")/steps.py" "$OUT/jobs/$id.log" >> $OUT/summary.txt;;
    "test ("*|"gates / rolled ("*) echo "  $name:" >> $OUT/summary.txt
      grep -E "Z (# tests|# pass|# fail|# todo|# skipped|== [0-9]+ test file|== .*: (PASS|FAIL)|not ok [0-9]+ - )" "$OUT/jobs/$id.log" | sed -E 's/^[0-9T:.-]+Z //' | cut -c1-200 | sed 's/^/    /' >> $OUT/summary.txt;;
  esac
done < $OUT/jobs.tsv
grep -P "\tgates / seedlists" $OUT/jobs.tsv > $OUT/seedjobs.tsv
python3 -I "$(dirname "$0")/seedtimes.py" 50 $OUT/seedjobs.tsv $OUT/jobs >> $OUT/summary.txt
