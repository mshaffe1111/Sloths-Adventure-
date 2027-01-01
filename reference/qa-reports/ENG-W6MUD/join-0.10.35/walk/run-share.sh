#!/bin/bash
# run-share.sh <hash> <share number> [jobs, 4]: one share of the whole test list, each file on its own, on a full tree of <hash>.
#   bash run-share.sh prepare <hash> <share> : only makes the tree ready (do this before the start: it takes minutes and about 6 GB)
# Out: share-<n>.tsv in $OUT (exit code, file, red tests, seconds), the log of every red file beside it. Nothing is judged here: a red is read, not run away.
set -u
ONLY=""; [ "$1" = prepare ] && { ONLY=1; shift; }
H=$1; N=$2; J=${3:-4}
HERE=$(cd "$(dirname "$0")" && pwd); REPO=$(git -C "$HERE" rev-parse --show-toplevel)
OUT=${OUT:-${TMPDIR:-/tmp}/walk35}; T=$OUT/tree; mkdir -p "$OUT/logs"
git -C "$REPO" fetch -q origin "$H" || { echo "no $H on the server"; exit 1; }
if [ ! -e "$T/.git" ]; then git -C "$REPO" worktree add -q --detach --no-checkout "$T" "$H" || exit 1; git -C "$T" sparse-checkout disable 2>/dev/null; fi
git -C "$T" checkout -q -f --detach "$H" || { echo "THE TREE IS NOT WHOLE (room on the disk?)"; df -h "$OUT" | tail -1; exit 1; }
[ -e "$T/node_modules" ] || ln -s "$REPO/node_modules" "$T/node_modules"
L=$OUT/list-$N; : > "$L"; while read -r f; do [ -n "$f" ] || continue; [ -e "$T/$f" ] && echo "$f" >> "$L" || echo "not in this tree, left out: $f"; done < "$HERE/share-$N.txt"
echo "tree $(git -C "$T" rev-parse HEAD), $(git -C "$T" status --short | wc -l) changed files, share $N: $(wc -l < "$L") files; room: $(df -h "$OUT" | tail -1 | awk '{print $4}')"
[ -n "$ONLY" ] && exit 0
cd "$T"; R=$OUT/share-$N.tsv; : > "$R"; export OUT R N; : > "$OUT/skipped-$N.txt"
one() { l=$OUT/logs/$(echo "$1" | tr / _).log; t=$(date +%s); timeout 5400 npx tsx --test "$1" > "$l" 2>&1; c=$?; printf '%s\t%s\t%s\t%s\n' "$c" "$1" "$(grep -c '^not ok' "$l")" "$(( $(date +%s) - t ))" >> "$R"; grep -hiE "^ *(not )?ok .*# (SKIP|TODO)" "$l" | sed "s|^|$1: |" >> "$OUT/skipped-$N.txt"; [ $c = 0 ] && rm -f "$l"; }
export -f one; TZ=America/New_York date '+started %-I:%M %p'
xargs -a "$L" -P "$J" -I{} bash -c 'one "$1"' _ {}
TZ=America/New_York date '+ended %-I:%M %p'; echo "$(wc -l < "$R") of $(wc -l < "$L") run; red:"; grep -v '^0' "$R" || echo none; echo "skipped or to do inside green files:"; grep . "$OUT/skipped-$N.txt" || echo none
