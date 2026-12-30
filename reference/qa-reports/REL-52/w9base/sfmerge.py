# sfmerge.py <base> <ours> <theirs> <out>: the recorded file lists, joined by NAMES (the numbers in them are only places in a list): each level's row is the side's that changed it; both changed it: named, not settled
import json,sys
B,O,T=(json.load(open(p)) for p in sys.argv[1:4])
nm=lambda s:{k:[[s['files'][i] for i in r] for r in v] for k,v in s['levels'].items()}
b,o,t=nm(B),nm(O),nm(T); cs=lambda v:[sorted(r) for r in v] if v else None
co=[k for k in o if cs(o[k])!=cs(b.get(k))]; ct=[k for k in t if cs(t[k])!=cs(b.get(k))]; print('lane changed',co,'main changed',ct,'gone',[k for k in b if k not in o or k not in t])
both=[k for k in co if k in ct and cs(o[k])!=cs(t[k])]; print('both',both)
for k in both: print(k,[(sorted(set(x)-set(z)),sorted(set(z)-set(x)),sorted(set(y)-set(z)),sorted(set(z)-set(y))) for x,y,z in zip(o[k],t[k],b[k])])
if both: sys.exit(1)
r={k:(o[k] if k in co else t[k]) for k in t}; r.update({k:o[k] for k in o if k not in t}); files=list(T['files'])
for v in r.values():
    for x in v:
        for f in x:
            if f not in files: files.append(f)
ix={f:i for i,f in enumerate(files)}; used={f for v in r.values() for x in v for f in x}; print('files',len(files),'unused',[f for f in files if f not in used][:9])
out='{"files":[\n'+',\n'.join(json.dumps(f) for f in files)+'\n],"levels":{\n'+',\n'.join(json.dumps(k)+':'+json.dumps([[ix[f] for f in x] for x in v],separators=(',',':')) for k,v in r.items())+'\n}}\n'
open(sys.argv[4],'w').write(out)
