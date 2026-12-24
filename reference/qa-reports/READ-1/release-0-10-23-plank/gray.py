exec(open('mid.py').read().split("hop=lambda")[0].replace("print(C,'came","(lambda *a:0)(C,'came"))
hop=lambda t:(lambda d:f'{lr(d)} W40 {J(260)} W30 {J(260)} W{t} U1 W500')
do(hop(60)(-1));where();show('on the stump')
r=do(f'{lr(-1)} W700 U1 W30');tr=[r[-1]]
for i in range(16):tr+=do('W500')
print(C,'stepped off left, thumb off, every half second:',tr,flush=True)
where();show('rest');print(post("(()=>{const e=window.__engine(),q=e.player;return JSON.stringify({g:q.grounded,sw:q.swimming||q.inWater||q.afloat,st:q.state,hp:q.hp})})()",'ev'))
# B from wherever: tries both ways out
for d in(1,-1):
  if not(2595<pos[0]<2820):break
  a=pos;n=0
  while n<8 and 2560<pos[0]<2820:do(hop(300)(d));where();n+=1
  show(f'from {a} way {d} in {n}')
  if d==1:
    n=0
    while n<8 and not z["B"](*pos) and pos[0]>2720:do(f'{lr(-1)} W60 {J(260)} W380 U1 W700');where();n+=1
    show(f'came back {n}')
