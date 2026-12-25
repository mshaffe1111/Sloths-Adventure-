import urllib.request,re,sys
C=int(sys.argv[1]);side=sys.argv[2]=='sideways'
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
if len(sys.argv)<4:post('0','shots');post("(window.__play('1-1'),1)",'ev');post('W5500')
y=300 if side else 633
def go(x0,wait,back,ms):
  post("(()=>{const q=window.__engine().player;q.x=400;q.y=1308;q.vx=0;q.vy=0;return 1})()",'ev');post('W400')
  r=post(f'D1,{x0},{y} M1,{x0+36},{y},60 W200 M1,{x0+36},{y-56},51'+(f' W{wait}' if wait else '')+f' M1,{x0+36-back},{y-56},{ms} W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 W33 U1 W300')
  S=re.findall(r'→x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\S*)( air)?',r);k=S[-3];return ('turned' if 'L' in k[4] else 'RUNS ON' if 'R' in k[4] else 'stopped')+('' if any(s[6] for s in S) else ' NO JUMP')
for x0 in((250,440,620) if side else(120,195,280)):print(C,sys.argv[2],'finger starts at x',x0,'| runs right, flicks up, slides back:',' '.join(f'wait {w} {b}px in {m}: {go(x0,w,b,m)};' for w,b,m in((0,60,34),(0,90,34),(0,90,120),(50,90,34),(150,90,34))),flush=True)
