import urllib.request,re,sys
C=int(sys.argv[1])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('0','shots');post("(window.__play('1-1'),1)",'ev');post('W5500')
def go(up,wait,dx,ms,x0=150):
  post("(()=>{const q=window.__engine().player;q.x=400;q.y=1308;q.vx=0;q.vy=0;return 1})()",'ev');post('W400')
  r=post(f'D1,{x0},640 M1,{x0},580,{up}'+(f' W{wait}' if wait else '')+(f' M1,{x0+dx},580,{ms}' if dx else '')+' '+' '.join(['W33']*40)+' U1 W300')
  S=re.findall(r'→x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\S*)( air)?',r);air=[s for s in S if s[6]];
  if not air:return 'no jump'
  land=[i for i,s in enumerate(S) if s[6]][-1];return f"{int(S[min(land+1,len(S)-1)][0])-400:+}"
print(C,'moved sideways in the air, px. straight up only:',go(100,0,0,0))
for up in(100,250):
  for wait in(0,150,300,450):
    print(C,f'up in {up} ms, waits {wait}, leans 120 ms:',' '.join(f'{dx}px {go(up,wait,dx,120)}' for dx in(14,20,30,45,60)),'| from the right half, 45 px:',go(up,wait,45,120,280),flush=True)
