from nt import *
import json
TREES=[dict(x=700,w=500,b=[(1,0,250),(1,370,500),(2,0,150),(2,270,500)],h=[(2,-1),(2,1),(0,1)]),
 dict(x=2700,w=560,b=[(1,0,290),(1,410,560),(2,0,150),(2,270,560),(3,0,225),(3,335,560)],h=[(3,-1),(3,1),(2,-1),(2,1),(1,-1),(1,1),(0,1)]),
 dict(x=4760,w=540,b=[(1,0,312),(1,424,540),(2,0,195),(2,325,540)],h=[(2,1),(2,-1),(1,-1),(0,1)])]
G=1200;ST=155
clock={};NB=[0];tree=0;LOG=[]
def T(i): return TREES[i]
def cur():
  for i,t in enumerate(TREES):
    if t['x']-400<u.x<t['x']+t['w']+400: return i
  return 0
def lvl(y): return round((G-y)/ST)
def seg(i,k,x):
  if k==0: return (T(i)['x'],T(i)['x']+T(i)['w'])
  for up_,a,b in T(i)['b']:
    if up_==k and T(i)['x']+a-14<=x<=T(i)['x']+b+14: return (T(i)['x']+a,T(i)['x']+b)
  return None
def gap(i,k):
  s=sorted((a,b) for up_,a,b in T(i)['b'] if up_==k);return T(i)['x']+s[0][1],T(i)['x']+s[1][0]
def side(i,k,x):
  if k==0:return 0
  a,b=gap(i,k);return -1 if x<(a+b)/2 else 1
