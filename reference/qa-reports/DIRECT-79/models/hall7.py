# a new hall 7: the door is ABOVE, like hall 3's, and the way up goes DOWN first. python3 up.py seed H
from both import *
rng=random.Random(int(sys.argv[1]));H=int(sys.argv[2]);n=3;best=[];t=time.time();tried=0
while time.time()-t<60:
    k={(c,f):rng.choice('PGGS' if f<H-1 else 'SSSG') for c in range(n) for f in range(H)};cols=tuple(tuple(f for f in range(H) if k[(c,f)]=='P') for c in range(n));np=sum(map(len,cols))
    if not 2<=np<=4:continue
    solid=frozenset(q for q in k if k[q]=='S');hd=frozenset(h for h in [(w,f) for w in 'LR' for f in range(1,H)] if rng.random()<.4);g0=rng.choice(range(1,H));s0=(cols,g0,rng.choice([0,n]));ex=rng.choice([0,n]);tried+=1
    goal=lambda s:s[1]==0 and s[2]==ex
    a=study(s0,goal,H,solid,hd)
    if not a or not 3<=a['rides']<=7 or a['dead']:continue
    P=[m for m in a['path'] if m[0]!='walk']
    if not any(m[0]=='down' for m in P):continue
    b,st=blind(s0,goal,H,solid,hd)
    if st:continue
    # every piece takes part
    seq=a['seq'];use=len({m[1] for m in P});ch=sum(x!=y for x,y in zip([m[0] for m in P],[m[0] for m in P][1:]))
    # the tempting wrong: he walks to where the door is and there is no way
    best.append((b+3*use+3*ch-1.5*np-len(hd),b,a['rides'],np,cols,sorted(solid),sorted(hd),g0,s0[2],ex,a['places'],' '.join('ABC'[m[1]]+('^' if m[0]=='up' else '') for m in P)))
best.sort(key=lambda q:-q[0]);print(H,'tried',tried,'found',len(best));seen=set()
for q in best:
    if q[-1] in seen:continue
    seen.add(q[-1]);print(q[1:])
    if len(seen)>=9:break
