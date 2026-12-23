# the sky's red minus blue, by height (5-7) or by x (5-6), film by film
import json,os,re,sys
from PIL import Image
S='/tmp/claude-0/s/006933365555/scratchpad/'
def run(d,axis,step):
    p=S+d+('/log.json' if os.path.exists(S+d+'/log.json') else '/live.json')
    R={}
    try: l=[e for e in json.load(open(S+d+'/log.json'))['log'] if e.get('x')]
    except Exception: return None
    for f in sorted(os.listdir(S+d)):
        m=re.match(r'f([\d.]+)-x',f)
        if not m: continue
        g=float(m.group(1)); e=min(l,key=lambda e:abs(e['g']-g)); b=int(e[axis]//step)*step
        px=list(Image.open(S+d+'/'+f).convert('RGB').resize((16,16)).getdata()); R.setdefault(b,[]).append(sum(p[0]-p[2] for p in px)/256)
    return {b:round(sum(v)/len(v)) for b,v in R.items()}
axis,step=sys.argv[1],int(sys.argv[2]); ds=sys.argv[3:]; r={d:run(d,axis,step) for d in ds}
print(axis,ds)
for b in sorted({b for q in r.values() if q for b in q},reverse=axis=='y'): print(b,[(r[d] or {}).get(b,'') for d in ds])
