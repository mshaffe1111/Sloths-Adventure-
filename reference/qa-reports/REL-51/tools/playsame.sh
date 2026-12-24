#!/bin/bash
# playsame.sh <seeds> <procs> <tree a> <tree b>: 0.10.18's own bots over every ordinary stage outside World 5 on two trees, both settings, every tier; the rows compared run by run
S=/tmp/claude-0/s/948420356233/scratchpad; export S SEEDS=$1; A=$3; B=$4; mkdir -p $S/play/$A $S/play/$B
grep -vE "^5-|-10$" $S/lock/main/ids.txt > $S/play/ids.txt
one(){ set -- $1; cd $S/wt/$1; rm -f $S/play/$1/$2.jsonl; timeout 400 npx tsx tools/inspect/castBots.ts --stage $2 --seeds $SEEDS --setting both --rows $S/play/$1/$2.jsonl > $S/play/$1/$2.txt 2>&1; echo "$1 $2 EXIT $?" >> $S/play/exits.txt; }; export -f one; : > $S/play/exits.txt
for s in $(cat $S/play/ids.txt); do echo "$A $s"; echo "$B $s"; done | xargs -P $2 -I{} bash -c 'one "{}"'
python3 - $A $B <<'E'
import json,sys,collections
S='/tmp/claude-0/s/948420356233/scratchpad/play/'; A,B=sys.argv[1:]; n=same=0; mv=[]; miss=[]
for i in open(S+'ids.txt').read().split():
    try: a,b=[{(r['bot'],r['setting'],r['seed']):r for r in map(json.loads,open(f'{S}{t}/{i}.jsonl'))} for t in (A,B)]
    except Exception as e: miss.append(i); continue
    if a.keys()!=b.keys(): miss.append(i+' (rows differ in number)')
    for k in a.keys()&b.keys():
        n+=1
        if a[k]==b[k]: same+=1
        else: mv.append((i,*k,[(q,a[k].get(q),b[k].get(q)) for q in ('end','pass','time','rescues','hits','lives') if a[k].get(q)!=b[k].get(q)]))
c=collections.Counter(m[0] for m in mv); print('runs compared',n,'identical',same,'differ',len(mv),'| stages with a difference',dict(c),'| no comparison',miss)
for m in mv[:40]: print('  ',*m)
E
echo "exits not 0: $(grep -vc 'EXIT 0' $S/play/exits.txt)"; grep -v 'EXIT 0' $S/play/exits.txt | head
