# try to get under the cured plank: mash round the board and the raft, watching for feet below 1,330 between the walls
import urllib.request,re,sys,random
C=int(sys.argv[1]);pad=C in(5432,5434)
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');n=0;low=0;lowat=[];end=[]
for s in range(1,31):
  R=random.Random(s);x=R.choice((5435,5470,5549,5440));y=1228 if x==5470 else 1318
  post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x};q.y={y};q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1}})()",'ev')
  for k in range(4):
    d=R.choice((1,-1,2));a,b=(('150,280','215,280') if pad else ('90,640','150,640'))
    if d<0:a,b=(('215,280','140,280') if pad else ('150,640','90,640'))
    if d==2:a,b=(('180,260','180,330') if pad else ('120,600','120,700'))
    q=f'D1,{a} M1,{b},60 W{R.randint(0,300)}'
    for j in range(R.randint(0,3)):
      h=R.randint(60,260);q+=(f' D2,792,347 W{h} U2 W60' if pad else f' D2,300,700 M2,300,620,50 W{h} U2 W60')
    r=post(q+f' W{R.randint(0,500)} U1 W150');n+=1
    for a,b in re.findall(r'x(-?\d+) y(-?\d+)',r):
      if 5416<=int(a)<=5568 and 1335<int(b)<1510:low+=1;lowat.append((s,int(a),int(b)))
print(C,'goes',n,'seen under the plank',low,lowat[:5])
