# what every guardian's join shares: the toy tables, the catalogue's list (made anew by catalog_master.py where reference/ is there), read from the unmerged stages. common.py <theirs>
import re,subprocess,json,sys
T=sys.argv[1]; MB=subprocess.check_output(['git','merge-base','HEAD',T],text=True).strip()
show=lambda r,f:subprocess.check_output(['git','show',f'{r}:{f}'],text=True)
f='tools/testlink/toyblank.json'; o,t,b=[json.loads(show(r,f)) for r in ('HEAD',T,MB)]
def three(o,t,b,p=''):
    out=dict(o)
    for k in t:
        if k not in o:
            if k not in b: out[k]=t[k]; print('  toyblank +',p+k)
        elif o[k]!=t[k] and t[k]!=b.get(k):
            if isinstance(o[k],dict): out[k]=three(o[k],t[k],b.get(k,{}),p+k+'/')
            elif o[k]==b.get(k): out[k]=t[k]; print('  toyblank =',p+k)
            else: print('  BOTH CHANGED, LOOK',p+k)
    for k in b:
        if k in o and k not in t and o[k]==b[k]: out.pop(k); print('  toyblank -',p+k)
    return out
open(f,'w').write(json.dumps(three(o,t,b),indent=1,ensure_ascii=False)+'\n')
f='tools/testlink/vite.testlink.config.ts'; cur=show('HEAD',f)
def entries(txt,name):
    m=re.search(r'const '+name+r': [^=]*= \{(.*?)\};',txt,re.S).group(1); d={}
    for x in re.finditer(r"'?([\w-]+)'?: ('[^']*'|/(?:\\.|[^/\\])+/\w*)",re.sub(r'/\* .*? \*/|// [^\n]*','',m)): d[x.group(1)]=x.group(2)
    return d
for name in ('TOY_APP','TOY_PAINTED'):
    o,t,b=[entries(x,name) for x in (cur,show(T,f),show(MB,f))]; add={k:v for k,v in t.items() if k not in o and k not in b}; ch=[k for k in t if k in b and t[k]!=b[k]]; gone=[k for k in b if k not in t]; print(name,len(o),'adds',list(add),'changed',ch,'gone',gone)
    for k,v in add.items(): cur=re.sub(r'(const '+name+r': [^=]*= \{ )',lambda m:m.group(1)+(k if re.fullmatch(r'\w+',k) else f"'{k}'")+': '+v+', ',cur,count=1)
open(f,'w').write(cur)
K=lambda r:json.dumps(r[:3])
names=set(subprocess.check_output(['git','ls-files','-u','--','src/game/art/inventory'],text=True).split())
for f in sorted({'src/game/art/inventory/cast.json'}|{n for n in names if n.endswith('.json')}):
    try: raw=[show(r,f) for r in (MB,'HEAD',T)]
    except subprocess.CalledProcessError: print('  LOOK: not on all sides',f); continue
    b,o,t=map(json.loads,raw); B,O,Q=({K(r):r for r in x['rows']} for x in (b,o,t))
    if o.get('cols')!=t.get('cols') or o.get('cols')!=b.get('cols'): print('  LOOK: other columns',f)
    out=[(Q[K(r)] if K(r) in Q and K(r) in B and O[K(r)]==B[K(r)] else r) for r in o['rows'] if not (K(r) in B and K(r) not in Q)]; add=[r for r in t['rows'] if K(r) not in B and K(r) not in O]; print(f.split('/')[-1]+': gone',len(o['rows'])-len(out),'new',len(add)); o['rows']=out+add; open(f,'w').write(json.dumps(o,ensure_ascii=False,separators=(',',':'))+'\n')
