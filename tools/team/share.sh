#!/bin/bash
# One share of the whole test suite, on one exact commit (the lead, 12-23: J9's suite over four machines).
#   tools/team/share.sh <list> <hash> [jobs, 4]
# <list>: a file of test files, one a line (tools/team/sharesplit.mjs writes them). Run it from any clone of the game, as a BACKGROUND command.
# It checks the hash out clean in a folder of its own (never your working tree), installs, runs the list, and writes for each file its name,
# result and minutes. It starts no new file after an hour, so it is always done inside a session's two-hour limit; if it says NOT THROUGH, run
# the SAME command again: it goes on where it stopped. Its last lines are the count against the list, every red by name, every file missing.
# Ends 0 only when every file of the list ran and passed.
set -u
[ $# -ge 2 ] || { sed -n 2,4p "$0"; exit 2; }
LIST=$(realpath "$1") || exit 2
HASH=$2; JOBS=${3:-4}
START_MIN=${SHARE_START_MIN:-60}; FILE_SEC=${SHARE_FILE_SEC:-3300}
[[ $HASH =~ ^[0-9a-f]{40}$ ]] || { echo "the whole hash please, 40 letters and figures: '$HASH'"; exit 2; }
REPO=$(git rev-parse --show-toplevel) || exit 2
BASE=${SHARE_DIR:-$HOME/shares}/$HASH; TREE=$BASE/tree; OUT=$BASE/$(basename "$LIST" .txt)
mkdir -p "$OUT"
export OUT FILE_SEC
if ! git -C "$REPO" cat-file -e "$HASH^{commit}" 2>/dev/null; then git -C "$REPO" fetch -q origin "$HASH" || git -C "$REPO" fetch -q origin; fi
[ -d "$TREE" ] || git -C "$REPO" worktree add --detach -f "$TREE" "$HASH" >/dev/null 2>&1 || { echo "could not check out $HASH"; exit 2; }
cd "$TREE" || exit 2
[ "$(git rev-parse HEAD)" = "$HASH" ] || { echo "$TREE stands at $(git rev-parse HEAD), not $HASH"; exit 2; }
[ -z "$(git status --porcelain)" ] || { echo "$TREE is not clean:"; git status --porcelain | head; exit 2; }
# (installed once a tree; a half-made install leaves no mark and is done again)
[ -f "$BASE/installed" ] || { npm ci --no-audit --no-fund --legacy-peer-deps >"$BASE/install.txt" 2>&1 && touch "$BASE/installed"; } || { echo "npm ci failed:"; tail -5 "$BASE/install.txt"; exit 2; }
# (the art inventory's test reads two art branches, as candidate.yml fetches them; without them it checks less)
for b in art-director art-raw-2026-11-07; do
  git rev-parse -q --verify "origin/$b" >/dev/null || git fetch -q origin "$b:refs/remotes/origin/$b" || { echo "could not fetch $b"; exit 2; }
done

mapfile -t FILES < <(grep -v '^ *$' "$LIST")
N=${#FILES[@]}
[ "$N" -gt 0 ] && [ "$(printf '%s\n' "${FILES[@]}" | sort -u | wc -l)" = "$N" ] || { echo "$LIST is empty or names a file twice"; exit 2; }
one() { # one file: its output, then its line in results (written last and whole, so a file cut off half way counts as not run)
  local f=$1 k=${1//\//_} t0=$SECONDS code
  [ -f "$OUT/$k.tsv" ] && return
  # (a file started early may use what is left of the two hours: w3Tower is 35 min on CI's machine alone, over 55 on one that is full)
  local lim=$((116 * 60 - SECONDS)); [ $lim -lt "$FILE_SEC" ] && lim=$FILE_SEC
  if [ -f "$f" ]; then timeout "$lim" npx tsx --test --test-reporter=tap "$f" >"$OUT/$k.out" 2>&1; code=$?; else echo "no such file on this commit" >"$OUT/$k.out"; code=127; fi
  local p q r; p=$(grep -oE '^# pass [0-9]+' "$OUT/$k.out" | tail -1 | tr -dc 0-9); q=$(grep -oE '^# fail [0-9]+' "$OUT/$k.out" | tail -1 | tr -dc 0-9)
  case $code in 0) r=PASS;; 124) r=TIMEOUT;; 127) r=NOFILE;; *) r=RED;; esac
  [ "$r" = PASS ] && [ "${p:-0}" = 0 ] && r=EMPTY # (it "passed" and ran no case)
  printf '%s\t%s\t%s\t%s\t%s\n' "$f" "$r" "${p:-0}" "${q:-0}" "$(awk "BEGIN{printf \"%.1f\", ($SECONDS-$t0)/60}")" >"$OUT/$k.part" && mv "$OUT/$k.part" "$OUT/$k.tsv"
  [ "$r" = PASS ] || echo "$r $f"
}
why() { # under a red: each case that failed, and the first three lines of what it says
  awk '/^not ok/{print "    " substr($0,1,220); n=0; next}
       /^  error: \|-/{n=3; next}
       /^  error: /{print "        " substr($0,10,220); next}
       n>0 && NF{sub(/^ +/,""); print "        " substr($0,1,220); n--}' "$1"
}
END=$((SECONDS + START_MIN * 60))
for f in "${FILES[@]}"; do
  [ -f "$OUT/${f//\//_}.tsv" ] && continue
  while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do wait -n; done
  [ $SECONDS -ge $END ] && break
  one "$f" &
done
wait
RES=$BASE/$(basename "$LIST" .txt).results.tsv
{ printf '# %s\t%s\n' "$HASH" "$(basename "$LIST")"; for f in "${FILES[@]}"; do cat "$OUT/${f//\//_}.tsv" 2>/dev/null; done; } >"$RES"
DONE=$(grep -vc '^#' "$RES"); BAD=$(grep -v '^#' "$RES" | awk -F'\t' '$2!="PASS"' | wc -l)
echo "== $(basename "$LIST") on $HASH, node $(node -v), $JOBS side by side: $DONE of $N files run, $((DONE - BAD)) passed, $BAD not"
grep -v '^#' "$RES" | awk -F'\t' '$2!="PASS"{print $2, $1}' | while read -r r f; do echo "$r $f"; o="$OUT/${f//\//_}.out"; why "$o"; [ "$r" = TIMEOUT ] && echo "    cut off by the time limit (its minutes are in the results); its last line: $(tail -1 "$o" | cut -c1-200)"; done
if [ "$DONE" != "$N" ]; then
  echo "NOT THROUGH, $((N - DONE)) not run:"; for f in "${FILES[@]}"; do [ -f "$OUT/${f//\//_}.tsv" ] || echo "    $f"; done
  echo "run the same command again: it goes on from here"; exit 3
fi
echo "THROUGH. Results: $RES"
[ "$BAD" = 0 ]
