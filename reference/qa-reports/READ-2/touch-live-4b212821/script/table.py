"""table.py <dir> : one table, a row for a stroke, a column for a place"""
import sys; sys.argv.append(sys.argv[1])
import json,glob
from rows import S,PLACES
d={}
for f in glob.glob(sys.argv[1]+'/*.json'): d.update(json.load(open(f)))
W={'up':('hop','up','lets go'),'down':('duck','down','lets go','dive'),'tap':('punch','kick'),'none':('mega','duck','down','up','hop','lets go','punch','kick')}
P=[p for p in PLACES if p in d]; N={'ground':'ground 1-4','vine':'vine 1-4','rope':'rope 3-5','cloth':'cloth 5-6','head':'head 7-4','gap':'gap 8-7','boss':'fight 4-10','root':'root 6-1','water':'water 6-1'}
print('| Stroke | '+' | '.join(N[p] for p in P)+' |\n|---'*1+'|---'*len(P)+'|')
for n,m,_,_ in S:
    c=[]
    for p in P:
        g=[q for q in d[p][n] if q['there']]; t=sorted((min((q['e'][k],k) for k in W[m] if k in q['e'])) for q in g if any(k in q['e'] for k in W[m]))
        if m=='none': k=sorted({x[1] for x in t}); c.append((('/'.join(k)+(f' {len(t)} of {len(g)}' if len(t)<len(g) else '')) if t else '-'))
        else: c.append(f"{t[len(t)//2][0]/1000:.2f}"+(f' ({len(t)} of {len(g)})' if len(t)<len(g) else '') if t else '**lost**')
    print(f'| {n} | '+' | '.join(c)+' |')
