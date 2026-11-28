#!/bin/bash
# usage: shard.sh <00|01|02>  (D168 set shard on the frozen merge tree)
O=/home/user/wt-d603-out; cd /home/user/wt-d603
timeout 5400 npx tsx --test $(cat $O/land-shard-$1) > $O/land-run-$1.txt 2>&1; echo EXIT $? >> $O/land-run-$1.txt
grep -hE "^# (tests|pass|fail|cancelled|todo)|^EXIT" $O/land-run-$1.txt
