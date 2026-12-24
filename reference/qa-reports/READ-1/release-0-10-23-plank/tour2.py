exec(open('trip.py').read().rsplit('print(C,',1)[0].replace("sys.argv[1]","sys.argv[1]"))
import time
z={'shelf':lambda x,y:x<2530 and 1900<y<=1990,'A':lambda x,y:2615<x<2765 and 1975<y<1990,'far':lambda x,y:x>2845 and 1975<y<1990,'D':lambda x,y:x>2955 and 2275<y<2290,'C':lambda x,y:2815<x<2905 and 2275<y<2290,'B':lambda x,y:2595<x<2720 and 2275<y<2290,'foot':lambda x,y:x<2525 and y>2270}
pos=log[-1];clk=0
def where():
  global pos
  for _ in range(20):
    q=json.loads(post("JSON.stringify([Math.round(window.__engine().player.x),Math.round(window.__engine().player.y),Math.round(window.__engine().player.vy),window.__engine().player.hp,window.__engine().lives])",'ev'));q=json.loads(q) if isinstance(q,str) else q
    if q[2]==0:break
    do('W150')
  pos=(q[0],q[1]);return q
import json
def name():
  for n,f in z.items():
    if f(*pos):return n
  return '%d,%d'%pos
TAIL={('D','C'):120,('C','B'):330,('B','C'):330}
def go(d,want,mx=14):
  a=name();seq=[]
  for k in range(1,mx+1):
    x0=pos[0]
    do(f'{lr(d)} W{40+30*(k%4)} {J(260)} W30 {J(260)} W{TAIL.get((a,want),450)} U1 W500');q=where();seq.append(name())
    if name()==want or (want=='C' and name()=='B') or name()=='foot' or pos[0]<2390:break
    if want=='D' and pos[1]<1990 and pos[0]>2845:
      do(f'{lr(d)} W900 U1 W1200');where();seq.append(name()+' (walked off)')
      if name()==want:break
    if name()=='shelf' and d>0 and pos[0]<2480:do(f'{lr(1)} W{min(2500,int((2490-pos[0])*4))} U1 W100');where()
  q=where();print(f'{C} {a:>6} -> {want:5} {"yes" if name()==want else "NO "} in {k} goes, at {pos}, hearts {q[3]} lives {q[4]} | {" ".join(seq)}',flush=True);return name()==want
where();print(C,'came down by thumb to',pos,flush=True)
do(f'{lr(1)} W900 U1 W200');where()
for d,w in((1,'A'),(1,'far'),(1,'D'),(-1,'C'),(1,'D'),(-1,'C'),(-1,'B'),(1,'C'),(-1,'B'),(-1,'foot')):
  if w=='A' and pos[0]<2470:do(f'{lr(1)} W{int((2490-pos[0])*4)} U1 W100');where()
  go(d,w)
  if name()=='foot' or pos[0]<2390:break
