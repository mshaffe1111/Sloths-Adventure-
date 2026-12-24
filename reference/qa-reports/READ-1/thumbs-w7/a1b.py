import urllib.request,re,sys
C=int(sys.argv[1])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');post("(window.__play('1-1'),1)",'ev');post('W5500')
def go(x0,up,wait,ms):
  post("(()=>{const q=window.__engine().player;q.x=400;q.y=1308;q.vx=0;q.vy=0;return 1})()",'ev');post('W400')
  r=post(f'D1,{x0},633 M1,{x0},577,{up} W{wait} M1,{x0+60},577,{ms} '+' '.join(['W33']*40)+' U1 W300')
  S=re.findall(r'→x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\S*)( air)?',r);air=[i for i,s in enumerate(S) if s[6]]
  go.last=r;return f"{int(S[min(air[-1]+1,len(S)-1)][0])-400:+}" if air else 'no jump '+r[-230:].strip()

for x0,u,w,m in((120,48,0,80),(120,48,60,80),(120,48,150,34),(195,96,0,80),(280,96,0,80)):
  print(C,x0,f'up {u} wait {w} lean {m}:',' | '.join(go(x0,u,w,m) for _ in range(5)),flush=True)
print(post("(()=>{const e=window.__engine();return JSON.stringify({hp:e.player.hp,near:e.enemies.filter(n=>Math.abs(n.x-400)<350&&!n.defeated).map(n=>[n.type,Math.round(n.x)])})})()",'ev'))
