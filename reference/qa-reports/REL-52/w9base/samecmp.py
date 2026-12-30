import json,sys
a,b=(json.load(open(p)) for p in sys.argv[1:3]); d=0; n=0
for k in a:
    n+=len(a[k]); 
    if a[k]!=b.get(k):
        d+=1; i=next((i for i,(x,y) in enumerate(zip(a[k],b[k])) if x!=y),-1); print('DIFFERS',k,'from second',i)
print(len(a),'runs,',n,'seconds of play,',d,'runs differ; cannot:',[k for k in a if a[k] and a[k][0].startswith('cannot')][:6])
