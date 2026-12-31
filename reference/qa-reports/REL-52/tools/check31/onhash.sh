#!/bin/bash
# onhash.sh <hash>: what REL-52 asks of the next release's head beside the eight parts; the frozen 0.10.30 (val) is the base. Everything in $O, one summary line each in $O/sum.txt
SP=/tmp/claude-0/s/814435744300/scratchpad; H=$1; O=$SP/hash31; W=$SP/w7; mkdir -p $O; cd $W || exit 1; [ "$(git rev-parse HEAD)" = "$H" ] || { echo "w7 is not on $H"; exit 1; }
say() { echo "$(TZ=America/New_York date '+%-I:%M %p')  $*" | tee -a $O/sum.txt; }
say "tree $(git rev-parse HEAD^{tree})"
python3 $SP/split/split8.py run 0 $O/part0 > $O/part0.txt 2>&1; say "part 0: $(tail -1 $O/part0.txt)  $(grep -c '^RED' $O/part0.txt) red lines"
npx tsx $SP/split/camAB.mts $W $O/cam.json 9-2,9-3,9-4,6-8,7-2,7-9,7-10,8-1,8-10 3 80 > $O/cam.txt 2>&1; say "camera, nine levels: $(python3 -I $SP/split/camdiff.py $SP/split/camH.json $O/cam.json | tail -1)"
IDS=$(for w in 1 2 3 4 5 6 7 8 9 10; do for s in 1 2 3 4 5 6 7 8 9; do case $w-$s in 9-2|9-3|9-4|6-8|7-2|7-9|8-1|9-5|9-6|9-7|9-9) ;; *) echo -n "$w-$s,";; esac; done; done | sed 's/,$//')
npx tsx $SP/split/camAB.mts $W $O/camall.json $IDS 1 40 > $O/camall.txt 2>&1; python3 -I $SP/split/camdiff.py $SP/split/allH.json $O/camall.json > $O/camall.diff; say "camera, the others: $(tail -1 $O/camall.diff); differing: $(grep -v '^the same' $O/camall.diff | awk '{print $1,$3}' | sort -u | paste -sd,)"
for i in 0 1 2; do S=$(awk -v i=$i 'NR%3==i' $SP/stages.txt | paste -sd,); npx tsx tools/engine/lockall.ts --layouts 4 --stages $S --check $SP/lk30/base-$i.json > $O/lock-$i.txt 2>&1 & done; wait; say "lock against 0.10.30: $(cat $O/lock-*.txt | grep -oE '^\S*[0-9]+-[0-9MD]+ (normal|easy)' | sort | uniq -c | awk '{print $2,$3" x"$1}' | paste -sd,)"
# the same thumbs on the levels that are out (base: the runs of 12-28/29 on the live game, which 0.10.30 left as they were) and on 0.10.30's five
cp $SP/samePlay.mts $W/zzSame.mts; cp $SP/samePlay.mts $SP/val/zzSame.mts; F=9-1,9-2,9-3,9-4,9-8
ids() { python3 -I -c "import json; r=json.load(open('$SP/same10/val-$1.json')); print(','.join(dict.fromkeys(k.split()[0] for k in r)), max(int(k.split()[2]) for k in r), max(len(v) for v in r.values()))"; }
read A R S < <(ids a); read B _ _ < <(ids b)
(cd $W; npx tsx zzSame.mts $O/a.json $A $R $S) & (cd $W; npx tsx zzSame.mts $O/b.json $B $R $S) & (cd $W; npx tsx zzSame.mts $O/five.json $F $R $S) & (cd $SP/val; npx tsx zzSame.mts $SP/lk30/five.json $F $R $S) & wait; rm -f $W/zzSame.mts $SP/val/zzSame.mts
for n in a b; do python3 -I $SP/samecmp.py $SP/same10/val-$n.json $O/$n.json > $O/same-$n.txt; done; python3 -I $SP/samecmp.py $SP/lk30/five.json $O/five.json > $O/same-five.txt
say "same thumbs, levels that are out: $(tail -qn1 $O/same-a.txt $O/same-b.txt | cut -d';' -f1 | paste -sd'|'); differing: $(grep -h DIFFERS $O/same-a.txt $O/same-b.txt | awk '{print $2,$3}' | sort -u | paste -sd,)"
say "same thumbs, 0.10.30's five: $(tail -1 $O/same-five.txt)"
say "through"
