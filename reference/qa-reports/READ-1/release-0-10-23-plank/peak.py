import sys,re
sys.argv=['x',sys.argv[1]];exec(open('cel.py').read().split('# name, starts')[0])
rec="(()=>{const e=window.__engine();window.__mn=1e9;if(!window.__hk){window.__hk=1;const q=e.player;let y=q.y;Object.defineProperty(q,'y',{get(){return y},set(v){y=v;if(v<window.__mn)window.__mn=v},configurable:true})}return 1})()"
best={}
for d in (1,-1):
 for gap in (200,260,320,380,440):
  for h2 in (250,450):
   post("(()=>{const e=window.__engine(),q=e.player;q.x=2690;q.y=1978;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1})()",'ev');post('W200');post(rec,'ev')
   r=post(f'{go(d)} {J(min(gap,300))} W{max(0,gap-min(gap,300))} {J(h2)} W700 U1 W200')
   mn=float(post('window.__mn','ev'));e=re.findall(r'x(-?\d+) y(-?\d+)',r)[-1];best[(d,gap,h2)]=(round(1980-mn),e)
for k,v in sorted(best.items(),key=lambda z:-z[1][0])[:8]:print(C,k,'rise',v[0],'ended',v[1])
post("(()=>{const e=window.__engine(),q=e.player;q.x=2690;q.y=1978;q.vx=0;q.vy=0;return 1})()",'ev')
for i in range(6):
  r=post('W10000');print(r[-70:].strip(),post("JSON.stringify(document.body.innerText.replace(/\\s+/g,' ').slice(0,140))",'ev'))
