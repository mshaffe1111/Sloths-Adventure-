#!/bin/bash
# castBots 4-1..4-6 seeds 1-12 both settings, one tree: cast.sh <tree> <label>
W=$1; L=$2; O=/home/user/cl-out/cast-$L; mkdir -p $O; cd $W
for s in 4-1 4-2 4-3 4-4 4-5 4-6; do { echo "# castBots $s seeds 1-12 both on $(git rev-parse --short HEAD) $(TZ=America/New_York date '+%-I:%M %p')"; nice -n 5 npx tsx tools/inspect/castBots.ts --stage $s --seeds 1-12 --setting both --par 2 --rows $O/rows-$s.jsonl; echo "EXIT $?"; } > $O/castbots-$s.txt 2>&1; done
echo "DONE $(TZ=America/New_York date '+%-I:%M %p')" > $O/done.txt
