import urllib.request,re,sys
C=int(sys.argv[1]);side=sys.argv[2]=='sideways'
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');post("(window.__play('1-1'),1)",'ev');post('W9000')
y=300 if side else 633
def go(x0,bend,ms):
  post("(()=>{const q=window.__engine().player;q.x=400;q.y=1308;q.vx=0;q.vy=0;return 1})()",'ev');post('W400')
  n=max(2,round(ms/16));pts=''.join(f' M1,{x0+50-bend*(i/n)**2:.1f},{y-60*(1-(1-i/n)**2):.1f},16' for i in range(1,n+1))
  a=post(f'D1,{x0},{y} M1,{x0+50},{y},100 W200'); r=post(pts.strip()+' '+' '.join(['W33']*21)+' U1 W300')
  S=re.findall(r'→x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\S*)( air)?',r);k=S[-3]
  return f"{int(k[0])-int(S[n-1][0]):+}"+('' if 'R' in k[4] else ' TURNED' if 'L' in k[4] else ' STOPPED')+('' if any(s[6] for s in S) else ' NO JUMP')
for x0 in((250,620) if side else(110,240)):
  for ms in(64,96,144,208):print(C,sys.argv[2],'thumb lands at',x0,f'| runs right, flicks 60 up in {ms} ms, bends home by .. and stays; px on in 0.7 s:',' '.join(f'{b}: {go(x0,b,ms)};' for b in(0,20,36,50,65,80)),flush=True)
