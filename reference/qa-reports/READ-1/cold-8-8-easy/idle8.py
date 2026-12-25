import sys,md
md.PORT={'s':int(sys.argv[1])}
import nt
from nt import *
for part in ('whole tree','The light sleepers'):
  u.raw('U1');q=u.ev("!!([...document.querySelectorAll('button')].find(b=>/%s/.test(b.innerText)))"%part)
  if not q:u.ev("document.querySelector('button').click()");u.w(200)
  u.ev("[...document.querySelectorAll('button')].find(b=>/%s/.test(b.innerText)).click()"%part);u.w(300);t0=u.T;last={}
  print('==',part,u.ev("window.__toy.engine().easy"),flush=True)
  ev=[]
  while u.T-t0<45:
    u.w(200)
    for i,b in enumerate(B()['b']):
      k=(b[1]=='over')
      if last.get(i)!=k and (k or i in last): ev.append(f'{b[0][:3]}{i} {"asleep" if k else "up"} {u.T-t0:.0f}s @{b[4]}')
      last[i]=k
  print(' ; '.join(ev),flush=True)
