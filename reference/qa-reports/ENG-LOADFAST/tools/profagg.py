import json,glob,collections,sys
def load(pat):
  agg=collections.Counter(); tot=collections.Counter(); n=0
  for f in glob.glob(pat):
    n+=1; p=json.load(open(f)); nodes={x['id']:x for x in p['nodes']}
    parent={}
    for x in p['nodes']:
      for c in x.get('children',[]): parent[c]=x['id']
    dt=collections.Counter()
    for s,t in zip(p['samples'],p['timeDeltas']): dt[s]+=t
    def name(i):
      cf=nodes[i]['callFrame']; return (cf['functionName'] or '(anon)')+' '+cf['url'].split('/')[-1]
    for i,us in dt.items():
      agg[name(i)]+=us
      # inclusive: walk up, count each distinct name once
      seen=set(); j=i
      while j is not None:
        nm=name(j)
        if nm not in seen: tot[nm]+=us; seen.add(nm)
        j=parent.get(j)
  return {k:v/n/1000 for k,v in agg.items()},{k:v/n/1000 for k,v in tot.items()}
a,ai=load(sys.argv[1]); b,bi=load(sys.argv[2])
mode=sys.argv[3] if len(sys.argv)>3 else 'self'
A,B=(a,b) if mode=='self' else (ai,bi)
keys=set(A)|set(B)
rows=sorted(keys,key=lambda k:-(B.get(k,0)-A.get(k,0)))
print(mode,'A_ms B_ms diff')
for k in rows[:int(sys.argv[4]) if len(sys.argv)>4 else 30]: print(f"{A.get(k,0):7.2f} {B.get(k,0):7.2f} {B.get(k,0)-A.get(k,0):+6.2f}  {k}")
print('total self', round(sum(a.values()),1), round(sum(b.values()),1))
