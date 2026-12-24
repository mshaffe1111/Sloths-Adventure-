exec(open('vic.py').read().split('tot=bad=0')[0])
import sys
for gap,still in ((0,1),(120,1),(250,1),(400,1),(700,1),(1200,1),(2500,1),(400,0),(1200,0),(3000,0)):
  post("(window.__play('1-9'),1)",'ev');post('W5000');post("(window.__engine().callbacks.onVictory(3,60,1000),1)",'ev');post('W4500')
  b=btn('Next stage');post(f'D9,{b[0]},{b[1]} W60 U9 W1500')
  for _ in range(3):
    b=btn('skip to fight|let.s go')
    if not b:break
    go="go" in b[2].lower();post(f'D9,{b[0]},{b[1]} W60 U9'+('' if go else ' W1500'))
    if go:break
  has=post("!!window.__engine()",'ev')
  if still:post(f'W{gap+1} D1,200,238 W46 M1,58,238,200');q=[st(post('W500')) for _ in range(14)]
  else:post(f'W{gap+1} D1,200,238 W46 M1,58,238,200');q=[st(post(f'W500 M1,{58+(i%2)*6},238,60')) for i in range(14)]
  mv=st(post('M1,64,240,60 W200'));post('U1 W300');c=st(post('D1,200,238 W46 M1,58,238,200 W120'));post('U1 W300')
  print(C,'after the last tap',gap,'ms, thumb','held still' if still else 'moving 6 px','| each half second:',' '.join(q),'| then 6 px',mv,'| lifted, fresh push',c,flush=True)
