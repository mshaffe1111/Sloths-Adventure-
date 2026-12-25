from collections import deque
def pyr(n): return [(r,c) for r in range(n) for c in range(r+1)], lambda r,c:[(r-1,c-1),(r-1,c),(r+1,c),(r+1,c+1)]
def brick(rows,w): return [(r,c) for r in range(rows) for c in range(w)], lambda r,c:[(r-1,c-1+(r%2)),(r-1,c+(r%2)),(r+1,c-1+(r%2)),(r+1,c+(r%2))]
def graph(b):
    cells,f=b; ix={p:i for i,p in enumerate(cells)}
    return cells,[[ix[q] for q in f(*p) if q in ix] for p in cells]
def dist(adj):
    n=len(adj);D=[]
    for s in range(n):
        d=[99]*n;d[s]=0;q=deque([s])
        while q:
            u=q.popleft()
            for v in adj[u]:
                if d[v]==99:d[v]=d[u]+1;q.append(v)
        D.append(d)
    return D
def solo(adj,s):
    full=(1<<len(adj))-1; st=(1<<s,s); seen={st:0};q=deque([st])
    while q:
        c,p=q.popleft()
        if c==full:return seen[(c,p)]
        for v in adj[p]:
            t=(c^(1<<v),v)
            if t not in seen: seen[t]=seen[(c,p)]+1;q.append(t)
def trail(adj,s,lag):
    # boulder lands on the step he was on `lag` hops ago, flipping it
    full=(1<<len(adj))-1; st=(1<<s,(s,)); seen={st:0};q=deque([st]);best=0
    while q:
        c,h=q.popleft(); best=max(best,bin(c).count('1'))
        if c==full:return seen[(c,h)],best
        for v in adj[h[-1]]:
            nh=h+(v,); c2=c^(1<<v); 
            if len(nh)>lag:
                b=nh[-1-lag]
                if b==v: continue
                c2^=1<<b
            nh=nh[-lag:]
            t=(c2,nh)
            if t not in seen: seen[t]=seen[(c,h)]+1;q.append(t)
    return None,best
def chase(adj,s,b0,D,beat=1,start=2):
    # boulder hops to the neighbour nearest him, after each of his hops
    full=(1<<len(adj))-1; st=(1<<s,s,-1,0); seen={st:0};q=deque([st])
    while q:
        c,p,b,k=q.popleft()
        if c==full:return seen[(c,p,b,k)]
        for v in adj[p]:
            if v==b: continue
            c2=c^(1<<v); nb=b;nk=min(k+1,start) if b<0 else (k+1)%beat
            if b<0:
                if nk>=start: nb=b0; nk=0; c2^=1<<b0
                if nb==v: continue
            elif nk==0:
                nb=min(adj[b],key=lambda w:(D[w][v],w)); c2^=1<<nb
                if nb==v: continue
            t=(c2,v,nb,nk)
            if t not in seen: seen[t]=seen[(c,p,b,k)]+1;q.append(t)
for name,b in (('pyramid 6',pyr(3)),('pyramid 10',pyr(4)),('wall 3x3',brick(3,3)),('wall 4x2',brick(4,2))):
    cells,adj=graph(b);D=dist(adj);n=len(adj)
    s=n-1
    print(name,'alone',solo(adj,s),'| follows his path, 2 behind',trail(adj,s,2),' 3 behind',trail(adj,s,3) if n<=9 else '-','| hunts him (every hop)',chase(adj,s,0,D),'(every 2nd hop)',chase(adj,s,0,D,2))
print('----- variants: he starts at the bottom right, the boulder comes in at the top after 2 hops and hunts him')
def var(adj,s,b0,D,beat,paint,stomp,freeze=3):
    n=len(adj);full=(1<<n)-1
    st=(1<<s,s,-1,0,0);seen={st:0};q=deque([st])
    while q:
        cur=q.popleft();c,p,b,k,fz=cur
        if c==full:return seen[cur],len(seen)
        for v in adj[p]:
            c2=c^(1<<v);nb,nk,nf=b,k,fz
            if b>=0 and v==b:
                if not stomp: continue
                c2=c|(1<<v); nf=freeze; nk=0   # jumped on: black and still
            elif b<0:
                nk=k+1
                if nk>=2:
                    if v==b0: continue
                    nb=b0;nk=0
                    if paint=='flip': c2^=1<<b0
                    elif paint=='red': c2&=~(1<<b0)
            elif fz>0: nf=fz-1
            else:
                nk=(k+1)%beat
                if nk==0:
                    nb=min(adj[b],key=lambda w:(D[w][v],-w))
                    if nb==v: continue
                    if paint=='flip': c2^=1<<nb
                    elif paint=='red': c2&=~(1<<nb)
            t=(c2,v,nb,nk,nf)
            if t not in seen: seen[t]=seen[cur]+1;q.append(t)
    return None,len(seen)
for name,b in (('pyramid 6',pyr(3)),('wall 3x3',brick(3,3)),('wall 4x2',brick(4,2)),('pyramid 10',pyr(4))):
    cells,adj=graph(b);D=dist(adj);n=len(adj)
    print(name)
    for paint in ('none','flip','red'):
        for beat in (1,2):
            print('  paints',paint,'every',beat,'| no jumping on it',var(adj,n-1,0,D,beat,paint,False)[0],'| may jump on it',var(adj,n-1,0,D,beat,paint,True)[0])
