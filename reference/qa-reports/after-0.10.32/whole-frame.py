import json,sys,collections,statistics as st
d=json.load(open(sys.argv[1]))['traceEvents']
mk=[e for e in d if e['name'].startswith(('ring-','drawn-')) and 'user_timing' in e.get('cat','')]
B=[e for e in d if e['name']=='ProxyMain::BeginMainFrame' and e.get('ph')=='X']
R=collections.defaultdict(list)
for b in B:
    m=[x['name'] for x in mk if b['ts']<=x['ts']<=b['ts']+b['dur'] and x['pid']==b['pid']]
    s=[x[6:] for x in m if x.startswith('drawn-')]
    if not s: continue
    r=[x for x in m if x.startswith('ring-')]
    f=sum(e['dur'] for e in d if e['name']=='FireAnimationFrame' and e['tid']==b['tid'] and e['pid']==b['pid'] and b['ts']<=e['ts']<b['ts']+b['dur'])/1000
    R[(r[0] if r else 'no ring asked')+' / '+s[-1]].append((f,b['dur']/1000))
for k,v in sorted(R.items()): print(k.ljust(30),len(v),'frames; own code median',round(st.median(x[0] for x in v),1),'| WHOLE frame median',round(st.median(x[1] for x in v),1),'| the rest',round(st.median(x[1]-x[0] for x in v),1))
