"""ANOTHER BRANCH'S TOY IN SECONDS, without a git fetch (which took over 25 minutes in a cloud session, 12-24):
    python3 tools/testlink/toyfetch.py <branch or full hash> <a new folder>
It lays that commit's files in the folder, without reference/, android/ and the like: from this clone where it has them, the rest one by one from GitHub (gh).
Run it again into the same folder and only what changed is written. Then, in that folder:
    npm install --no-audit --no-fund --legacy-peer-deps        (or link node_modules from another one with the same package.json)
    TOY=<name> TOY_FIRST= npx vite build -c tools/testlink/vite.testlink.config.ts        -> tools/testlink/dist-toy-<name>
(build.py --toy wants a git folder, and this is not one.) Nothing in the clone is changed.
"""
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); API='repos/mshaffe1111/sloths-adventure-'; SKIP=('reference/','android/','qa-notes/','gates-int4/','.zoo/','.github/','.aistudio/')
if len(sys.argv)!=3: sys.exit(__doc__)
ref,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
def gh(*a): return subprocess.run(['gh','api',*a],capture_output=True,check=True).stdout
c=json.loads(gh(f'{API}/commits/{ref}')); sha,root=c['sha'],c['commit']['tree']['sha']
files=[]
def tree(s,pre=''):
    t=json.loads(gh(f'{API}/git/trees/{s}'+('?recursive=1' if pre else '')))
    if t.get('truncated'): sys.exit(f'tree {pre} is cut short')
    for e in t['tree']:
        p=pre+e['path']
        if e['type']=='tree' and not pre and not (p+'/').startswith(SKIP): tree(e['sha'],p+'/')
        elif e['type']=='blob': files.append((p,e['sha'],e['mode']))
tree(root)
have=subprocess.run(['git','cat-file','--batch-check=%(objecttype)'],cwd=REPO,input='\n'.join(s for _,s,_ in files).encode(),capture_output=True).stdout.decode().split('\n')
old=json.load(open(f'{out}/.exported')) if os.path.exists(f'{out}/.exported') else {}
miss=[0]
def one(a):
    (p,s,m),h=a
    if old.get(p)==s: return
    if h.startswith('blob'): b=subprocess.run(['git','cat-file','blob',s],cwd=REPO,capture_output=True,check=True).stdout
    else: miss[0]+=1; b=gh('-H','Accept: application/vnd.github.raw',f'{API}/git/blobs/{s}')
    f=os.path.join(out,p); os.makedirs(os.path.dirname(f) or '.',exist_ok=True); open(f,'wb').write(b)
    if m=='100755': os.chmod(f,0o755)
with ThreadPoolExecutor(8) as ex: list(ex.map(one,zip(files,have)))
for p in set(old)-{p for p,_,_ in files}: os.remove(os.path.join(out,p))
json.dump({p:s for p,s,_ in files},open(f'{out}/.exported','w'))
print(sha,len(files),'files,',miss[0],'from GitHub')
