import json,statistics as st,sys
S='/tmp/claude-0/s/008938262845/scratchpad/'
def rd(f):
    try: return json.load(open(S+f))
    except Exception: return []
rows=[]
allb={}
for o,fs in (('upright',['j6a-upright.json','j6c-upright.json']),('sideways',['j6a-sideways.json','j6b-sideways.json'])):
    d=[r for f in fs for r in rd(f)]
    base=st.median([r['full'] for r in d if r['stage']=='4-3']); print(o,'4-3 median %.1f of'%base,sorted(round(r['full'],1) for r in d if r['stage']=='4-3'))
    for s in ('5-5','5-6','5-7','5-8','5-9'):
        q=[r for r in d if r['stage']==s]
        if not q: continue
        w=max(q,key=lambda r:r['full']); rows.append((st.median([r['full'] for r in q])/base,s,o,len(q),st.median([r['full'] for r in q]),w['full'],w['full']/base,w['x'],[(p['k'].split(' < ')[0],round(p['ms'],1)) for p in w['parts'][:4]]))
for r in sorted(rows,reverse=True): print('%.2fx %s %s spots %d median %.1f worst %.1f (%.2fx) at %s %s'%r)
