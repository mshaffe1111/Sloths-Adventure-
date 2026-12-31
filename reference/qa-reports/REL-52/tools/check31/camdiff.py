import json,sys
A,B=[json.load(open(p)) for p in sys.argv[1:3]]
n=0
for k in A:
    a,b=A[k],B.get(k,[]); d=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y]
    if not d and len(a)==len(b): n+=1; continue
    i=d[0] if d else min(len(a),len(b)); p=lambda s:[float(q) for q in s.split()]
    pos=sum(p(a[j])[3:]!=p(b[j])[3:] for j in d); mx=max((abs(p(a[j])[1]-p(b[j])[1]) for j in d),default=0); mxx=max((abs(p(a[j])[0]-p(b[j])[0]) for j in d),default=0)
    print(k,'steps',len(a),len(b),'camera differs in',len(d),'first at',i,'up/down at most %.0f, across %.0f px'%(mx,mxx),'| his own way differs in',pos)
print('the same:',n,'of',len(A))
