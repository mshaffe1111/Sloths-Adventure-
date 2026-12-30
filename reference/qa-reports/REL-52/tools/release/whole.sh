#!/bin/bash
# whole.sh <results dir> <list>: every file of the list once, one line each; run again it goes on where it stopped; the end line counts files asked and files answered
SP=/tmp/claude-0/s/814435744300/scratchpad; O=$1; L=$2; mkdir -p $O/red; touch $O/results.tsv; export OUTDIR=$O
cut -f1 $O/results.tsv | sort > $O/done; grep -vxFf $O/done $L > $O/todo; xargs -P ${P:-3} -n 1 $SP/tools/one.sh < $O/todo
echo "asked $(wc -l < $L), answered $(cut -f1 $O/results.tsv | sort -u | wc -l)"; awk -F'\t' '{split($1,a,"/"); g=(a[3]=="gen2")?"src/game/gen2":((a[1]=="tools")?"tools":((a[2]=="game")?"src/game " toupper(substr(a[3],1,1)):a[1]"/"a[2])); f[g]++; c[g]+=$3; if($2!="PASS")r[g]++} END {for(g in f) print g": "f[g]" files, "c[g]" tests, "r[g]+0" red files"}' $O/results.tsv | sort; grep -v "	PASS	" $O/results.tsv; [ "$(wc -l < $L)" = "$(cut -f1 $O/results.tsv | sort -u | wc -l)" ] && echo WHOLE || echo "NOT WHOLE"
