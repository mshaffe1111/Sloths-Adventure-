# from the ground beside a vine: one thumb flicks up on to it, stays down, then climbs, pushes, leaps. old beside new
import urllib.request,re,sys,json
from concurrent.futures import ThreadPoolExecutor
P=(int(sys.argv[1]),int(sys.argv[2]));ex=ThreadPoolExecutor(2)
def post(C,b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
def both(b,p=''):return list(ex.map(lambda C:post(C,b,p),P))
both('0','shots');both("(window.__play('1-5'),1)",'ev');both('W5500')
import time
for _ in range(40):
  if all('true' in r for r in both("String((window.__engine?.()?.currentStage?.vines||[]).some(v=>Math.round(v.x)===6140))",'ev')):break
  time.sleep(1);both('W500')
S="(()=>{const q=window.__engine().player;return JSON.stringify([Math.round(q.x),Math.round(q.y),!!(q.climbing||q.isVineSwinging||q.hanging),!!q.grounded])})()"
bad=0;n=0
for half,x0 in (('left ',110),('right',290)):
 for name,ops in 3*(('on the vine by a flick, thumb stays',f'W900'),('then slides 60 more up',f'W300 M1,{x0},515,300 W500'),('then slides 90 down',f'W300 M1,{x0},665,300 W400'),
                  ('then pushes 60 right, held',f'W300 M1,{x0+60},575,150 W600'),('then lifts and leaps left',f'W300 U1 W250 D1,{x0},640 W30 M1,{x0-50},575,100 U1 W400'),
                  ('flick with a 40 px bend, stays',None)):
  def one(C):
    r=json.loads(post(C,"(()=>{const e=window.__engine(),v=e.currentStage.vines.find(v=>Math.round(v.x)===6140),q=e.player;q.x=v.x;q.y=v.topY+(v.bottomY-v.topY)*.6;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return JSON.stringify([v.x,v.topY,v.bottomY])})()",'ev'))
    f=f'D1,{x0},640 M1,{x0},575,90 '+ops if ops else f'D1,{x0},640 M1,{x0-10},605,48 M1,{x0-40},575,48 W900'
    post(C,f);b=json.loads(json.loads(post(C,S,'ev')) if post(C,S,'ev').startswith('"') else post(C,S,'ev'));post(C,'U1 W900');c=json.loads(json.loads(post(C,S,'ev')) if post(C,S,'ev').startswith('"') else post(C,S,'ev'));return b+c
  a,b=ex.map(one,P);n+=1;same=a[2]==b[2] and a[6]==b[6] and abs(a[0]-b[0])<30 and abs(a[1]-b[1])<40;bad+=not same
  print(half,f'{name:38}',a,b,'' if same else '  <<< DIFFERS',flush=True)
print('vine by a flick: differ',bad,'of',n)
