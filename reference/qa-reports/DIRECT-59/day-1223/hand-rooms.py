# 5-9 room by room by the shared hand (tools/difficulty/hand.ts), every place read from the level: python3 hand-rooms.py [rooms]   (from the repo's root)
import subprocess, re, sys, os, json
from concurrent.futures import ThreadPoolExecutor
src = "import '../../src/game/headlessDom.ts';import {build59} from '../../src/game/direct/level59.ts';for(const s of ['normal','easy'] as const)for(const r of build59(s).layout.beats.flatMap(q=>q.rooms??[]))console.log(s,r.id,r.x0,r.door.floor)"
open('tools/engine/zzd.ts', 'w').write(src)
try: o = subprocess.run(['npx', 'tsx', 'tools/engine/zzd.ts'], capture_output=True, text=True).stdout
finally: os.remove('tools/engine/zzd.ts')
D = {(a, b): (float(x), float(y)) for a, b, x, y in (l.split() for l in o.strip().split('\n'))}
P = {
 '3 tune': ('tune', [(60,0),(138,50),(226,100),(314,150),(400,200)], None),
 '4': ('answer', [(400,0),(194,60),(35,226)], None),
 '7': ('view1', [(80,0),(246,60),(400,226)], [(80,0),(160,56),(262,126),(400,226)]),
 '8': ('view2', [(60,0),(184,36),(290,70),(400,226)], [(60,0),(148,56),(238,142),(400,226)]),
 '10': ('round', [(230,0),(326,70),(420,236)], [(230,0),(324,96),(420,236)]),
 '12': ('last', [(405,36),(314,86),(226,136),(138,186),(45,232),(236,292),(400,352)], [(405,36),(314,86),(226,136),(138,186),(45,232),(229,286),(400,352)]),
 '13 tune': ('answered', [(45,0),(138,50),(226,100),(314,150),(405,200)], None),
 '13 leap': ('answered', [(400,200),(136,208),(30,361)], [(400,200),(224,232),(35,280)]),
 '14': ('breath', [(70,0),(226,42),(404,161),(116,248),(370,361)], [(70,0),(200,30),(404,110),(276,145),(116,242),(384,361)]),
}
def run(a):
  s, k = a; id, n, e = P[k]; x0, y0 = D[(s, id)]; pts = (e or n) if s == 'easy' else n
  l = ':'.join(f'{x0+x:g},{y0-u:g}' for x, u in pts)
  t = subprocess.run(['npx', 'tsx', 'tools/difficulty/hand.ts', '5-9', '--n', '300', '--setting', s, '--leaps', l], capture_output=True, text=True).stdout
  v = [re.search(rf'^\s*{w}\s+about\s+(\d+) in 100 miss', t, re.M) for w in ('sure', 'ordinary', 'child')]
  return f"{s:7}{k:9}" + ' / '.join(m[1] if m else '?' for m in v)
ks = sys.argv[1].split(',') if len(sys.argv) > 1 else list(P)
with ThreadPoolExecutor(4) as ex:
  print('misses in 100, sure / ordinary / child')
  for r in ex.map(run, [(s, k) for s in ('normal', 'easy') for k in ks]): print(r, flush=True)
