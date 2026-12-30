#!/usr/bin/env python3
"""check.py: the cards in cards.json against their limits (tip 12 words, story under 45, 2 or 3 sentences) and against each other and the old cards (journal.ts, creatureLore.ts of <commit>). Run in the repo: check.py [commit]"""
import json,re,subprocess,sys,os,collections
D=os.path.dirname(os.path.abspath(__file__));C=json.load(open(D+'/cards.json'));bad=0;w=lambda s:len(s.split())
old=''.join(subprocess.run(['git','show',f'{sys.argv[1]}:src/game/{f}'],capture_output=True,text=True,cwd=D).stdout for f in('journal.ts','creatureLore.ts')) if len(sys.argv)>1 else ''
for c in C:
    s=len(re.findall(r'[.!?]["”]?(?=\s|$)',c['story']));f=[]
    if w(c['tip'])>12:f.append(f"tip {w(c['tip'])}")
    if w(c['story'])>44:f.append(f"story {w(c['story'])}")
    if not 2<=s<=3:f.append(f'{s} sentences')
    if re.search(r'\bpress|button',c['tip'],re.I):f.append('press')
    if re.search(r'[—–]|\bvery\b|\bnobody\b',c['tip']+c['story'],re.I):f.append('word')
    if c['name'] in old:f.append('old name')
    bad+=len(f);print(f"{c['stage']:5}{c['name']:28} tip {w(c['tip']):2}  story {w(c['story']):2}  sentences {s}  {', '.join(f)}")
g=collections.Counter(' '.join(t[i:i+4]) for c in C for t in [re.findall(r"[a-z']+",(c['tip']+' . '+c['story']).lower())] for i in range(len(t)-3))
print('said twice:',[k for k,n in g.items() if n>1]);print('faults',bad)
