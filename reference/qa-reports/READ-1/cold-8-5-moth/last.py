from mrun import *
import sys
k=sys.argv[1]; u=H(k); u.raw('W10'); u.held=0; u.raw('U1')
def reset():
  for i in range(80):
    if not u.air and u.hp0(): break
    u.w(100)
H.hp0=lambda s:s.x>4300
def one(X,dbl,gap=250):
  u.ev("(()=>{const e=window.__toy.engine();e.lives=9;return 1})()")
  u.walk(0)
  for i in range(60):
    u.w(100)
    if not u.air and 4300<u.x<4750: break
  # walk back to 4560 if too near
  if u.x>X-60:
    u.walk(-1)
    while u.x>X-90: u.w(50)
  u.walk(1)
  while u.x<X: u.w(16)
  x0=u.x
  if X<4900: u.jump()
  if dbl: u.w(gap); u.jump()
  top=u.y
  for i in range(16):
    u.w(100); top=min(top,u.y)
    if u.vx==0 and u.vy==0 and u.air: u.walk(0); return x0,'CATCH',u.x,u.y,top
    if u.y>2300: break
  u.walk(0); return x0,'fell',u.x,u.y,top
