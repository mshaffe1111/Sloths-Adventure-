import sys;sys.path.insert(0,'.')
from mrun import *
import subprocess
JS="(()=>{const e=window.__toy.engine();const q=e.pieces.find(p=>p.tree&&p.tree.beasts);return {b:(q?.tree?.beasts||[]).map(b=>[b.kind,b.mode,Math.round(b.x),Math.round(b.y),b.up,b.d]),hp:e.player.hp,lv:e.lives,t:e.gameTime,done:document.body.innerText.replace(/\\s+/g,' ').slice(0,90)}})()"
u=H('s');u.raw('W10');T0=u.T
u.held=1 if u.ev("!!window.__toy.engine().input.state.right") else (-1 if u.ev("!!window.__toy.engine().input.state.left") else 0)
def B(): return u.ev(JS)
def say(m=''): s=B();print(f'T{u.T} me {u.x},{u.y}',m,'|',' '.join(f'{b[0][:3]}:{b[1]}@{b[2]},{b[3]}' for b in s['b']),'hp',s['hp'],'lv',s['lv'],s['done'][3:],flush=True)
def to(x,tol=12,maxs=6):
  t=u.T
  while abs(u.x-x)>tol and u.T-t<maxs:
    d=1 if x>u.x else -1
    u.walk(d);far=abs(u.x-x)
    u.w(66 if far>60 else 33)
  u.walk(0);u.w(33)
def land(ms=1500):
  t=u.T
  while u.T-t<ms/1000:
    u.w(66)
    if not u.air: break
def up(side,x=None):
  """a double jump, leaning to side (-1,0,1) after the first leap"""
  u.jump(60);u.w(200)
  if side:u.walk(side)
  u.jump(60);land();u.walk(0);u.w(33)
def pic(step=0.6,cols=4,w=480,t0=None): subprocess.run(['bash','-c',f'. ./sheet.sh; sheet m88out/s {t0 or T0} {u.T} {step} mg.jpg {cols} {w}'])
def beast(kind=None,i=None):
  bs=B()['b']
  return bs[i] if i is not None else next(b for b in bs if b[0].startswith(kind) and b[1] not in('bed',))
def bump(i,floor,maxs=14,lead=0.0):
  """stand on `floor` (my own y) under beast i, follow it, and jump when it is overhead on the bough above"""
  t=u.T;tries=0
  while u.T-t<maxs:
    b=beast(i=i)
    if b[1] in('over','bed','drop'): return b[1]
    if abs(b[3]-(floor-155))<6 and b[1] in('stroll','walk'):
      if abs(b[2]-u.x)<26 and not u.air: u.walk(0);u.jump(60);tries+=1;land();say(f'bump {tries}');continue
      d=1 if b[2]>u.x else -1
      u.walk(d);u.w(50)
    else: u.walk(0);u.w(100)
  return 'late'
def f1left(R=700): to(R+305);up(-1)
def hop(side,ms=250):
  u.walk(side);u.jump(40);u.w(ms);land(900);u.walk(0);u.w(33)
def push(d,ms=1500):
  u.walk(d);t=u.T
  while u.T-t<ms/1000:u.w(100)
  u.walk(0);u.w(33)
def steer(x,ms=1600):
  """in the air: lean toward x till he lands"""
  t=u.T
  while u.T-t<ms/1000:
    if not u.air: break
    d=0 if abs(u.x-x)<14 else (1 if x>u.x else -1)
    u.walk(d);u.w(40)
  u.walk(0);u.w(33)
def upto(x):
  u.jump(60);u.w(210);u.jump(60);steer(x)
def down(x,floor=1200):
  """walk to x (over a gap) and fall to `floor`"""
  t=u.T
  while u.T-t<5 and u.y<floor-5:
    d=0 if abs(u.x-x)<14 else (1 if x>u.x else -1)
    u.walk(d);u.w(50)
  u.walk(0);land()
def bumpL(R,maxs=16,floor=1200):
  """on the ground: follow the first awake beast on the first bough and bump it; returns its index"""
  t=u.T;n=0
  while u.T-t<maxs:
    bs=B()['b'];c=[(abs(b[2]-u.x),i,b) for i,b in enumerate(bs) if abs(b[3]-(floor-155))<8 and b[1] in('stroll','walk','run')]
    if any(b[1]=='over' and abs(b[3]-(floor-155))<8 for b in bs) and n: return n
    if not c: u.walk(0);u.w(80);continue
    d,i,b=min(c)
    if d<22 and not u.air: u.walk(0);u.jump(60);n+=1;land(900);say(f'bump {n}');continue
    if not u.air: u.walk(1 if b[2]>u.x else -1)
    u.w(40)
  return 'none'
