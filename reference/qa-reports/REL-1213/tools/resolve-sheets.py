# REL-1213: the lead's ruling (12-14 3:45 PM): stageSheets.ts '3-9' takes route39's side whole (its row and its comment)
import re
p='src/game/stageSheets.ts'; s=open(p).read()
n=len(re.findall(r'^<<<<<<< ours\n', s, flags=re.M)); assert n==1, f'{n} conflict hunks, expected 1'
h=re.search(r'^<<<<<<< ours\n(.*?)^=======\n(.*?)^>>>>>>> theirs\n', s, flags=re.M|re.S)
assert "'3-9': ['foe:jaguar']," in h.group(1) and "'3-9': ['foe:jaguar', 'w39', 'friends']," in h.group(2), 'not the ruled hunk'
open(p,'w').write(s[:h.start()] + h.group(2) + s[h.end():])
print('resolved: theirs (route39) taken whole')
