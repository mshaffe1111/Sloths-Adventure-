import json,sys
def load(p): 
    d={}
    for l in open(p):
        r=json.loads(l); d[(r['bot'],r['setting'],r['seed'])]=r
    return d
for pair in sys.argv[1:]:
    name,a,b=pair.split('=')
    A,B=load(a),load(b); assert A.keys()==B.keys(),(len(A),len(B))
    ps=lambda D:sum(r['pass'] for r in D.values()); rs=lambda D:sum(r['rescues'] for r in D.values()); st=lambda D:sum(r['end']!='shrine' for r in D.values()); lv=lambda D:sum(r['lives'] for r in D.values())
    mv=[k for k in sorted(A) if A[k]!=B[k]]
    worse=[k for k in mv if (A[k]['pass'] and not B[k]['pass']) or B[k]['rescues']>A[k]['rescues']]
    print(f"{name}: {len(A)} rows | pass {ps(A)} -> {ps(B)} | rescues {rs(A)} -> {rs(B)} | not at the shrine {st(A)} -> {st(B)} | lives lost {lv(A)} -> {lv(B)} | moved {len(mv)}, worse {len(worse)}")
    for k in mv:
        x,y=A[k],B[k]
        print('   ',*k,f"{x['time']} -> {y['time']} s, rescues {x['rescues']} -> {y['rescues']}, lives {x['lives']} -> {y['lives']}, hits {x['hits']} -> {y['hits']}",x.get('rescueXs') or '',x.get('rescueWhat') or '','->' if y['rescues'] else '',y.get('rescueXs') or '',y.get('rescueWhat') or '')
