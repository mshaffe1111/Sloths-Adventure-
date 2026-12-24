import json,sys,statistics as st
from collections import defaultdict
R=defaultdict(dict)
for f in sys.argv[1:]:
    for r in json.load(open(f))['results']:
        t=r.get('times') or []
        n=r.get('scenario') or r.get('name') or r.get('id'); o=r.get('orient') or r.get('orientation')
        if not t: print(f,n,o,'no times',list(r)[:12]); continue
        a=st.median(q['render'] for q in t); b=st.median(q['render']+q['flush'] for q in t)
        R[(f.split('/')[-1],o)][n]=(a,b,len(t))
for k,v in R.items():
    print(k,{n:tuple(round(x,2) for x in q) for n,q in v.items()}, 'ratio render %.2f, render+flush %.2f'%(v['5-6'][0]/v['4-3'][0],v['5-6'][1]/v['4-3'][1]) if '4-3' in v and '5-6' in v else '')
