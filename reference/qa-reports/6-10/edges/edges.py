import json,sys,collections,re
W={'s360':360,'s390':390,'s412':412,'w844':844,'w667':667}; tag=sys.argv[1] if len(sys.argv)>1 else 'e'; near=float(sys.argv[2]) if len(sys.argv)>2 else 6
SKIP=re.compile(r'leaves-atlas|glow|petal|spark|canvas(1024x1272|64|128|\d{1,2}x)|plate|^w\d+-|nest-|tower|rain|mist')
G=collections.OrderedDict()
for s,w in W.items():
    by=collections.defaultdict(lambda:collections.defaultdict(list)); meta={}
    for l in open(f'/tmp/edges/{tag}-{s}.jsonl'):
        r=json.loads(l); meta[(r['id'],r['i'])]=(r['cast'],r['text']); n=collections.Counter()
        for name,x0,x1,y0,y1 in r['L']:
            if SKIP.search(name) or x1-x0>w*0.98 or y1-y0<16 or x1<=0 or x0>=w and 0: continue
            n[name]+=1; by[(r['id'],r['i'])][(name,n[name])].append((r['t'],x0,x1,y0,y1))
    for pg,fs in by.items():
        for f,v in fs.items():
            x0=[q[1] for q in v]; x1=[q[2] for q in v]; c=[(a+b)/2 for a,b in zip(x0,x1)]
            if max(c)-min(c)>14: mv='moves'
            else: mv=''
            l=min(x0); r=min(w-b for b in x1)
            if min(l,r)<near: G.setdefault(pg+(f[0],),{'cast':meta[pg][0],'text':meta[pg][1]})[s]=(round(l,1) if l<near else None, round(r,1) if r<near else None, mv)
for k,v in G.items(): print(k[0],k[1],k[2],{s:v[s] for s in W if s in v},'|',v['cast'][:90],'|',v['text'][:30])
print(len(G))
print('=====')
H=collections.OrderedDict()
for k,v in G.items():
    q=H.setdefault((k[0],k[2]),{'pg':[], **{s:0 for s in W}}); q['pg'].append(k[1])
    for s in W:
        if s in v:
            m=min(z for z in v[s][:2] if z is not None)
            if m<(q[s] or 99): q[s]=m; q[s+'p']=k[1]
for k,q in H.items(): print(f"{k[0]:12} {k[1]:24}", ' '.join(f"{s}:{q[s] if q[s] else '-':>6}" for s in W), 'pages', ','.join(map(str,q['pg']))[:70], 'worst', q.get('s360p',q.get('s390p')))
