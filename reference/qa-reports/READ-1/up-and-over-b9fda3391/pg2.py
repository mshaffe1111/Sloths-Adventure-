from pg import raw,RS,re,subprocess
def go(name,ops,want):
  row=[]
  for p in (5491,5492):
    subprocess.run(['curl','-s','-d',RS,f'http://127.0.0.1:{p}/ev'],capture_output=True);raw(p,'W300')
    r=raw(p,ops+' '+'W50 '*16);raw(p,'U1 W900');st=re.findall(r'x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\]',r);k=''.join('R' if 'R' in q[4] else 'L' if 'L' in q[4] else '-' for q in st[-16:]);air='air' in r
    row.append(f"{k} {'jumps' if air else 'NO JUMP'} {'ok' if k.endswith(want*4) and air else 'xx'}")
  print(f'{name:58} old {row[0]:30} new {row[1]}',flush=True)
for x in (195,290):
  for ms in (48,96,150):
    for d,w in ((60,'R'),(-60,'L')):go(f'x {x} flick up {ms} ms, over {d:+} at once, held',f'D1,{x},640 M1,{x},580,{ms} M1,{x+d},580,100',w)
for x in (90,270):
  for wait in (0,40,120):
    for b in (50,90):go(f'x {x} runs right, flick 80 ms, waits {wait}, home {b}',f'D1,{x},640 M1,{x+50},640,90 W350 M1,{x+47},580,80 W{wait or 1} M1,{x+47-b},582,110','L')
