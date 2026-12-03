import re,sys,glob,collections
# usage: count.py <label>: 3-1 Easy rolls by cause from r1e-<label>-*.txt (the R-165.668 cause: a blind drop / running walk-off off a
# piece with an end within TOWER.catchW (180 px) of a side of the 1280 px tower; 'blind, mid-tower': both ends further in)
lab=sys.argv[1]; c=collections.Counter(); n=0; ex=[]
for f in sorted(glob.glob(f'/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad/logs/r1e-{lab}-*.txt')):
  for l in open(f):
    if l.startswith('EXIT'): ex.append(l.strip())
    if not l.startswith('R1n easy'): continue
    n+=1; seed=l.split()[2].rstrip(':')
    m=re.search(r'a blind (drop|running walk-off) off the piece at x (\d+)-(\d+)',l)
    if 'clean' in l.split(':',1)[1][:8]: c['clean']+=1
    elif m:
      a,b=int(m.group(2)),int(m.group(3))
      c['R-165.668 cause: blind end within 180 px of a side' if (a<=180 or 1280-b<=180) else 'blind end, mid-tower (not this cause)']+=1
    elif 'THREW' in l: c['other refusal: '+re.sub(r'\d+','#',l.split('THREW',1)[1])[:110].strip()]+=1
    else: c['refused (levelCheck/flags)']+=1
print(f'{lab}: {n} Easy rolls (seeds 1-200), files {ex}')
for k,v in c.most_common(): print(f'  {v:4d}  {k}')
