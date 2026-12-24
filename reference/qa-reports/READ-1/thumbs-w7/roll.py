import sys
src=open('vines.py').read().split('R=random.Random(4)')[0];exec(src)
pad=C in(5451,5461);cx,cy=(211,271) if pad else (150,640)
def trial(v,rest,dx,dy,ms,hold,climbing):
  js(f"(()=>{{const e=window.__engine(),v=e.currentStage.vines[{v}],q=e.player;q.x=v.x;q.y=v.topY+(v.bottomY-v.topY)*.8+30;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return '[1]'}})()")
  post(f'D1,{cx},{cy} M1,{cx},{cy-50},150 W80')
  if not climbing:post(f'U1 W150 D1,{cx},{cy} W{rest}')
  a=js(S)
  if not a[2]:return '?'
  y=cy-50 if climbing else cy
  post(f'M1,{cx+dx},{y+dy},{ms} W{hold}');b=js(S);post('U1 W500');return '.' if b[2] else 'OFF'
for v in VI:
  print(tag,LV,'vine',v,'rests 0.6 s, rolls sideways and stays there 0.6 s:',' '.join(f'{dx}px {trial(v,600,dx,1,250,600,0)}' for dx in (10,14,18,22,-22,26,-26,30,40,60,80,110)),flush=True)
  print(tag,LV,'vine',v,'the same, creeping there over 1.2 s:',' '.join(f'{dx}px {trial(v,600,dx,1,1200,500,0)}' for dx in (18,26,-26,40,60)),flush=True)
  print(tag,LV,'vine',v,'climbing up, the thumb bends sideways and stays 0.35 s:',' '.join(f'{dx}px {trial(v,0,dx,-3,200,350,1)}' for dx in (14,20,26,-26,34,-34,50,80)),flush=True)
