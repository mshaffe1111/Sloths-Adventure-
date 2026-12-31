# film.py <dist> <out> <jobs> ids..   each level on the poor line, the seconds each picture of its first view comes in after he stands
import json,subprocess,sys,re
from concurrent.futures import ThreadPoolExecutor
S='/tmp/first-view'; dist,out,jobs,*ids=sys.argv[1:]
Q=json.load(open('/home/user/Sloths-Adventure-/src/game/stageFiles.json'))
SEEN={'S-1':'w6to10'}
import os.path
def view(i):
  p=f'{S}/first-{i}.json'
  if os.path.exists(p): return json.load(open(p))
  return [Q['files'][k] for k in Q['levels'][i][3]]
def go(i):
  st=[f.split('/')[-1] for f in view(i)]
  r=subprocess.run(['node',S+'/look.mjs',dist,out,json.dumps([dict(id=i,want=st,walk='',secs=40,gap=2500)])],capture_output=True,text=True); o=r.stdout.strip()
  m=re.search(r'tap to standing ([\d.]+)',o); late=[]; part=o[o.find('IMAGES'):o.find('ROWS')]
  for q in view(i):
    b=q.split('/')[-1].rsplit('.',1)[0]
    for l in part.split('\n'):
      if re.search(r'(^|/|\s)'+re.escape(b)+r'(-[\w-]{8})?\.webp asked',l): late.append(b+' '+l.rsplit(' ',1)[1])
  open(f'{out}/{i}.log','w').write(o+r.stderr); t=re.search(r'TAPS (.*)',o); print(i,'tap to standing',m and m[1],'taps',t and t[1],'| usable after he stands:',', '.join(late) or 'none',flush=True)
import os; os.environ.update(IMGS='1',ROWS='1'); os.makedirs(out,exist_ok=True)
with ThreadPoolExecutor(int(jobs)) as p: list(p.map(go,ids))
