import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
ka,kb=set(a),set(b)
print('builds base',len(ka),'cand',len(kb),'only base',len(ka-kb),'only cand',len(kb-ka))
moved=[k for k in sorted(ka&kb) if a[k]!=b[k]]
stages=sorted({k.split(' ')[0] for k in moved})
print('builds moved',len(moved),'stages moved',len(stages),stages[:20])
for k in moved[:5]: print(k,[p for p in a[k] if a[k].get(p)!=b[k].get(p)])
