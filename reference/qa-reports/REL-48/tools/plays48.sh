#!/bin/bash
# REL-48: the freeze's page plays of 4-5 and 4-6 on REL-44's pagebot44.mjs (every Dot card tapped after its read time, the page's own
# matchMedia, a fresh save: only sloth_difficulty and World 3's story flag stored; ?autostart=1&level=<id>&layout=1), vite dev in its own
# worktree at the head, PB_SHOT_X over the whole level and PB_SHOT_MS=300: a still every 0.3 s for the whole play, then contact sheets
# of every still (sheets45.py) to judge by eye. Logs and sheets to the scratch folder; the summary lines and sheets are kept by hand.
# usage: plays45.sh <head> <worktree> <outdir> [port] ["4-5 4-6"] ["adult normal upright|adult normal sideways"]
H=$1; W=$2; O=$3; P=${4:-5409}; STAGES=${5:-"4-5 4-6"}; SHAPES=${6:-"adult normal upright|adult normal sideways"}
R=/home/user/Sloths-Adventure-; Q=$R/reference/qa-reports
mkdir -p $O; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$(git rev-parse $H)" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
h=$(git rev-parse --short=9 HEAD)
npx vite --port=$P --strictPort --host=127.0.0.1 > $O/vite-$h.txt 2>&1 &
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $O/vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for st in $STAGES; do IFS="|" read -ra SH <<< "$SHAPES"; for shape in "${SH[@]}"; do
  set -- $st $shape; n=plays48-$1-$2-$3-$4; D=$O/$n-$h; mkdir -p $D
  { echo "# $n on $(git rev-parse HEAD) (vite dev in $W; REL-48 pagebot48r.mjs (REL-44 pagebot44 + taps); a fresh save; a still every 0.3 s)"; TZ=America/New_York date
    PB_SHOT_X=${PB_X:-0-99999} PB_SHOT_MS=300 node /tmp/claude-0/s/672022429593/scratchpad/tools48/pagebot48r.mjs $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $O/$n-$h.txt 2>&1
done; done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P --strictPort" | awk '{print $1}'); do kill $p; done
echo "PLAYS DONE $(TZ=America/New_York date)" >> $O/plays-done-$h.txt
