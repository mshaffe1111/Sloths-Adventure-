import urllib.request,re,sys,random
C=int(sys.argv[1]);pad=C in(5432,5434);x0,y0=int(sys.argv[2]),int(sys.argv[3]);lo,hi=int(sys.argv[4]),int(sys.argv[5])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');res=[]
for s in range(1,9):
  R=random.Random(s);post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x0};q.y={y0-2};q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1}})()",'ev');post('W200');out=None;T=0;js=0
  while T<45000 and not out:
    d=R.choice((1,-1));a,b=(('150,280','215,280') if pad else ('90,640','150,640'))
    if d<0:a,b=(('215,280','140,280') if pad else ('150,640','90,640'))
    seq=f'D1,{a} M1,{b},60';T+=80
    for k in range(R.randint(1,4)):
      h=R.randint(60,260);g=R.randint(60,420);js+=1
      seq+=(f' D2,792,347 W{h} U2 W{g}' if pad else f' D2,300,700 M2,300,620,50 W{h} U2 W{g}');T+=h+g+80
    w=R.randint(100,500);seq+=f' U1 W{w}';T+=w
    for a,b in re.findall(r'x(-?\d+) y(-?\d+)',post(seq)):
      if not lo<=int(a)<=hi:out=(round(T/1000),js,int(a),int(b));break
  res.append(out)
print(C,(x0,y0),'out after (s, jumps):',[r[:2] if r else 'NO in 45 s' for r in res],flush=True)