def tick(name,t0): clock.setdefault(cur(),{});clock[cur()][name]=round(clock[cur()].get(name,0)+u.T-t0,2)
def beasts(): return B()['b']
def step_to(k,s,x=None):
  """one move on the way to bough k, side s; True when he is there"""
  i=cur();me=lvl(u.y)
  if u.air: land(900);return False
  if me==k and (k==0 or side(i,k,u.x)==s): return True
  if me>=k and not(me==k and side(i,k,u.x)!=s):
    a,b=gap(i,me); down((a+b)//2, G-ST*(me-1)); return False   # off through the gap, one floor
  if me==k: # across the same floor
    a,b=gap(i,k); tgt=(a-45) if s<0 else (b+45)
    edge=(b+12) if s<0 else (a-12)
    to(edge,10,3);u.walk(s);u.jump(60);steer(tgt,1200);return False
  a,b=gap(i,me+1)
  # a side of the next floor: the one wanted if it is the last floor up, else whichever is near
  if me+1==k: want=s
  else:
    a2,b2=gap(i,me+2);L=(seg(i,me+1,a-20) or (0,0));Rr=(seg(i,me+1,b+20) or (0,0));ol=min(L[1],b2)-max(L[0],a2);oR=min(Rr[1],b2)-max(Rr[0],a2);want=-1 if ol>=oR else 1
  sg=seg(i,me,u.x)
  if me>0 and sg and (min(sg[1],b)-max(sg[0],a))<20:
    ga,gb=gap(i,me); o=-1 if u.x>(ga+gb)/2 else 1; e=(gb+12) if o<0 else (ga-12); to(e,10,3); u.walk(o); u.jump(60); steer((ga-45) if o<0 else (gb+45),1200); return False
  x0=max(sg[0]+10,min(sg[1]-10,(a+b)/2)) if sg else u.x
  to(x0,12,3); upto(a-28 if want<0 else b+28); return False
def there(k,s,maxs=9):
  t=u.T
  while u.T-t<maxs:
    if step_to(k,s): return True
  return False
AW=('stroll','walk','run','drop','hop','start')
def wallpush(k,s,maxs=4):
  """on bough k side s: from the gap side, push toward the wall till nobody on it is over"""
  i=cur();t=u.T;a,b=gap(i,k);y=G-ST*k
  while u.T-t<maxs:
    ov=[q for q in beasts() if q[1]=='over' and abs(q[3]-y)<8 and side(i,k,q[2])==s]
    if not ov or abs(u.y-y)>40: break
    if s*(u.x-ov[0][2])>0 and all(s*(u.x-q[2])>0 for q in ov): # between them and the wall: hop back over
      u.walk(-s);u.jump(60);u.w(170);steer((a-22) if s<0 else (b+22),900);continue
    u.walk(s);u.w(60)
  u.walk(0)
def full(k,s):
  i=cur();X=T(i)['x'] if s<0 else T(i)['x']+T(i)['w'];Y=G-ST*k
  return (k,s) not in T(i)['h'] or any(q[1]=='bed' and abs(q[2]-X)<30 and abs(q[3]-Y)<12 for q in beasts())
def off(k,s,maxs=5):
  """the bed on this side is taken: from the wall side, push them over the edge"""
  i=cur();t=u.T;a,b=gap(i,k);y=G-ST*k
  while u.T-t<maxs:
    ov=[q for q in beasts() if q[1]=='over' and abs(q[3]-y)<8 and side(i,k,q[2])==s and seg(i,k,q[2])]
    if not ov or abs(u.y-y)>40: break
    if any(s*(u.x-q[2])<0 for q in ov):   # he is on the gap side: over it, toward the wall
      far=ov[0][2]+s*55; u.walk(s);u.jump(60);u.w(150);steer(far,1000);continue
    u.walk(-s);u.w(60)
  u.walk(0)
def report(): print('CLOCK',json.dumps(clock),flush=True)
def play(limit=120,verbose=True):
  t9=u.T;lastover={}
  while u.T-t9<limit:
    i=cur();s_=B();bs=s_['b']
    if s_['done'][3:].strip() and 'Play again' in s_['done']: print('END',s_['done']);break
    act=[q for q in bs if q[1] not in('bed',)]
    t0=u.T
    if not act:
      say('all in bed: to the door');
      while lvl(u.y)>0 or u.air: step_to(0,0) if not u.air else land(900)
      x0=u.x;tt=u.T;u.walk(1)
      while u.T-tt<8 and u.x<T(i)['x']+T(i)['w']+300 and u.x>x0-50: u.w(100)
      u.walk(0);u.w(800);clock.setdefault(i,{})['to the door']=round(u.T-t0,1);say('next');
      if cur()==i: print('door did not take him');break
      return
    ov=[q for q in act if q[1]=='over' and lvl(q[3])>=1 and abs(q[3]-(G-ST*lvl(q[3])))<8 and seg(cur(),lvl(q[3]),q[2])]
    if ov:
      q=min(ov,key=lambda q:abs(lvl(q[3])-lvl(u.y))*200+abs(q[2]-u.x));k=lvl(q[3]);s=side(i,k,q[2])
      if verbose: say(f'-> sleeper at {k}{"L" if s<0 else "R"}')
      n0=sum(b[1]=='bed' for b in bs)
      if not(lvl(u.y)==k and side(i,k,u.x)==s and not u.air): step_to(k,s)
      elif full(k,s): off(k,s);u.w(120)
      else: wallpush(k,s)
      n1=sum(b[1]=='bed' for b in beasts())
      tick('going to a sleeper' if n1==n0 else 'push that put one to bed',t0)
      if n1>n0: say(f'BED {n1}')
      continue
    aw=[q for q in act if q[1] in AW and 1<=lvl(q[3])<=3]
    aw=[q for q in aw if lvl(q[3])==1 or seg(i,lvl(q[3])-1,q[2])]
    if aw:
      q=min(aw,key=lambda q:abs(lvl(q[3])-1-lvl(u.y))*300+abs(q[2]-u.x));k=lvl(q[3])-1;s=side(i,k,q[2])
      if not(lvl(u.y)==k and (k==0 or side(i,k,u.x)==s)): step_to(k,s);tick('getting under one',t0);continue
      sg=seg(i,k,u.x);d=q[2]-u.x+q[5]*12
      if abs(d)<24:
        u.walk(0);u.jump(60);land(900);tick('bump',t0);say('bump');NB[0]=NB[0]+1 if q[0]=='harpy' else 0
        if NB[0]>=3: tt=u.T;u.w(5000);tick('letting a bird be',tt);NB[0]=0
        continue
      nx=u.x+(20 if d>0 else -20)
      if sg and (nx<sg[0]+8 or nx>sg[1]-8) and k>0: u.walk(0);u.w(60)
      else: u.walk(1 if d>0 else -1);u.w(50)
      tick('following underneath',t0);continue
    u.walk(0);u.w(150);tick('waiting: nobody to reach',t0)
  report()
