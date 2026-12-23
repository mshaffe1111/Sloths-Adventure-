import random,sys,time,pickle
from edges import *
seed,kind,secs=int(sys.argv[1]),sys.argv[2],float(sys.argv[3]);rng=random.Random(seed);W=8
def gen(F,nS):
    # F floors, 3 rows each (slab, two of air); the lowest slab has holes one deep over a solid row
    H=3*F+1;g=[['.']*W for _ in range(H)]  # g[y]
    for x in range(W):g[0][x]='#'
    for x in range(W):g[1][x]='#'
    for _ in range(rng.choice([0,1,1,2])):g[1][rng.randrange(W)]='.'
    if rng.random()<.35:   # a step up at one side of the ground
        a=rng.randrange(1,4);side=rng.random()<.5
        for x in range(a) if side else range(W-a,W):g[2][x]='#'
    tops=[2]
    for f in range(1,F):
        y=1+3*f;n=rng.choice([1,1,2]);cells=set()
        for _ in range(n):
            w=rng.randrange(2,6);x0=rng.randrange(0,W-w+1);cells|=set(range(x0,x0+w))
        if len(cells)>6:return None
        for x in cells:g[y][x]='#'
        if rng.random()<.3:
            x=rng.choice(sorted(cells));
            if y+1<H-1:g[y+1][x]='#'
    sup=[(x,y) for y in range(1,H) for x in range(W) if g[y][x]=='.' and g[y-1][x]=='#']
    L=rng.choice([p for p in sup if p[1]>=1+3*(F-1)] or [None]);
    if not L:return None
    sup.remove(L);low=[p for p in sup if p[1]<=3]
    if not low:return None
    go=rng.choice(low);sup.remove(go);B=rng.sample([p for p in sup if p[0] or 1],min(nS,len(sup)))
    g[L[1]][L[0]]='L';g[go[1]][go[0]]='*'
    for b in B:g[b[1]][b[0]]='S'
    return '\n'.join(''.join(r) for r in g[::-1])
F,nS,lo,hi=dict(a=(2,1,2,4),b=(2,2,3,5),c=(3,1,3,5),d=(3,2,4,7),e=(3,3,5,8))[kind]
best=[];t0=time.time();n=0
while time.time()-t0<secs:
    p=gen(F,nS)
    if not p:continue
    n+=1;r=Room('',p)
    if r.go is None:continue
    q=r.solve(6000)
    if not q or not lo<=q['rows']<=hi or q['ways']>2 or q['dead']<.4*q['places']:continue
    # every big one is needed
    if any(Room('',p[:i]+'.'+p[i+1:]).solve(6000) for i,c in enumerate(p) if c=='S'):continue
    tempt=[m for m in q['bad'] if m[0]=='L'and (r.go[0]-m[1])*m[3]>0]
    moved=len({(m[0],) for m in q['path']});edges=sum(1 for m in q['path'] if m[6]);bigrows=sum(m[0]=='S' for m in q['path'])
    sw=sum(1 for a,b in zip(q['path'],q['path'][1:]) if a[0]!=b[0])
    lone=sum(1 for i,l in enumerate(p.split('\n')) )
    score=edges*2+sw*2+(3 if tempt else 0)+3*q['dead']/q['places']+(1 if q['ways']==1 else 0)-.3*abs(q['rows']-(lo+hi)/2)-.004*q['places']
    best.append((score,p,q['rows'],q['ways'],q['places'],q['dead'],[tell(m) for m in q['path']],bool(tempt)));best.sort(key=lambda b:-b[0]);best=best[:60]
pickle.dump((n,best),open(f'out-{kind}-{seed}.pkl','wb'));print(kind,n,len(best),best[0][0] if best else None)
