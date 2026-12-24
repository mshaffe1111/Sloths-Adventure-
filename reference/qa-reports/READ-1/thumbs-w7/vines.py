import urllib.request,re,sys,json,random
C=int(sys.argv[1]);LV=sys.argv[2];VI=[int(v) for v in sys.argv[3].split(',')];tag=sys.argv[4]
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
def js(s):
  r=json.loads(post(s,'ev'));return json.loads(r) if isinstance(r,str) else r
post('0','shots');post(f"(window.__play('{LV}'),1)",'ev');post('W5500')
S="(()=>{const q=window.__engine().player;return JSON.stringify([Math.round(q.x),Math.round(q.y),!!(q.climbing||q.isVineSwinging||q.hanging),!!q.grounded])})()"
R=random.Random(4)
def grab(v):
  g=js(f"(()=>{{const e=window.__engine(),v=e.currentStage.vines[{v}],q=e.player;q.x=v.x;q.y=v.topY+(v.bottomY-v.topY)*.8+30;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return JSON.stringify([v.x,v.topY,v.bottomY])}})()")
  post('D1,150,640 M1,150,590,200 W150')
  return g,js(S)
for v in VI:
  for d in (1,-1):
    for name,ops in (('climbs, then the thumb hooks 30 px over',f'M1,{150+d*30},584,250 W700'),
                     ('climbs, rests, then rolls 25 px, held',f'U1 W100 D1,150,640 W500 M1,{150+d*25},642,250 W700'),
                     ('climbs, rests, then rolls 25 px and back',f'U1 W100 D1,150,640 W500 M1,{150+d*25},642,250 W150 M1,150,640,200 W500'),
                     ('rests, then pushes 60 px, held',f'U1 W100 D1,150,640 W500 M1,{150+d*60},642,200 W700'),
                     ('fresh flick up and over',f'U1 W300 D1,150,640 W30 M1,{150+d*50},575,100 U1 W500')):
      g,a=grab(v);r=post(ops);b=js(S);post('U1 W900');c=js(S)
      if not a[2]:print(tag,LV,'vine',g[0],'never on it',a);continue
      print(f"{tag} {LV} vine {round(g[0])} {'right' if d>0 else 'left '} | {name:42} | {'on ' if b[2] else 'OFF'} moved {b[0]-a[0]:+5},{b[1]-a[1]:+5} | 0.9 s after lifting {'on ' if c[2] else 'off'} {c[0]-a[0]:+5},{c[1]-a[1]:+5}",flush=True)
