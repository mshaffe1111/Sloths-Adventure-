import json,sys
from collections import OrderedDict
for p in sys.argv[1:]:
    for q in json.load(open(p)):
        r=q['r'][:q['info']['frames']]; off=0; seen=OrderedDict(); two=0; ms={}
        for x in r:
            l=x[5]
            if not l: continue
            mix=lambda a,b,k:{a:(1-k)+(k if a==b else 0),**({b:k} if a!=b else {})}
            v,d=mix(*l[:3]),mix(*l[3:]); o=max(abs(v.get(m,0)-d.get(m,0)) for m in set(v)|set(d)); off+=o>0.1
            blend=l[3]!=l[4] and 0.02<l[5]<0.98; two+=blend; key=(l[3] if l[5]<0.5 else l[4]); seen[key]=seen.get(key,0)+1; ms.setdefault('two lights' if blend else 'one',[]).append(x[0])
        s=lambda a:f"{sorted(a)[len(a)//2]:.1f}/{sorted(a)[int(len(a)*.95)]:.1f} ms ({len(a)})"
        print(p.split('/')[-1],q['name'],q['id'],'frames by the light drawn:',dict(seen),'| more than 10% off the light asked:',off,'of',len(r),'| ',{k:s(v) for k,v in ms.items()})
