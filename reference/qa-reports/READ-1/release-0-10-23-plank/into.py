import sys,re
sys.argv=['x',sys.argv[1]];exec(open('cel.py').read().split('# name, starts')[0])
w=c=0
for x in (2440,2470,2505):
 for gap in (120,160,200,240,280,340):
  for lead in (0,1):
   post(f"(()=>{{const e=window.__engine(),q=e.player;q.x={x};q.y=1978;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1}})()",'ev');post('W150')
   jj=f'{J(min(gap,280))} W{max(0,gap-280)} {J(400)}'
   r=post(f'{go(1)} {jj} W500 U1 W200' if lead else f'{jj} {go(1)} W500 U1 W200');c+=1;w+=any(int(a)>2590 for a in re.findall(r'x(-?\d+) y',r))
print(C,'into the upper pocket, dry',w,'/',c)
