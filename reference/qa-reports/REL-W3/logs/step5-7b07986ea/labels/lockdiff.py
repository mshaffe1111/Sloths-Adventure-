import json,sys
def walk(x,y,p=''):
    out=[]
    if isinstance(x,dict) and isinstance(y,dict):
        for k in sorted(set(x)|set(y)): out+=walk(x.get(k),y.get(k),p+'/'+str(k))
    elif isinstance(x,list) and isinstance(y,list) and len(x)==len(y):
        for i,(u,v) in enumerate(zip(x,y)): out+=walk(u,v,p+'['+str(i)+']')
    elif x!=y: out.append(p)
    return out
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2])); d=walk(a,b)
st=sorted(set(x.split('/')[1].split(' ')[0] for x in d))
print(f"{sys.argv[1].split('lock-w1-')[1][:9]} vs {sys.argv[2].split('lock-w1-')[1][:9]}: {len(d)} paths differ; stages {st}")
