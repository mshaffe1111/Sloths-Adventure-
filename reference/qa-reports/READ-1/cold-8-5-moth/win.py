import sys;sys.path.insert(0,'.')
from mrun import *
k,easy=sys.argv[1],len(sys.argv)>2
u=H(k);u.raw('U1 U2')
def start():
  u.raw('U1 U2');u.held=0;u.raw('D1,32,32 U1 W400');q=u.ev("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/whole toy/.test(b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()")
  if not q: u.raw('D1,32,32 U1 W400');q=u.ev("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/whole toy/.test(b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()")
  u.raw(f'D1,{q[0]},{q[1]} U1 W700')
  if abs(u.x-200)>3: print('BAD START',u.x,u.y)
def run(p1,p2):
  start();u.walk(1)
  while u.x<640:u.w(16)
  u.jump()
  g=0
  while u.x<p1 and g<200:u.w(16);g+=1
  u.jump();u.w(250);g=0
  while u.x<p2 and u.y<2700 and g<250:
    q=u.x;u.w(16);g+=1
    if u.x<q-100:return 'dropped at first flower'
  a=(u.x,u.y);u.jump()
  for i in range(15):u.w(100)
  return a,'ON' if u.x>1320 and u.y<2400 else 'fell'
for p2 in (1090,1130,1230,1260,1285):print('second push',p2,run(925,p2),flush=True)
for p1 in (840,870,900,960,990,1020):print('first push',p1,run(p1,1180),flush=True)
