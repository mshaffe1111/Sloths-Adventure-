#!/usr/bin/env python3
"""page.py: cards.json and howto.json as one page to read, ../creature-words.md"""
import json,os
D=os.path.dirname(os.path.abspath(__file__));C=json.load(open(D+'/cards.json'));H=json.load(open(D+'/howto.json'));o=[open(D+'/head.md').read().rstrip()+'\n']
for w in '356789':
    o.append(f'\n## World {w}\n')
    for c in sorted((c for c in C if c['stage'][0]==w),key=lambda c:(not c['wanted'],c['rank'])):
        o.append(f"**{c['name']}** ({c.get('stages',c['stage'])}, `{c['id']}`{', ON THE LIST' if c['wanted'] else ', spare'})  \n*Tip:* {c['tip']}  \n{c['story']}\n")
o.append('\n## How to Play\n')
for p in H:
    o.append(f"**{p['title']}** ({p['stage']}, `{p['id']}`{', ON THE LIST' if p['wanted'] else ', spare'})  \n{p['intro']}")
    o+= [f"- {l['how']}: **{l['what']}**"+(f" ({l['sub']})" if l.get('sub') else '')+f"{' `'+l['glyph']+'`' if l.get('glyph') else ''}" for l in p['lines']]
    o.append(f"- *Locked page, Dot's hint:* {p['riddle']}\n")
M=json.load(open(D+'/more.json'));L=lambda p:[f"- {l['how']}: **{l['what']}**"+(f" ({l['sub']})" if l.get('sub') else '') for l in p['lines']]
o.append('\n## Put right (`creature-words/more.json`)\n\n**How to Play, pages that are there already**\n')
for k,p in M['pages'].items(): o+=[f"**{p['title']}** (`{k}`)  \n{p['intro']}",*L(p),f"- *Dot's hint:* {p['riddle']}\n"]
o+=[f"**{k}** (at the back)  \n{t}\n" for k,t in M['extras'].items()]
o+=['**Pokey\'s journal** (`STAGE_LINES`)\n',*[f"- {k}: {t}" for k,t in M['journal'].items()],'\n**The journal\'s story beats** (`BEATS`)\n',*[f"- {k}: {t}" for k,t in M['beats'].items()],'\n**The card after 4-8** (`stageClue.ts`)\n',f"- {M['clue']['4-8'][0]}: {M['clue']['4-8'][1]}",'\n**Guardians in the creature book**\n',f"- In place of \"Defeated\": **{M['guardianDone']}**. True of one who was beaten, and of one who was not.",f"- While locked: {M['guardianLocked']}\n"]
open(D+'/../creature-words.md','w').write('\n'.join(o)+'\n')
