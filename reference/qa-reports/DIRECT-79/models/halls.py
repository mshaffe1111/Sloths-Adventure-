from both import *
HALLS={
 '6 the push meets the hands':dict(cols=((0,),(1,),(0,)),solid={(1,2),(1,3),(0,2)},hd={('R',1),('R',2),('R',3)},st=1,ex=3,H=4),
 '8 the whole of him':dict(cols=((0,2),(1,3),(0,2)),solid={(1,2)},hd={('L',1),('L',2),('L',3),('R',1),('R',3)},st=3,ex=3,H=4),
 '(five floors, given up: too tall sideways)':dict(cols=((0,3),(1,4),(2,3)),solid={(0,2),(1,3),(2,1)},hd={('L',3),('L',4),('R',2),('R',3),('R',4)},st=1,ex=3,H=5)}
def report(name,cols,solid,hd,st,ex,H):
    solid=frozenset(solid);hd=frozenset(hd);s0=(cols,0,st);goal=lambda s:s[1]==H-1 and s[2]==ex
    a=study(s0,goal,H,solid,hd); print(f'{name}: {sum(map(len,cols))} pieces, {H} floors, {a["places"]} places, {a["dead"]} of them dead ends; {a["rides"]} rides; pressing at random, middle of 200: {blind(s0,goal,H,solid,hd,200)[0]} rides')
    R={}
    def rides(s):
        if goal(s): return 0
        if s not in R: R[s]=study(s,goal,H,solid,hd)['rides']
        return R[s]
    for m,s in zip([None]+a['path'],a['seq']):
        if m and m[0]=='walk' and not goal(s): pass
        vis={s};fr=[s];o={}
        while fr:
            x=fr.pop()
            for q,b in moves(x,H,solid,hd):
                if q[0]=='walk':
                    if b not in vis: vis.add(b);fr.append(b)
                else: o[f"{'ABC'[q[1]]} {q[0]}"]=min(o.get(f"{'ABC'[q[1]]} {q[0]}",99),rides(b)+(q[0]!='back')-rides(s))
        print('  ',('start' if not m else f"{'ABC'[m[1]]} {m[0]}").ljust(8),'pieces on floors',[list(q) for q in s[0]],'all four on floor',s[1],'| to ride, and the rides it costs over the best:',o)
if __name__=='__main__':
    for n,h in HALLS.items(): report(n,**h)
