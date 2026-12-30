# rise92.py: 9-2's piece at the join, its one import line of two lanes: both names (JAWS, RISE_HEAT)
import re
p='src/game/pieces/risePiece.ts'; s=open(p).read(); m=re.findall(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",s,re.S); assert len(m)==1 and m[0][0].count('\n')==1
o=m[0][0].split('||||||| ')[0]; assert 'JAWS' not in o; n=o.replace('{ ASK, ','{ ASK, JAWS, ',1); assert set(re.findall(r'\w+',n))>=set(re.findall(r'\w+',m[0][1]))
open(p,'w').write(re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",lambda _:n,s,flags=re.S)); print('both names')
