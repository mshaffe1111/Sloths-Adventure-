import sys,md
md.PORT={'u':5481}
from md import *
import subprocess
u=H('u');u.raw('W10');u.held=0;T0=u.T
def x(X,lim=6):
  t=u.T;l=u.x
  while u.x<X and u.T-t<lim:
    u.w(33)
    if u.x<l-150: return False
    l=u.x
  return True
def pic(a,step,cols=9,w=210,out='mg.jpg'): subprocess.run(['bash','-c',f'. ./sheet.sh; sheet m85b/u {a} {u.T} {step} {out} {cols} {w}'])
def S(m=''): print(f'T{u.T} x{u.x} y{u.y} v{u.vx}/{u.vy}{" air" if u.air else ""} {m}',flush=True)
def menu(rx):
  js="(()=>{const b=[...document.querySelectorAll('button')].find(b=>/%s/.test(b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()"%rx
  u.raw('U1 U2');u.held=0
  q=u.ev(js)
  if not q: u.raw('D1,32,32 U1 W300');q=u.ev(js)
  u.raw(f'D1,{q[0]},{q[1]} U1 W500')
def gapstart():
  menu('last gap');m=u.ev("(()=>{const s=window.__toy.engine().currentStage;return [s.greatMoth,s.platforms.map(p=>[p.x,p.y,p.width])]})()");return m
def on_last(m,back=230):
  p=m[1][-1];e=p[0]+p[2];u.ev(f"(()=>{{const p=window.__toy.engine().player;p.x={e-back};p.y={p[1]};p.vx=0;p.vy=0;return 1}})()");u.w(500);return e
def try_(off,kind='single'):
  m=gapstart();e=on_last(m)
  if kind=='stand':
    u.walk(1);x(e-off);u.walk(0);u.w(300);u.jump(40);u.walk(1)
  else:
    u.walk(1);x(e-off)
    if kind=='walk': pass
    else: u.jump()
    if kind=='double': u.w(250);u.jump()
    if kind=='tap': u.walk(0)
  j=u.x-e;top=u.y
  for i in range(24):
    u.w(100)
    if u.air and u.vx==0 and u.vy==0 and u.x>e+20: return round(j),'CATCH',u.x-m[0]['x'],u.y-m[0]['y']
    if u.y>m[1][-1][1]+450: break
  return round(j),'fell' if u.y>m[1][-1][1]+100 or u.x<e-100 else 'on the ledge',u.x-m[0]['x'],u.y-m[0]['y']
