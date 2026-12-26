import json,sys
# attr.py name base f1 f2 f3 head : each moved row, the commits that moved it
name,*ps=sys.argv[1:]
def load(p):
    d={}
    for q in p.split(','):
        for l in open(q): r=json.loads(l); d[(r['bot'],r['setting'],r['seed'])]=r
    return d
D=[load(p) for p in ps]; n=['fix 1 (lean)','fix 2 (still spot)','fix 3 (leaf press)','fix 4 (miss side)']
tot={}; rows=[]
for k in sorted(D[0]):
    if D[0][k]==D[4][k] and all(D[i][k]==D[0][k] for i in range(5)): continue
    by=[n[i] for i in range(4) if D[i][k]!=D[i+1][k]]
    if D[0][k]!=D[4][k]:
        rows.append((k,by))
        for b in by: tot[b]=tot.get(b,0)+1
print(f"{name}: {len(rows)} rows moved base -> head; moved by: {tot}")
for i,nm in enumerate(['base']+n): print(f"   {nm}: pass {sum(r['pass'] for r in D[i].values())}/{len(D[i])}, rescues {sum(r['rescues'] for r in D[i].values())}")
for k,by in rows: print('  ',*k,f"{D[0][k]['time']} -> {D[4][k]['time']} s, rescues {D[0][k]['rescues']} -> {D[4][k]['rescues']}:",', '.join(by))
