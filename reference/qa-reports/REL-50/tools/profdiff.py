import json,sys,collections
def load(f):
    P=json.load(open(f))['profile']; N={n['id']:n for n in P['nodes']}; par={}
    for n in P['nodes']:
        for c in n.get('children',[]): par[c]=n['id']
    self=collections.Counter(); tot=collections.Counter(); dt=P['timeDeltas']
    nm=lambda n:(n['callFrame']['functionName'] or '(anon)')+' '+n['callFrame']['url'].split('/')[-1].split('?')[0]+':'+str(n['callFrame']['lineNumber']+1)
    for i,s in enumerate(P['samples']):
        d=dt[i]/1000; self[nm(N[s])]+=d; seen=set(); k=s
        while k is not None:
            m=nm(N[k])
            if m not in seen: seen.add(m); tot[m]+=d
            k=par.get(k)
    return self,tot
a,at=load(sys.argv[1]); b,bt=load(sys.argv[2]); key=lambda s:s.rsplit(':',1)[0]
def fold(c):
    r=collections.Counter()
    for k,v in c.items(): r[key(k)]+=v
    return r
for title,x,y in (('SELF ms over 30 builds',fold(a),fold(b)),('TOTAL ms (inclusive) over 30 builds',fold(at),fold(bt))):
    print('==',title,'| grew most: main -> freeze'); 
    for k,_ in sorted(((k,y[k]-x[k]) for k in set(x)|set(y) if '(program)' not in k and '(idle)' not in k and '(root)' not in k),key=lambda t:-t[1])[:18]: print(f'  {x[k]:7.0f} -> {y[k]:7.0f}  {k}')
