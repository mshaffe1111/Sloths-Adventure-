# beats.py (KIT-W3a box 7): every asked beat of 3-1's code against the code the roll LAID (roll.sh's CLEAN lines carry code=, the
# realised code, pipeline.ts realisedCode): job letter, content letter and tempo per node. Usage: python3 beats.py <roll.sh output>
import re,sys
ask="A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E".split()
tok=re.compile(r'^([A-Z])([a-z]?)([12]?)([_^]?)([<>]?)$')
rows=[]
for l in open(sys.argv[1]):
  m=re.match(r'1x (\w+) CLEAN .* code=(.*)$',l.strip())
  if m: rows.append((m.group(1),m.group(2).split()))
print(f"rolls: {len(rows)} (asked {' '.join(ask)})")
for i,a in enumerate(ask):
  A=tok.match(a).groups(); bad=[]
  for k,(d,c) in enumerate(rows):
    R=tok.match(c[i]).groups() if i<len(c) else None
    if R is None: bad.append(f'{d}{k%8+1}: none'); continue
    why=[]
    if R[0]!=A[0]: why.append(f'job {A[0]}->{R[0]}')
    if A[1] and R[1]!=A[1]: why.append(f'content {A[1]}->{R[1] or "-"}')
    if A[4] and R[4]!=A[4]: why.append(f'tempo {A[4]}->{R[4] or "-"}')
    if why: bad.append(f'{d}{k%8+1} {c[i]}: '+', '.join(why))
  print(f"n{i} {a:7s} {'PROVEN 16/16' if not bad else f'OFF {len(bad)}/16'}" + ('' if not bad else ' | '+'; '.join(bad[:4])+(' ...' if len(bad)>4 else '')))
