import urllib.request,re,sys,time
C=int(sys.argv[1]);pad=C in(5432,5434);t0=time.time()
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots')
def go(d):
  a,b=(('150,280','215,280') if pad else ('90,640','150,640'))
  if d<0:a,b=(('215,280','140,280') if pad else ('150,640','90,640'))
  return f'D1,{a} M1,{b},60'
def J(h):return f'D2,792,347 W{h} U2' if pad else f'D2,300,700 M2,300,620,50 W{max(0,h-60)} U2'
# name, starts, dir, success(x,y)
P=[('A over right stump',(2645,2690,2735),1,lambda x,y:x>2805),('A over left stump',(2645,2690,2735),-1,lambda x,y:x<2575),
('B over left stump',(2625,2665,2695),-1,lambda x,y:x<2560),('C over right stump',(2835,2865),1,lambda x,y:x>2930),('D over left stump',(2985,3040,3110),-1,lambda x,y:x<2930)]
for n,xs,d,ok in P:
  y=1980 if n[0]=='A' else 2282;w=0;c=0;bad=[]
  for x in xs:
    for gap in (150,280,420):
      for lead in (0,1):   # hold the way first, or jump first and lean after
        post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x};q.y={y-2};q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1}})()",'ev');post('W150')
        h=min(gap,280);jj=f'{J(h)} W{max(0,gap-h)+20} {J(250)}'
        r=post((f'{go(d)} {jj} W600 U1 W250' if lead else f'{jj} {go(d)} W600 U1 W250'))
        q=[(int(a),int(b)) for a,b in re.findall(r'x(-?\d+) y(-?\d+)',r)];c+=1
        if any(ok(a,b) for a,b in q):w+=1
        else:bad.append((x,gap,'lead' if lead else 'after',q[-1],min(b for a,b in q)))
  print(C,n,f'{w}/{c}',bad[:4],round(time.time()-t0),flush=True)
