import urllib.request,re,sys
C=int(sys.argv[1])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');post("(window.__play('1-1'),1)",'ev');post('W5500')
def go(x0,up,wait,ms):
  post("(()=>{const q=window.__engine().player;q.x=400;q.y=1308;q.vx=0;q.vy=0;return 1})()",'ev');post('W400')
  r=post(f'D1,{x0},633 M1,{x0},577,{up} W{wait} M1,{x0+60},577,{ms} '+' '.join(['W33']*40)+' U1 W300')
  S=re.findall(r'→x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\S*)( air)?',r);air=[i for i,s in enumerate(S) if s[6]]
  return f"{int(S[min(air[-1]+1,len(S)-1)][0])-400:+}" if air else 'no jump'
for x0 in(120,195,280):print(C,'finger starts at x',x0,'| px sideways in the air:',' '.join(f'up {u}ms wait {w} lean {m}ms: {go(x0,u,w,m)};' for u,w,m in((48,0,80),(48,60,80),(48,150,34),(48,250,34),(96,0,80),(96,150,34))),flush=True)
