#!/bin/bash
# lockslice.sh record <worktree> <outdir> <procs>            lockall --layouts 16 over every stage, each stage its own slice, joined to one record
# lockslice.sh check  <worktree> <outdir> <procs> <record>   the same builds, then compared with <record> part by part (every build must be on both sides)
M=$1; W=$2; O=$3; P=$4; mkdir -p $O; cd $W || exit 2; H=$(git rev-parse HEAD)
cat > $O/ids.mts <<E
import '$W/src/game/headlessDom.ts'; import { generateAllLevels } from '$W/src/game/worldsData.ts';
console.log(generateAllLevels().filter((c) => !c.secret).map((c) => c.id).join('\n'));
E
npx tsx $O/ids.mts > $O/ids.txt || exit 3
export O; xargs -a $O/ids.txt -P $P -I{} sh -c 'npx tsx tools/engine/lockall.ts --layouts 16 --stages {} --out $O/{}.json > $O/{}.log.txt 2>&1 || echo "SLICE RED {}"'
python3 - "$M" "$O" "$H" "${5:-}" <<'E'
import json,sys,os
m,o,h,rec=sys.argv[1:5]; ids=open(o+'/ids.txt').read().split(); d={}
for i in ids: d.update(json.load(open(f'{o}/{i}.json')))
json.dump(d,open(o+'/all.json','w')); print(f'lock: {len(d)} builds of {len(ids)} stages at {h}'); assert len(d)==len(ids)*32
if m=='check':
    w=json.load(open(rec)); print('only here:',sorted({k.split()[0] for k in d.keys()-w.keys()}) or 'none','| only in the record:',sorted({k.split()[0] for k in w.keys()-d.keys()}) or 'none')
    mv={}
    for k in d:
        if k in w:
            for p in set(d[k])|set(w[k]):
                if d[k].get(p)!=w[k].get(p): mv.setdefault(k.split()[0],{}).setdefault(p,0); mv[k.split()[0]][p]+=1
    print(f'lock: {len(ids)-len(mv)}/{len(ids)} stages unchanged')
    for s,ps in mv.items(): print(f'  {s}:',', '.join(f'{p} ({n} of 32 builds)' for p,n in sorted(ps.items())))
E
