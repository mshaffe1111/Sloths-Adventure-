import sys;sys.path.insert(0,'.')
from md import *
def go(k,plan,show=True):
  """plan: list of ('x',X) go on till x>=X or he is down; ('j',) jump; ('w',ms); ('d',dir)"""
  u=H(k);t0=None;o=[]
  u.held=1 if u.ev("!!window.__toy.engine().input.state.right") else (-1 if u.ev("!!window.__toy.engine().input.state.left") else 0)
  u.raw('W10');t0=u.T
  for st in plan:
    if st[0]=='x':
      last=u.x
      for i in range(120):
        u.w(50)
        if u.x>=st[1] or u.x<last-150: break
        last=u.x
    elif st[0]=='j': u.jump(st[1] if len(st)>1 else 0)
    elif st[0]=='w':
      for i in range(max(1,st[1]//100)): u.w(100)
    elif st[0]=='d': u.walk(st[1])
    o.append(f'{st}: T{u.T} x{u.x} y{u.y} v{u.vx}/{u.vy}{" air" if u.air else ""}')
  if show: print('\n'.join(o))
  import subprocess
  subprocess.run(['bash','-c',f'. ./sheet.sh; sheet m85out/{k} {t0} {u.T} 0.3 mg.jpg {9 if k=="u" else 4} {210 if k=="u" else 460}'])
  return u
