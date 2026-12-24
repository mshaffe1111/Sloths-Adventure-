import urllib.request,re,sys,json
C=int(sys.argv[1]);pad=C in(5432,5434)
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots')
A,B=('150,280','215,280') if pad else ('90,640','150,640')
def J(hold):return f'D2,792,347 W{hold} U2' if pad else f'D2,300,700 M2,300,620,50 W{max(0,hold-60)} U2'
out=0;n=0;best=9999;res=[]
for x in (5437,5452,5468,5484):
  for d1 in (170,300):
    for push in (0,200):
      post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x};q.y=1500;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1}})()",'ev');post('W120')
      hold=min(d1,300)
      r=post(f'{J(hold)} W{max(0,d1-hold)+20} {J(260)} W{push} D1,{A} M1,{B},60 W900 U1 W400')
      ys=[int(v) for v in re.findall(r' y(-?\d+)',r)];xs=[int(v) for v in re.findall(r'x(-?\d+) y',r)];n+=1;best=min(best,min(ys));ok=ys[-1]<1450 or xs[-1]>5600
      if ok:out+=1;res.append((x,d1,push,xs[-1],ys[-1]))
print(C,'tries',n,'got out',out,'highest feet y seen at my samples',best,res[:6])
