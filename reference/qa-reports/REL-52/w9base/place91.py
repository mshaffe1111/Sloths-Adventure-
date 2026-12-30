# 9-1's last clashes when it comes after 9-2, 9-3 and 9-4 (world9.ts, the toys' list): run in the joining tree after w9join.sh / w9tree.sh
import re
p='src/game/direct/world9.ts'; s=open(p).read()
s,n=re.subn(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", lambda m: m.group(1)+m.group(3), s, flags=re.S); print('world9', n); open(p,'w').write(s)
p='tools/testlink/vite.testlink.config.ts'; s=open(p).read()
s,n=re.subn(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", lambda m: m.group(1), s, flags=re.S); print('config', n)
a="|bosses\\/touch-fx)/, /* 9-1 in paint (ART-W6) */"; assert s.count(a)==1 or 'hero-lookback)/, /* 9-1 in paint' in s, s.count(a)
s=s.replace(a,"|bosses\\/touch-fx|hero\\/hero-lookback)/, /* 9-1 in paint (ART-W6) */"); open(p,'w').write(s)
# ... and what the shared tests and the map ask of it (the lead's words, 12-28)
def sub(p,a,b):
    s=open(p).read(); assert s.count(a)==1,(p,a[:70],s.count(a)); open(p,'w').write(s.replace(a,b))
if "{ 1: { word: 'Pepper Air'" not in open('src/game/stagePlan.ts').read(): sub('src/game/stagePlan.ts',"MapWord>> = { 2: { word: 'Hole by hole'","MapWord>> = { 1: { word: 'Pepper Air', icon: 'shake' }, 2: { word: 'Hole by hole'")
# (12-29: the lane brings its own words since 5f5e9ef73b; only its map word goes, that one stands in W9_MAP)
t=open('src/game/stagePlan.ts').read()
if "S('sprint', 'Pepper Air', 'Run through" in t: sub('src/game/stagePlan.ts',"S('sprint', 'Pepper Air', 'Run through the hot, peppery air of the volcanic jungle.')","S('sprint', 'Pepper Air', 'The ground burns. Bounce from shade to shade.')")
elif "map: { word: 'Pepper Air', icon: 'leaf' }" in t: sub('src/game/stagePlan.ts',", map: { word: 'Pepper Air', icon: 'leaf' } }"," }")
# two new functions of two lanes at one place in heatArt.ts share their last two lines: each gets its own
p='src/game/heatArt.ts'; t=open(p).read(); a="f.w * k, f.h * k);\n/** he sits there in his own color"
if t.count(a)==1: open(p,'w').write(t.replace(a,"f.w * k, f.h * k);\n  return true;\n}\n/** he sits there in his own color"))
z='src/game/zones.test.ts'
sub(z,"hotGround: { kind: 'hot ground', at:","hotGround: { kind: 'hot ground', laid: 'hot', at:")
sub(z,"    '9-2': { row: 'rises', none:","    '9-1': { row: 'hotGround', none: () => [], away: (w: Array<{ y: number }>) => w.map((q) => ({ ...q, y: q.y - up })) },\n    '9-2': { row: 'rises', none:")
b='src/game/stageBackdrops.test.ts'
s=open(b).read(); s=s.replace("'w9dawn', 'w9leaf', 'w9night', 'w9noon'","'w9leaf', 'w9night', 'w9noon', 'w9rose'"); open(b,'w').write(s); assert "'w9noon', 'w9rose'" in s
s=open(b).read()
if "'9-1': 'w9rose'" not in s: sub(b,"'9-1': 'w9dawn', '9-2': 'w9noon',","'9-1': 'w9rose', '9-2': 'w9noon',")
sub(b,"const f = new URL(`../assets/backdrops/${stem}-far.webp`","const f = new URL(`../assets/backdrops/${REST_OF[stem] ?? stem}-far.webp` /* (or the set's it borrows from) */")
sub(b,"import { backdropStem } from './paintedBackdrops.ts';","import { REST_OF, backdropStem } from './paintedBackdrops.ts';")
h=open('src/game/helpVoice.test.ts').read()
if "'8-9', '9-1', '9-2'" not in h: sub('src/game/helpVoice.test.ts',"'8-9', '9-2',","'8-9', '9-1', '9-2',")
