exec(open('tour2.py').read().rsplit("for d,w in(",1)[0].replace("print(C,'start'","(lambda *a:0)(C,'start'"))
def show(l):print(C,l,name(),pos,flush=True)
def until(d,want,cmds,mx=8):
  for k in range(1,mx+1):
    do(cmds(d));where()
    if name()==want:return k
  return None
if pos[0]<2470:do(f'{lr(1)} W{int((2490-pos[0])*4)} U1 W100');where()
for _ in range(4):
  if pos[0]>2845:break
  do(f'{lr(1)} W70 {J(260)} W30 {J(260)} W450 U1 W500');where()
do(f'{lr(1)} W900 U1 W1200');where();show('fell to')
hop=lambda t:(lambda d:f'{lr(d)} W40 {J(260)} W30 {J(260)} W{t} U1 W500')
nud=lambda t:(lambda d:f'{lr(d)} W{t} U1 W500')
k=until(-1,'2',hop(60),1);show('hop left')
for _ in range(6):
  if name()=='C':break
  do(nud(60)(-1));where()
show('nudged left')
if name()=='C':
  # C: right end, then left end
  def back():
    for _ in range(6):
      if name()=='C':return
      do(nud(60)(-1) if pos[1]<2200 else hop(60)(-1));where()
  n=0
  while name()!='D' and n<8:do(hop(200)(1));where();n+=1
  show(f'C out by its right end in {n}');back();show('back in');n=0
  do(f'{lr(-1)} W30 {J(200)} W260 U1 W600');where();show('C out by its left end, one plain hop')
  if name()!='B':
    while name()!='B' and n<6 and name()=='C':do(f'{lr(-1)} W60 {J(260)} W380 U1 W600');where();n+=1
    show(f'again {n}')
  if name()=='B':
    n=0
    while name() not in('C',) and n<8:do(f'{lr(1)} W60 {J(260)} W420 U1 W700');where();n+=1
    show(f'B out by its right end in {n}');n=0
    while name()!='B' and n<8:do(f'{lr(-1)} W60 {J(260)} W380 U1 W700');where();n+=1
    show(f'back in B {n}');n=0
    while name()=='B' and n<8:do(hop(300)(-1));where();n+=1
    show(f'B out by its left end in {n}')
