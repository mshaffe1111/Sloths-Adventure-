import urllib.request,re,sys,random,json
C=int(sys.argv[1]);pad=C in(5432,5434,5442,5444);x0,y0,xl=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);bias=float(sys.argv[5]) if len(sys.argv)>5 else .8;yl=int(sys.argv[6]) if len(sys.argv)>6 else None
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');res=[]
for s in range(1,9):
  R=random.Random(s);post("(window.__play('7-6'),1)",'ev');post('W5000')
  post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x0};q.y={y0-2};q.vx=0;q.vy=0;e.lives=9;return 1}})()",'ev');post('W300');out=None;T=0
  while T<60000 and not out:
    d=1 if R.random()<bias else -1;a,b=(('150,280','215,280') if pad else ('90,640','150,640'))
    if d<0:a,b=(('215,280','140,280') if pad else ('150,640','90,640'))
    seq=f'D1,{a} M1,{b},60 W{R.randint(200,900)}';T+=600
    for k in range(R.randint(0,3)):
      h=R.randint(60,260);g=R.randint(60,420);T+=h+g+80
      seq+=(f' D2,792,347 W{h} U2 W{g}' if pad else f' D2,300,700 M2,300,620,50 W{h} U2 W{g}')
    w=R.randint(100,500);seq+=f' U1 W{w}';T+=w
    for a,b in re.findall(r'x(-?\d+) y(-?\d+)',post(seq)):
      if int(a)>xl or(yl and int(b)<yl):out=round(T/1000);break
  h=post("window.__engine().player.hp+'/'+window.__engine().statHeartsLost",'ev')
  res.append((out or 'NO 60 s',h));print(C,s,res[-1],flush=True)
post('1','shots');print(C,(x0,y0),'past',xl,':',res,flush=True)
