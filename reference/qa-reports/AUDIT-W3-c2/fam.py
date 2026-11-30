import re,sys,collections
for f in sys.argv[1:]:
  c=collections.Counter()
  for l in open(f):
    m=re.match(r'(\d+)x (normal|easy) (ERR|THROW|CLEAN) (.*)',l)
    if not m: continue
    n,d,k,t=int(m[1]),m[2],m[3],m[4]
    t=re.sub(r'node n\d+ "[^"]*"','node',t)
    if 'quiet line' in t: t='levelCheck: the quiet line over 4 s'
    elif t.startswith('pool short'): t=re.sub(r'slot \d+ \(n\d+ \w+','slot (n',t)
    elif t.startswith('node code: V'): t=re.sub(r' at token.*','',t)
    t=re.sub(r'\d+ of \d+ sections','K of N sections',t)
    t=re.sub(r'(\d+(\.\d+)?) (px|s)\b',r'N \3',t)
    c[(k,t)]+=n
  print('==',f)
  for (k,t),n in c.most_common(): print(f'{n:4d} {k} {t[:230]}')
