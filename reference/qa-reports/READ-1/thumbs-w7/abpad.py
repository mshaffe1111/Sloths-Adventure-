import urllib.request,random,re,sys,collections
from concurrent.futures import ThreadPoolExecutor
O,N,seed,cases=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);random.seed(seed)
def post(C,b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
ex=ThreadPoolExecutor(2)
def both(b,p=''):return list(ex.map(lambda C:post(C,b,p),(O,N)))
st=lambda r:(re.findall(r'\[(.*?)\]',r) or ['?'])[-1] or '-'
both('0','shots');both("(window.__play('1-1'),1)",'ev');both('W5500')
B={'J':(792,347),'P':(713,312),'K':(777,268)};tot=0;diff=[];kinds=collections.Counter()
for c in range(cases):
  both("(()=>{const e=window.__engine(),q=e.player;q.x=330;q.y=1310;e.lives=9;q.vx=0;q.vy=0;q.hp=q.maxHp;return 1})()",'ev');both('W80');h=[];pad=None;btn=None
  for k in range(random.randint(5,10)):
    w=random.choice((30,100,300,900));a=random.choice(('pad','pad','pad','btn'))
    if a=='btn':
      if btn:o=f'W{w} U2 W60';h.append(f'({w}) {btn} up');btn=None
      else:btn=random.choice('JJPK');x,y=B[btn];o=f'W{w} D2,{x+random.randint(-14,14)},{y+random.randint(-14,14)} W60';h.append(f'({w}) {btn} down')
    elif pad is None:pad=[random.randint(160,250),random.randint(235,300)];o=f'W{w} D1,{pad[0]},{pad[1]} W60';h.append(f'({w}) pad down {pad}')
    else:
      m=random.choice(('push','push','down','drift','back','up','lift','small'))
      if m=='lift':o=f'W{w} U1 W60';pad=None
      else:
        d=random.choice((-1,1));dx,dy,ms={'push':(d*random.randint(45,100),random.randint(-10,10),random.randint(60,250)),'down':(random.randint(-10,10),random.randint(40,75),random.randint(80,300)),'drift':(d*random.randint(20,60),random.randint(-8,8),random.randint(500,1200)),'back':(d*random.randint(10,40),0,150),'up':(random.randint(-10,10),-random.randint(40,75),random.randint(80,300)),'small':(d*random.randint(22,40),0,150)}[m]
        x=min(400,max(12,pad[0]+dx));y=min(380,max(150,pad[1]+dy));h.append(f'({w}) {m} {x-pad[0]:+},{y-pad[1]:+} in {ms}');pad=[x,y];o=f'W{w} M1,{x},{y},{ms} W80'
      if m=='lift':h.append(f'({w}) lift')
    a,b=map(st,both(o));tot+=1
    if a!=b:
      kinds[(h[-1].split()[1],a,b)]+=1
      if len(diff)<400:diff.append((len(h),f"old {a} new {b} | "+' > '.join(h)))
      break
  both(' '.join((['U1'] if pad else [])+(['U2'] if btn else [])+['W700']));e=list(map(st,both('W10')))
  if e!=['-','-']:diff.append((0,f'after all lifted: {e} '+' > '.join(h)))
print('steps compared',tot,'cases',cases,'differ',len(diff));print(kinds.most_common(14))
for d in sorted(diff)[:16]:print('  ',d[1][:330])
