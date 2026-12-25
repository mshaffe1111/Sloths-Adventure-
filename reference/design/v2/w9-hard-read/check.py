# written apart from wall.mjs, from the seven rules in words: same answers?
import subprocess,json,random,os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
from collections import deque
def best(text,jump=True):
    rows=text.split('\n');P=[(r,c) for r,l in enumerate(rows) for c,ch in enumerate(l) if ch in 'oSBbx'];K={(r,c):rows[r][c] for r,c in P}
    S=[p for p in P if K[p]=='S'][0];B=[p for p in P if K[p]=='B'][0]
    nb=lambda p:[q for q in ((p[0]-1,p[1]-1),(p[0]-1,p[1]+1),(p[0]+1,p[1]-1),(p[0]+1,p[1]+1)) if q in K]
    dist={}
    for s in P:
        d={s:0};q=deque([s])
        while q:
            u=q.popleft()
            for v in nb(u):
                if v not in d:d[v]=d[u]+1;q.append(v)
        dist[s]=d
    allb=frozenset(P);st=(frozenset([S]),S,None,('coming',0));seen={st:(0,1)};q=deque([st]);res=None;ways=0
    while q:
        cur=q.popleft();bl,he,bo,mode=cur;d,w=seen[cur]
        if res is not None and d>res:break
        if bl==allb:
            res=d;ways+=w;continue
        opts=[v for v in nb(he) if K[v]!='x']+([he] if he in bl else [])
        for to in opts:
            b2=set(bl);bo2=bo;m=mode
            just=False
            if to!=he:
                if bo==to and mode[0]=='hunts':
                    if not jump:continue
                    b2.add(to);m=('cold',3);just=True
                elif bo==to: pass
                else: b2^={to}
            if m[0]=='coming':
                n=min(2,m[1]+1)
                if n==2 and to!=B: bo2=B;b2^={B};m=('hunts',0)
                else:m=('coming',n)
            elif just: pass
            elif m[0]=='cold':
                left=m[1]-1
                if left<=0:
                    m=('cold',1) if to==bo else ('hunts',0)
                else:m=('cold',left)
            else:
                if m[1]==0:m=('hunts',1)
                else:
                    g=sorted(nb(bo),key=lambda v:(dist[v][to],-v[0],abs(v[1]-to[1]),-v[1]))[0]
                    if g==to:continue
                    bo2=g;b2^={g};m=('hunts',0)
            t=(frozenset(b2),to,bo2,m)
            if t not in seen:seen[t]=(d+1,w);q.append(t)
            elif seen[t][0]==d+1:seen[t]=(d+1,seen[t][1]+w)
    return res,ways
shapes=[['..o..','.o.o.','o.o.o'],['.o.o.','o.o.o','.o.o.'],['o.o.o','.o.o.','o.o.o'],['.o.o.o','o.o.o.','.o.o.o']]
random.seed(4);T=[]
for i in range(40):
    g=[list(l) for l in random.choice(shapes)];cs=[(r,c) for r,l in enumerate(g) for c,ch in enumerate(l) if ch=='o'];random.shuffle(cs)
    g[cs[0][0]][cs[0][1]]='S';g[cs[1][0]][cs[1][1]]='B'
    if i%3==0:g[cs[2][0]][cs[2][1]]='x'
    T.append('\n'.join(''.join(l) for l in g))
js="import {read,solve,RULES} from '"+HERE+"/wall.mjs';const T="+json.dumps(T)+";console.log(JSON.stringify(T.map(t=>[true,false].map(j=>{const a=solve(read(t),{...RULES,jumpOn:j});return [a.best,a.can?a.ways:0]}))))"
tmp=os.path.join(tempfile.mkdtemp(),'c.mjs');open(tmp,'w').write(js)
J=json.loads(subprocess.check_output(['node',tmp]))
bad=0
for t,j in zip(T,J):
    for k,jm in enumerate((True,False)):
        a=list(best(t,jm))
        if a!=j[k]: bad+=1; print('DIFF',t.replace('\n','/'),jm,a,j[k])
print('compared',len(T)*2,'different',bad,'; cannot be done:',sum(x[0] is None for j in J for x in j))
