import json,sys
def load(p):
    d={}
    for l in open(p):
        l=l.strip()
        if not l: continue
        r=json.loads(l); d[(r['bot'],r['setting'],r['seed'])]=r
    return d
b=load(sys.argv[1]); h=load(sys.argv[2])
keys=sorted(set(b)&set(h))
mv=[(k,h[k]['time']-b[k]['time']) for k in keys]
moved=[m for m in mv if abs(m[1])>=0.05]
print(f"runs {len(keys)}; time moved {len(moved)}; faster {sum(1 for m in moved if m[1]<0)}, slower {sum(1 for m in moved if m[1]>0)}")
from collections import defaultdict
g=defaultdict(list)
for (bot,st,seed),d in moved: g[(bot,st)].append(d)
for k,v in sorted(g.items()):
    v=sorted(v); print(f"  {k[0]}/{k[1]}: {len(v)} moved, change min {v[0]:+.1f} s, median {v[len(v)//2]:+.1f} s, max {v[-1]:+.1f} s")
print("rescues base", sum(b[k]['rescues'] for k in keys), "head", sum(h[k]['rescues'] for k in keys), "; pass base", sum(b[k]['pass'] for k in keys), "head", sum(h[k]['pass'] for k in keys))
print("min time head", min(h[k]['time'] for k in keys))
