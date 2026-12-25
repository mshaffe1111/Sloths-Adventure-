import json,glob,collections,sys
def load(d): return [json.loads(l) for f in glob.glob(f'/tmp/claude-0/s/827842345022/scratchpad/{d}/*.jsonl') for l in open(f)]
def kind(o):
    if o['seen'] is not None: return 'in time' if o['seen']<=1500 and not o['gone'] else 'late, got on' if o['gone'] else 'late'
    if o['heard']>=o['max']: return 'said before'
    return 'never up'
for d in ('falls','foes'):
    R=load(d)
    if not R: continue
    print('=====',d,len(R),'levels; places failed at twice or more',sum(s['n']>=2 for q in R for s in q['sites']))
    for h in('reminders','teach'):
        c=collections.Counter(); w=collections.defaultdict(collections.Counter); lev=collections.defaultdict(set); wait=[]
        for q in R:
            for o in q['lines']:
                if o['help']!=h: continue
                k=kind(o); c[k]+=1; w[int(o['stage'].split('-')[0])][k]+=1; lev[k].add(o['stage'])
                if k in('late','late, got on','never up'): wait.append((o['stage'],o['x'],o['what'],o['text'][:30],k,o['seen'],o['before'] and (o['before']['text'][:28],'WARN' if o['before']['warn'] else o['before']['kind'],o['before']['up']),{a:round(b/1000,1) for a,b in o['wait'].items() if b>500}))
        print(h,dict(c),'sum',sum(c.values())); 
        for k in lev: print('   ',k,len(lev[k]),'levels')
        for a in sorted(w): print('   World',a,dict(w[a]))
        if len(sys.argv)>1:
            for x in wait: print('     ',x)
