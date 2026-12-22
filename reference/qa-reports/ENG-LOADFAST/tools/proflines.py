import json,glob,collections,sys
def load(pat, file):
  agg=collections.Counter(); n=0
  for f in glob.glob(pat):
    n+=1; p=json.load(open(f)); nodes={x['id']:x for x in p['nodes']}
    # self time by (function, line) using positionTicks when present
    for x in p['nodes']:
      cf=x['callFrame']
      if not cf['url'].endswith(file): continue
      for t in x.get('positionTicks',[]): agg[(cf['functionName'] or '(anon)', cf['lineNumber']+1, t['line'])]+=t['ticks']
  return {k:v/n for k,v in agg.items()}
a=load(sys.argv[1], sys.argv[3]); b=load(sys.argv[2], sys.argv[3])
keys=set(a)|set(b)
for k in sorted(keys,key=lambda k:-(b.get(k,0)-a.get(k,0)))[:int(sys.argv[4])]: print(f"{a.get(k,0):6.1f} {b.get(k,0):6.1f} {b.get(k,0)-a.get(k,0):+6.1f}  {k}")
