import json,re,sys
def load(f):
    d={}
    for l in open(f):
        m=re.match(r'(\S+ \S+ \d+) errors=(.*) reach=(\[.*?\]) stats=(\{.*?\}) edges=(.*)',l)
        if m: d[m.group(1)]=(json.loads(m.group(2)),json.loads(m.group(3)),json.loads(m.group(4)),m.group(5))
    return d
b=load(sys.argv[1]); h=load(sys.argv[2])
from collections import Counter, defaultdict
reachc=Counter(); errc=Counter(); statc=Counter(); n=0; lost=defaultdict(list); errs=[]
for k in h:
    if k not in b: continue
    n+=1
    eb,rb,sb,_=b[k]; eh,rh,sh,_=h[k]
    st=k.split()[0]
    if rb!=rh: reachc[st]+=1; lost[st].append(f"{k.split(' ',1)[1]}: lost {sorted(set(rb)-set(rh))} gained {sorted(set(rh)-set(rb))}")
    if eb!=eh: errc[st]+=1; errs.append(f"{k}: base {eb} head {eh}")
    elif rb==rh and sb!=sh: statc[st]+=1
print(f"compared {n} builds")
print(f"reached ids changed: {sum(reachc.values())} builds {dict(reachc)}")
print(f"errors changed: {sum(errc.values())} builds {dict(errc)}")
print(f"stats only (same errors, same reached ids): {sum(statc.values())} builds {dict(statc)}")
for st in lost:
    print(f"  {st}: " + ' ; '.join(lost[st][:40]))
for e in errs[:20]: print('  ERR', e[:400])
