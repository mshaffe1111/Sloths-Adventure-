#!/bin/bash
# series.sh <tag> <port>: 4-7 start trace, 3 runs per shape, bot plan prebuilt (PB_PREBUILD) and no bot with Right held (PB_NOBOT); 4-6 and 4-5 once per shape
tag=$1; port=$2; R=../runs/$tag; mkdir -p $R
for o in upright sideways; do
  for i in 1 2 3; do PB_PREBUILD=1 PB_GAPS=1 PB_STOP=5 timeout 300 node start47.mjs 4-7 adult normal $o $R/47-bot-$o-$i $port > $R/47-bot-$o-$i.txt 2>&1; echo EXIT $? >> $R/47-bot-$o-$i.txt; rm -f $R/47-bot-$o-$i/*.png; done
  for i in 1 2 3; do PB_NOBOT=1 PB_GAPS=1 PB_STOP=5 timeout 300 node start47.mjs 4-7 adult normal $o $R/47-nobot-$o-$i $port > $R/47-nobot-$o-$i.txt 2>&1; echo EXIT $? >> $R/47-nobot-$o-$i.txt; rm -f $R/47-nobot-$o-$i/*.png; done
  for s in 4-6 4-5; do PB_PREBUILD=1 PB_GAPS=1 PB_STOP=5 timeout 300 node start47.mjs $s adult normal $o $R/$s-bot-$o $port > $R/$s-bot-$o.txt 2>&1; echo EXIT $? >> $R/$s-bot-$o.txt; rm -f $R/$s-bot-$o/*.png; done
done
for f in $R/*.txt; do echo "$(basename $f) $(grep -o 'LARGEST [^F]*FIRST5S_OVER50 .*' $f | cut -c1-200) $(tail -1 $f)"; done > $R/SUMMARY.txt
echo EXIT 0 >> $R/SUMMARY.txt
