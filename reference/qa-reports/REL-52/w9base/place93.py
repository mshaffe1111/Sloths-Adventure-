# place93.py: 9-3 in its place on the one tree (ENG-W9FIRE's w9-join.patch, its 9-3 half; 9-4's half is in the base). Every step asks for exactly one spot.
import re,subprocess
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
H=r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n"
for p in subprocess.run(['git','diff','--name-only','--diff-filter=U'],capture_output=True,text=True).stdout.split():
    wr(p,re.sub(H,lambda m:m[1],rd(p),flags=re.S))
# (12-29: `git apply -3` writes its marks without the middle part unless git is told diff3: those as well, ours)
for p in subprocess.run(['git','diff','--name-only','HEAD'],capture_output=True,text=True).stdout.split():
    if p.endswith(('.ts','.tsx')) and __import__('os').path.isfile(p):
        t=rd(p); u=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",lambda m:m[1],t,flags=re.S)
        if u!=t: wr(p,u); print('ours:',p)
def sub(p,a,b,n=1):
    s=rd(p)
    if s.count(b)==n and a not in s.replace(b,''): print('there already:',p,b[:60]); return # (12-29: the patch's three-way half can have put it in by itself)
    assert s.count(a)==n,(p,a[:100],s.count(a)); wr(p,s.replace(a,b))
p='src/game/direct/world9.ts'; s=rd(p)
if s.count('LEVEL_93_REAL')==2: pass # (12-29: there already)
elif "// (9-3's import)" in s: s=s.replace("// (9-3's import)","import { LEVEL_93_REAL } from './level93.ts'; // (ENG-W9FIRE)")
else: s=s.replace("import { LEVEL_94_REAL }","import { LEVEL_93_REAL } from './level93.ts'; // (ENG-W9FIRE)\nimport { LEVEL_94_REAL }",1)
if s.count('LEVEL_93_REAL')==2: pass
elif "  // (9-3: LEVEL_93, here)" in s: s=s.replace("  // (9-3: LEVEL_93, here)","  LEVEL_93_REAL,")
else: s=s.replace("  LEVEL_94_REAL,","  LEVEL_93_REAL,\n\n  LEVEL_94_REAL,",1)
assert s.count('LEVEL_93_REAL')==2; wr(p,s)
sub('src/components/mapWord.test.ts',"['9-2', '9-4', '9-8'].every","['9-2', '9-3', '9-4', '9-8'].every")
s=rd('src/game/dotLinesData.ts'); i=s.index('  ["way.9-3", "9-3",'); wr('src/game/dotLinesData.ts',s[:i]+'''  ["way.9-3", "9-3", "wayside", "story", "That branch blinked. I'm a bird. I know branches.", "That branch blinked. I'm a bird. I know branches.", null, null, null],'''+s[s.index('\n',i):])
sub('src/game/helpVoice.test.ts',"'9-2', '9-4',","'9-2', '9-3', '9-4',")
s=rd('src/game/pokeyJournal.ts'); i=s.index("  '9-3': "); wr('src/game/pokeyJournal.ts',s[:i]+"  '9-3': 'Ran along branches that burn from the inside. The longest one had legs, and a face. She let me walk over her anyway.',"+s[s.index('\n',i):])
sub('src/game/stageBackdrops.ts',"2: 'w9noon', 3: 'w9dawn',","2: 'w9noon', 3: 'w9leaf',")
p='src/game/stagePlan.ts'; sub(p,"4: { word: 'Lamplight', icon: 'sparkle' },","3: { word: 'Over or under', icon: 'leaf' }, 4: { word: 'Lamplight', icon: 'sparkle' },")
sub(p,"    S('vine_runner', 'Ember Canopy', 'Swing over the glowing rock.'),\n","    // (9-3 is a direct level (direct/level93.ts): a tap flips him over a branch or under it; two rides on somebody. Its words the lead's, 12-28)\n    { ...S('sprint', 'Ember Canopy', 'The branches glow from inside. Tap over the fire, or under it.'), end: 'over the fire, or under\\u00a0it', untimed: true },\n")
s=rd('src/game/wayside.ts')
if 'That branch blinked' not in s:
  i=s.index("      3: pokey('half', 'It\\'s so hot Dot has stopped"); wr('src/game/wayside.ts',s[:i]+"      // (9-3 is hand-made, direct/level93.ts: said on the ground after his first ride on her)\n      3: dot({ x0: 7446, x1: 7772, y0: 760, y1: 760 }, 'That branch blinked. I\\'m a bird. I know branches.'),"+s[s.index('\n',i):])
p='src/game/zones.test.ts'
sub(p,"  lampRoad: { kind: 'lamp road', at:","  // (9-3: the branches a tap flips him on, and he comes up on each)\n  clawRoots: { kind: 'burning branch', at: (r: ReadonlyArray<{ x0: number; x1: number; y: number; tap?: unknown }>) => r.filter((q) => q.tap).map((q) => ({ x0: q.x0, x1: q.x1, top: q.y, bottom: q.y })) },\n  lampRoad: { kind: 'lamp road', at:")
sub(p,"    '9-4': { row: 'lampRoad', none:","    '9-3': { row: 'clawRoots', none: (w: Array<object>) => w.map((q) => ({ ...q, tap: undefined })), away: (w: Array<{ y: number }>) => w.map((q) => ({ ...q, y: q.y - up })) },\n    '9-4': { row: 'lampRoad', none:")

# (9-4 has hearts since 939e872487, and 9-3 is a clear night as painted: level93.ts; no lit thing of its world stands in its green morning)
p='src/game/directLevel94.test.ts'; t=open(p).read(); a="['exit_totem', 'flower']);"
if t.count(a)==1: open(p,'w').write(t.replace(a,"['exit_totem', 'flower', 'heart']);"))
p='src/game/clearNight.test.ts'; t=open(p).read()
if "'9-3', '9-4'" not in t:
    assert t.count("'8-5', '9-4']")==1 and t.count("and 9-4, whose only light is the fire they throw'")==1
    t=t.replace("'8-5', '9-4']","'8-5', '9-3', '9-4']").replace("and 9-4, whose only light is the fire they throw'","9-4, whose only light is the fire they throw, and 9-3, where nothing of its world is lit but the branches'"); open(p,'w').write(t)
