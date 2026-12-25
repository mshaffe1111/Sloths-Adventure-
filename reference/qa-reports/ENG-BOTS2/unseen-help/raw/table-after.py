import json,glob,collections
def load(d): return [json.loads(l) for f in glob.glob(f'/tmp/claude-0/s/827842345022/scratchpad/{d}/*.jsonl') for l in open(f)]
for d in('falls','m-falls'):
    R=load(d); print('==',d,len(R),'levels, places',sum(s['n']>=2 for q in R for s in q['sites']))
    for h in('reminders','teach'):
        x=[o for q in R for o in q['lines'] if o['help']==h]; un=[o for o in x if o['seen'] is None]; t=sorted(o['seen'] for o in x if o['seen'] is not None)
        print(h,'due',len(x),'seen',len(t),'within 1.5 s',sum(v<=1500 for v in t),'median',t[len(t)//2] if t else None,'worst',t[-3:],'never',len(un),'got on first',sum(o['gone'] and o['seen'] is not None for o in x))
        if d!='falls':
            for o in un: print('   never:',o['stage'],o['x'],o['what'],o['text'][:30],'drop',o.get('dropped'),'ended',o.get('ended'),{k:round(v/1000,1) for k,v in o['wait'].items() if v>300},o['before'] and o['before']['text'][:30])
            for o in x:
                if o['seen'] and o['seen']>6000: print('   late:',o['stage'],o['x'],o['what'],o['text'][:30],o['seen'],{k:round(v/1000,1) for k,v in o['wait'].items() if v>300},o['before'] and o['before']['text'][:30])
    if d!='falls':
        g=[];b=0
        for q in R:
            for k,a in enumerate(q['all']):
                t=[z[0] for z in a if z[2]]; g+=[(y-x,q['job'][:4],k) for x,y in zip(t,t[1:])]
        print('two help lines apart, real ms: least',sorted(g)[:6],'under 6 s',sum(v[0]<6000 for v in g),'of',len(g))
        c=collections.Counter(o['text'] for q in R for o in q['lines'] if o['help']=='teach' and 'log' in o['text']); print(c)
