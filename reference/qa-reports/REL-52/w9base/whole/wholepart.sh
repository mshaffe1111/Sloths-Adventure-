#!/bin/bash
# wholepart.sh <part file> <out dir> [how many at a time, 4]: one part of the whole test list, a file at a time, on the tree it is started in (its root). Run again, it goes on where it stopped.
# results.tsv: file, PASS or FAIL, tests passed, tests failed, seconds. red/: the whole output of each red file. Nothing is changed in the tree.
L=$(readlink -f "$1"); O=$2; mkdir -p "$O/red" "$O/tmp"; O=$(readlink -f "$O"); touch "$O/results.tsv"; export O
one() { f=$1; n=$(echo "$f" | tr '/' '_'); s=$(date +%s); timeout 7000 npx tsx --test "$f" > "$O/tmp/$n.log" 2>&1; r=$?; p=$(grep -m1 -oE '^# pass [0-9]+' "$O/tmp/$n.log" | grep -oE '[0-9]+'); b=$(grep -m1 -oE '^# fail [0-9]+' "$O/tmp/$n.log" | grep -oE '[0-9]+'); [ $r = 0 ] && k=PASS || { k=FAIL; cp "$O/tmp/$n.log" "$O/red/$n.log"; }; s_=$(grep -m1 -oE "^# skipped [0-9]+" "$O/tmp/$n.log" | grep -oE "[0-9]+"); rm -f "$O/tmp/$n.log"; printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$f" $k "${p:-0}" "${b:-0}" $(( $(date +%s) - s )) "${s_:-0}" >> "$O/results.tsv"; }
export -f one; echo "tree $(git rev-parse HEAD), $(git status --porcelain | wc -l) files changed"; cut -f1 "$O/results.tsv" | grep -vxFf - "$L" > "$O/todo" || true; [ -s "$O/results.tsv" ] || cp "$L" "$O/todo"
xargs -P "${3:-4}" -I{} bash -c 'one {}' < "$O/todo"
echo "asked $(wc -l < "$L"), answered $(cut -f1 "$O/results.tsv" | sort -u | wc -l), red $(grep -c '	FAIL	' "$O/results.tsv")"; grep '	FAIL	' "$O/results.tsv"; for x in "$O"/red/*.log; do [ -f "$x" ] && { echo "== $x"; grep -E "^not ok|^  error:|^    [+-] " "$x" | head -12 | cut -c1-300; }; done
exit 0
