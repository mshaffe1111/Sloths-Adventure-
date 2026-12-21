import os, re, sys
roots=['src','tools']; files=[]
for r in roots:
    for d,_,fs in os.walk(r):
        if 'node_modules' in d: continue
        files += [os.path.join(d,f) for f in fs if f.endswith(('.ts','.tsx','.mjs'))]
imp=re.compile(r"""(?:import|export)[^'"]*?from\s*['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)|import\s+['"](\.[^'"]+)['"]""")
deps={}
for f in files:
    s=open(f,errors='ignore').read(); out=set()
    for m in imp.finditer(s):
        p=next(x for x in m.groups() if x); q=os.path.normpath(os.path.join(os.path.dirname(f),p))
        for c in (q, q+'.ts', q+'.tsx', q+'/index.ts'):
            if os.path.isfile(c): out.add(c); break
    deps[f]=out
targets=set(sys.argv[1:]); changed=True
reach=set(targets)
while changed:
    changed=False
    for f,ds in deps.items():
        if f not in reach and ds & reach: reach.add(f); changed=True
print('\n'.join(sorted(f for f in reach if f.endswith('.test.ts'))))
