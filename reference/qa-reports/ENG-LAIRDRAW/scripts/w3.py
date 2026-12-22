import json,statistics as st,sys
S='/tmp/claude-0/s/008938262845/scratchpad/'
def L(t,s,o): return json.load(open(f'{S}w3-{t}-{s}-{o}/{o}.json'))
def rel(l):
    out=[]
    for i,q in enumerate(l): out.append(q['ms']/st.median([p['ref'] for p in l[max(0,i-2):i+3]]))
    return out
for o in sys.argv[1:]:
    b=None
    for t,s in (('n','4-3'),('ab','5-8'),('n','5-8')) if len(sys.argv)<4 else ():
        try: l=L(t,s,o)
        except Exception as e: print(t,s,o,'none'); continue
        l=l; r=rel(l); z=[False]+[abs(a['vwx']-c['vwx'])>1e-3 for a,c in zip(l,l[1:])]; m=st.median(r)
        if b is None: b=m
        still=[x for x,f in zip(r,z) if not f]; mv=[x for x,f in zip(r,z) if f]; n=len(l)//8
        print(o,t,s,'all %.2fx'%(m/b),'camera size steady %.2fx (%d)'%(st.median(still)/b,len(still)),'zooming %s (%d)'%('%.2fx'%(st.median(mv)/b) if mv else '-',len(mv)),'by eighth',[round(st.median(r[i*n:(i+1)*n])/b,2) for i in range(8)],'ref %.1f'%st.median([q['ref'] for q in l]),'p90 %.2fx most %.2fx at x %d'%(sorted(r)[int(len(r)*.9)]/b,max(r)/b,l[r.index(max(r))]['x']))
