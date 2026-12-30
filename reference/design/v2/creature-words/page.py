#!/usr/bin/env python3
"""page.py: cards.json and howto.json as one page to read, ../creature-words.md"""
import json,os
D=os.path.dirname(os.path.abspath(__file__));C=json.load(open(D+'/cards.json'));H=json.load(open(D+'/howto.json'));o=[open(D+'/head.md').read().rstrip()+'\n']
for w in '56789':
    o.append(f'\n## World {w}\n')
    for c in sorted((c for c in C if c['stage'][0]==w),key=lambda c:c['rank']):
        o.append(f"**{c['name']}** ({c['stage']}, `{c['id']}`, choice {c['rank']})  \n*Tip:* {c['tip']}  \n{c['story']}\n")
o.append('\n## How to Play\n')
for p in H:
    o.append(f"**{p['title']}** ({p['stage']}, `{p['id']}`)  \n{p['intro']}")
    o+= [f"- {l['how']}: **{l['what']}**"+(f" ({l['sub']})" if l.get('sub') else '')+f" `{l['glyph']}`" for l in p['lines']]
    o.append(f"- *Locked page, Dot's hint:* {p['riddle']}\n")
open(D+'/../creature-words.md','w').write('\n'.join(o)+'\n')
