"""The group photograph in src/assets/front/scene.json (set "group", the pages "played" and "done"), out of ART-W6's places.json (reference/art/front-page/group/): who stands where and when is his,
what moves, Flicker and the snail are the page's.   python3 tools/art/front/group.py <his places.json>"""
import json, sys
from PIL import Image
A = 'src/assets/front/'; P = json.load(open(sys.argv[1])); J = json.load(open(A + 'scene.json'))
MOVE = {'g-eagle': ('drift', 3, 6.5), 'g-monarch': ('drift', 2.5, 4.2), 'g-dot': ('drift', 2, 2.2), 'g-cat': ('breath', .012, 2.8), 'g-otter': ('breath', .008, 3.4), 'g-grandpa': ('breath', .006, 3.8), 'g-snake': ('breath', .015, 3), 'g-bloom': ('sway', 1.5, 4), 'g-bud': ('sway', 1, 4.6), 'g-pair': ('breath', .006, 2.9)}
wide = lambda pic, h: round(h * (lambda s: s[0] / s[1])(Image.open(f'{A}{pic}.webp').size), 1)
OWN = {'up': [{'pic': 'flicker', 'x': 338, 'y': 222, 'h': 21, 'from': '6-5', 'move': 'drift', 'by': 4, 'secs': 3.1}, {'pic': 'snail', 'h': 12, 'steps': [[305 + 4 * i, 572] for i in range(10)]}],
       'side': [{'pic': 'flicker', 'x': 308, 'y': 118, 'h': 19, 'from': '6-5', 'move': 'drift', 'by': 4, 'secs': 3.1}, {'pic': 'snail', 'h': 11, 'steps': [[336 + 5 * i, 377] for i in range(10)]}]}
def one(l):
    o = {'pic': l['pic'], 'x': l.get('x', 0), 'y': l.get('y', 0), 'h': l['h'], 'w': wide(l['pic'], l['h']), 'z': 'mid'}
    if l.get('ground'): o['to'] = 'ground'
    for k in ('from', 'till', 'before', 'steps', 'move', 'by', 'secs'):
        if k in l: o[k] = l[k]
    if l['pic'] in MOVE: o['move'], o['by'], o['secs'] = MOVE[l['pic']]
    if l.get('other'): o.update(other=l['other'], every=5, hold=.16)
    return o
new = J['sets']['moment']
def top(way): return [l for l in new[way] if l['pic'].startswith('m-leaves') or l['pic'] == 'm-squirrel']
J['sets']['group'] = {way: [one(l) for l in P[way]] + [one(l) for l in OWN[way]] + top(way) for way in ('up', 'side')}
LIGHT = {'sky': [239, 190, 160], 'shade': [20, 30, 22]}
J['new']['light'] = LIGHT
for k in ('played', 'done'): J[k] = {'ground': 'g', 'light': LIGHT, 'people': False, 'log': False, 'ropes': False, 'name': {'log': 'm-namelog', 'letters': 'm-name', 'tilt': 0, 'vines': False}, 'pair': False, 'row': True, 'layers': 'group'}
d = lambda v: json.dumps(v, ensure_ascii=False); o = ['{', ' "note": ' + d(J['note']) + ','] + [f' "{k}": {d(J[k])},' for k in ('new', 'played', 'done')] + [' "sets": {']
S = list(J['sets'].items())
for i, (n, w) in enumerate(S):
    o.append(f'  "{n}": {{'); W = list(w.items())
    for j, (way, l) in enumerate(W): o += [f'   "{way}": ['] + ['    ' + d(x) + (',' if q < len(l) - 1 else '') for q, x in enumerate(l)] + ['   ]' + (',' if j < len(W) - 1 else '')]
    o.append('  }' + (',' if i < len(S) - 1 else ''))
open(A + 'scene.json', 'w').write('\n'.join(o + [' }', '}']) + '\n')
