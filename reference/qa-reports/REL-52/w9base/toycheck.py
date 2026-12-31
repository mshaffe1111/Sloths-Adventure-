# toycheck.py <ours> <theirs> <result>: every toy name and every painted row of either side is in the result once, with its side's own words
import re,sys
def rows(p):
    s=open(p).read(); a=re.search(r"const TOY_APP: Record<string, string> = \{(.*?)\};\n",s,re.S)[1]; app=dict(re.findall(r"(?:'([^']+)'|(\w+)): '(src/toy/[^']+)'",a) and [((m[0] or m[1]),m[2]) for m in re.findall(r"(?:'([^']+)'|(\w+)): '(src/toy/[^']+)'",a)]); n=[(m[0] or m[1]) for m in re.findall(r"(?:'([^']+)'|(\w+)): '(src/toy/[^']+)'",a)]
    q=re.search(r"const TOY_PAINTED: Record<string, RegExp> = \{(.*?)\};\n",s,re.S)[1]; pr=re.findall(r"(?:'([\w-]+)'|\b(\w+)): (/\\/.*?/|HOME84)(?=,| )",q); return app,n,{(m[0] or m[1]):m[2] for m in pr},[(m[0] or m[1]) for m in pr]
o,t,r=(rows(p) for p in sys.argv[1:4]); bad=0
for i,w in((0,'app'),(2,'painted')):
    for side,x in(('ours',o),('theirs',t)):
        for k,v in x[i].items():
            if r[i].get(k)!=v: bad+=1; print(w,side,k,'MISSING' if k not in r[i] else 'DIFFERS',v[:200],'|',str(r[i].get(k))[:200])
for i,w in((1,'app'),(3,'painted')):
    d={k for k in r[i] if r[i].count(k)>1}; 
    if d: bad+=1; print(w,'TWICE',d)
print('toys',len(r[0]),'painted',len(r[2]),'bad',bad)
