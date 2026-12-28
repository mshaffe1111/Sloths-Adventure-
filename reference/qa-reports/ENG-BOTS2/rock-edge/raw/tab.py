import json,glob,sys
rows=[json.loads(l) for f in glob.glob(f'/tmp/claude-0/s/827842345022/scratchpad/{sys.argv[1]}-*.jsonl') for l in open(f)]
print('jobs',len(rows),'errors',[(r['id'],r['s'],r['error'][:80]) for r in rows if 'error' in r],'dead ends',sum(r.get('dead',0) for r in rows))
for s in ('normal','easy'):
    q=[r for r in rows if r['s']==s and 'bad' in r]; ok=[b|{'id':r['id']} for r in q for b in r['bad'] if b['how']!='not again']; na=[(r['id'],b['x'],b['kind'] if 'kind' in b else b['way']['kind'],b['w']) for r in q for b in r['bad'] if b['how']=='not again']
    h={}; 
    for b in ok: h[b['how']]=h.get(b['how'],0)+1
    print(s,'ends',sum(r['ends'] for r in q),'in at',len(ok),'in',len({b['id'] for b in ok}),'levels of',len(q),h,'ways',sorted({b['n'] for b in ok}),'walk',sum(1 for b in ok if b['walk']),'not again',len(na),na[:12])
    per={}
    for b in ok: per.setdefault(b['id'],[]).append(b)
    print('  by level:',' '.join(f"{k}:{len(v)}/{next(r['ends'] for r in q if r['id']==k)}" for k,v in per.items()))
    for b in sorted(ok,key=lambda b:-b['after'])[:12]: print('   ',b['id'],'x',b['x'],'left end' if b['side']<0 else 'right end',b['how'],b['after'],'s, ways',b['n'],b['way'],'to',b['to'])
    if s=='easy':
        for b in ok[:12]: print('   E',b['id'],b['x'],b['how'],b['after'],b['n'],b['way'])
