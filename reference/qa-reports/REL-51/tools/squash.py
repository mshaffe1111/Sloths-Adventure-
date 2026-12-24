#!/usr/bin/env python3
"""squash.py <head> <lane-hash> <merge-base> <tag> <lane-name> <msgfile>
One commit whose only parent is <head>: the 3-way merge of <lane>, report pictures and files over 1 MiB left out of reference/ and
named in each folder's STILLS-OFF-MAIN.md. Prints the new commit. Touches no branch and no working file."""
import subprocess, sys, os, tempfile, collections
R='/home/user/Sloths-Adventure-'
def g(*a, inp=None, env=None):
    e=dict(os.environ); e.update(env or {})
    p=subprocess.run(['git','-C',R,*a],input=inp,capture_output=True,env=e)
    if p.returncode: sys.exit(f"git {' '.join(a[:3])}: {p.stderr.decode()}\n{p.stdout.decode()[-2000:]}")
    return p.stdout
head,lane,base,tag,name,msgf=sys.argv[1:7]
tree=g('merge-tree','--write-tree',f'--merge-base={base}',head,lane).decode().split('\n')[0]
PIC=('.png','.jpg','.jpeg','.webp','.gif','.mp4','.webm')
raw=g('diff','--raw','--no-renames','--abbrev=40','-z',head,tree,'--','reference/').decode().split('\0')
off=collections.defaultdict(list); items=[]
for i in range(0,len(raw)-1,2):
    m=raw[i].split(); path=raw[i+1]
    if m[4]!='D': items.append((m[3],path,m[4]))
sizes=g('cat-file','--batch-check=%(objectsize)',inp='\n'.join(x[0] for x in items).encode()).decode().split()
drop=[]
for (b,p,st),s in zip(items,sizes):
    if not p.startswith('reference/qa-reports/'):
        if int(s)>1048576: print('OVER 1 MiB OUTSIDE qa-reports, KEPT:',p,s,file=sys.stderr)
        continue
    if p.lower().endswith(PIC) or int(s)>1048576:
        if st=='M': print('MODIFIED, kept:',p,s,file=sys.stderr); continue
        drop.append(p); d='/'.join(p.split('/')[:3]); off[d].append((p[len(d)+1:],int(s)))
idx=tempfile.mktemp(); env={'GIT_INDEX_FILE':idx}
g('read-tree',tree,env=env)
g('update-index','-z','--force-remove','--stdin',inp=('\0'.join(drop)+'\0').encode() if drop else b'',env=env)
for d,fs in sorted(off.items()):
    f=d+'/STILLS-OFF-MAIN.md'
    p=subprocess.run(['git','-C',R,'show',f'{tree}:{f}'],capture_output=True)
    old=p.stdout.decode() if p.returncode==0 else '# Left off main (report pictures and files over 1 MiB)\n'
    new=old.rstrip('\n')+f"\n\n## REL-51 (0.10.19), {tag}: {name}, from tip {lane[:9]}\nEach file below stays on that line's history (git show {lane[:9]}:{d}/<path>); it is not on main.\n"
    new+=''.join(f'- {n} ({s} B)\n' for n,s in sorted(fs))
    h=g('hash-object','-w','--stdin',inp=new.encode()).decode().strip()
    g('update-index','--add','--cacheinfo',f'100644,{h},{f}',env=env)
t2=g('write-tree',env=env).decode().strip(); os.unlink(idx)
print(f'left off: {len(drop)} files in {len(off)} folders',file=sys.stderr)
msg=open(msgf).read().replace('@@N@@',str(len(drop)))
print(g('commit-tree',t2,'-p',head,'-F','-',inp=msg.encode()).decode().strip())
