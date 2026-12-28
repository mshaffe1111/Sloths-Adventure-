# ground.py <H> <R> <main> <files...>: joins each file on its OWN common ground: the main's version; for a file main does not have, the newest version that stands in both histories (lanes that took each other's shared parts).
import subprocess,sys,os,tempfile
g=lambda *a:subprocess.run(['git',*a],capture_output=True).stdout
H,R,M=sys.argv[1:4]
def hist(r,f):
    o=g('log','-m','--raw','--no-abbrev','--format=',r,'--',f).decode().split('\n'); L=[g('rev-parse',f'{r}:{f}').decode().strip()]
    for l in o:
        if l.startswith(':'): 
            p=l.split(); 
            for b in (p[3],p[2]):
                if set(b)!={'0'} and b not in L: L.append(b)
    return L
for f in sys.argv[4:]:
    a,b=hist(H,f),hist(R,f); c=[x for x in a if x in set(b)]
    d=tempfile.mkdtemp(); ps=[]
    mb=g('rev-parse','-q','--verify',f'{M}:{f}').decode().strip(); base=mb or (c[0] if c else None) # (a file main has: main's version, for both sides hold main; one it has not: the newest both have)
    for n,x in(('ours',a[0]),('base',base),('theirs',b[0])):
        p=os.path.join(d,n); open(p,'wb').write(g('cat-file','blob',x) if x else b''); ps.append(p)
    r=subprocess.run(['git','merge-file','-p','--diff3','-L','ours','-L','base','-L','theirs',*ps],capture_output=True)
    open(f,'wb').write(r.stdout); w=g('log','-1','--format=%h %cd %s','--date=format:%m-%d %H:%M','--find-object='+base,H,'--',f).decode().strip()[:90] if base else ''
    print(f"{f}: ground {'main' if base==mb else (base or 'none')[:10]} {'' if base==mb else w}, open spots {r.returncode if r.returncode<128 else 'ERR'}")
