"""compare.py <before dir> <after dir> [--all] : side by side, place by place; only what differs, unless --all. A stroke's answer is what he does first, how often of 3, after how many ms (middle one)."""
import sys,json,glob,os
from rows import S,PLACES
A,B=sys.argv[1:3]; ALL='--all' in sys.argv; MEAN={n:m for n,m,_,_ in S}
WANT={'up':('hop','up','lets go'),'down':('duck','down','lets go','dive'),'tap':('punch','kick'),'none':()}
def load(d): 
    r={}
    for f in glob.glob(d+'/*.json'): r.update(json.load(open(f)))
    return r
def ans(name,got):
    """(what he meant: n of 3, ms), and all he did"""
    g=[q for q in got if q['there']]; w=WANT[MEAN[name]]; t=sorted(min(q['e'][k] for k in w if k in q['e']) for q in g if any(k in q['e'] for k in w)); allk={}
    for q in g:
        for k in q['e']: allk[k]=allk.get(k,0)+1
    return len(t),(t[len(t)//2] if t else None),len(g),allk
def say(name,a):
    n,ms,g,k=a
    if MEAN[name]=='none': return ' '.join(f'{x} {c}/{g}' for x,c in k.items()) or 'nothing'
    other=[x for x in k if x not in WANT[MEAN[name]]]; return (f'{ms/1000:.2f} s'+('' if n==g else f' ({n} of {g})') if n else 'LOST')+(f" [{', '.join(other)}]" if other else '')
a,b=load(A),load(B); REP='--repeat' in sys.argv
if REP:
    for pl in PLACES:
        if pl in a and pl in b: D=[n for n,_,_,_ in S if n in a[pl] and n in b[pl] and (lambda x,y:(x[0]>0)!=(y[0]>0) or (x[1] and y[1] and abs(x[1]-y[1])>34))(ans(n,a[pl][n]),ans(n,b[pl][n]))]; O=[n for n,_,_,_ in S if n in a[pl] and n in b[pl] and ans(n,a[pl][n])[0]!=ans(n,b[pl][n])[0]]; print(pl,'answered or lost, and when (34 ms): differs in',D or 'no row','; how many of 3: differs in',O or 'no row')
    sys.exit()
for pl in PLACES:
    if pl not in a or pl not in b: continue
    L=[]; lost=[0,0]
    for name,m,_,_ in S:
        if name not in a[pl] or name not in b[pl]: continue
        x,y=ans(name,a[pl][name]),ans(name,b[pl][name])
        if m in('up','down'): lost[0]+=x[0]<x[2]; lost[1]+=y[0]<y[2]
        diff=x[0]!=y[0] or set(x[3])!=set(y[3]) or (x[1] is not None and y[1] is not None and abs(x[1]-y[1])>34)
        if diff or ALL: L.append(f'| {name} | {say(name,x)} | {say(name,y)} |{"" if diff or not ALL else " same"}')
    print(f'\n### {pl}, {PLACES[pl][0]}: strokes up or down lost or not every time: before {lost[0]}, after {lost[1]}'); print('| Stroke | Before | After |\n|---|---|---|'+''.join('\n'+l for l in L) if L else 'no difference')
if 'club' in a and 'club' in b:
    print('\n### the club, 7-4: hits of 2, pressed 0.5 / 0.3 / 0.2 s before it\n| Press | Before | After |\n|---|---|---|'); f=lambda r:' / '.join(str(sum(z=='HIT' for z in r[k])) for k in ('500','300','200'))
    for n in a['club']:
        if n in b['club']: print(f"| {n} | {f(a['club'][n])} | {f(b['club'][n])} |")
