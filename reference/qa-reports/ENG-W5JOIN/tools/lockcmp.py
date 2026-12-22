import json,glob,sys
S='/tmp/claude-0/s/501908524124/scratchpad/lock/'; a={};b={}
for k in range(8): a.update(json.load(open(f'{S}main-{k}.json')))
for f in sys.argv[1:]: b.update(json.load(open(f)))
d={}
for k in b:
    for p in set(a.get(k,{}))|set(b[k]):
        if a.get(k,{}).get(p)!=b[k].get(p): d.setdefault(k.split()[0],set()).add(p)
st={k.split()[0] for k in b}
print('lock against live main: builds',len(b),'stages',len(st),'unchanged',len(st)-len(d),'errors',sum('error' in b[k] for k in b)); print({k:(sorted(v) if len(v)<6 else f'{len(v)} parts') for k,v in d.items()})
