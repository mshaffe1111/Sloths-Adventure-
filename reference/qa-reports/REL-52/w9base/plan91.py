# 9-1's row in the stage plan, when 9-2, 9-3 and 9-4 stand: theirs (end words, no clock, no asides), the map word with the others in W9_MAP ('leaf' is 9-3's: 9-1 has the stick, 'shake')
import re
p='src/game/stagePlan.ts'; s=open(p).read()
m=re.search(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n.*?=======\n(.*?)>>>>>>> [^\n]*\n",s,re.S); ours,theirs=m.group(1),m.group(2)
new=[l for l in theirs.split('\n') if 'level91.ts' in l or "'Pepper Air'" in l]; assert len(new)==2
new[1]=re.sub(r", map: \{ word: 'Pepper Air', icon: 'leaf' \}","",new[1]); assert 'map:' not in new[1]
o=ours.split('\n'); i=[k for k,l in enumerate(o) if "'Pepper Air'" in l]; assert len(i)==1; o[i[0]:i[0]+1]=new
s=s.replace(m.group(0),'\n'.join(o)); s=s.replace("MapWord>> = { 2: { word","MapWord>> = { 1: { word: 'Pepper Air', icon: 'shake' }, 2: { word"); open(p,'w').write(s)
# two new functions of two lanes at one place in heatArt.ts share their last two lines: each gets its own
p='src/game/heatArt.ts'; s=open(p).read(); a="f.w * k, f.h * k);\n/** he sits there in his own color"
if s.count(a)==1: open(p,'w').write(s.replace(a,"f.w * k, f.h * k);\n  return true;\n}\n/** he sits there in his own color"))
