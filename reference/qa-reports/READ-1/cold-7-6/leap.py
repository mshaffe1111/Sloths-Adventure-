import urllib.request,re,sys
C=int(sys.argv[1]);pad=C in(5442,)
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');post("(window.__play('7-6'),1)",'ev');post('W5300')
R='D1,150,280 M1,215,280,60' if pad else 'D1,90,640 M1,150,640,60'
def J(h):return f'D2,792,347 W{h} U2' if pad else f'D2,300,700 M2,300,620,50 W{max(0,h-60)} U2'
for hold,n in((450,'held, as Dot says'),(120,'a short tap')):
  o=[]
  for w in (420,480,540,600,660,720,780):
    post("(()=>{const e=window.__engine(),q=e.player;q.x=8840;q.y=2538;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;e.checkpointX=8800;return 1})()",'ev');post('W1300')
    r=post(f'{R} W{w} {J(hold)} '+' '.join(['W50']*10)+' U1')
    S=re.findall(r'x(-?\d+) y(-?\d+) v\S+ \[\w*\](\S*)( air)?',r);q=[(int(a),int(b)) for a,b,_,_ in S];g=[int(a) for a,b,_,i in S if not i and int(a)>9120 and int(b)<=2541]
    o.append((9070-q[2][0],'lands %d'%g[0] if g else 'falls'))
    post('W2500')
  print(C,n,o,flush=True)
post('1','shots')
