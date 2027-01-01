"""The first visit's picture in src/assets/front/scene.json (set "moment"), out of ART-W6's pieces.json (reference/art/front-page/pieces/). The places of the two, the claws and Dot are his; the king's, the ferns'
and the sideways size are the page's: he hangs on the name's measure, so that the air under her claws is the same on every phone, his jaw is whole and his crown clear of World Map.
python3 tools/art/front/moment.py <his pieces.json>"""
import json, re, sys
A = 'src/assets/front/scene.json'; P = json.load(open(sys.argv[1])); t = open(A).read(); J = json.loads(t); r = lambda v: round(v, 1)
def piece(k, **o):
    p = P[k]; h = o.pop('h', p['h']); return {'pic': k, 'x': r(o.pop('x', p['x'])), 'y': r(o.pop('y', p['y'])), 'h': r(h), 'w': r(h * p['px'][0] / p['px'][1]), **o}
PT = {'up': (64, -97), 'side': (-73, -100)}; K, LEAN = .9, 4
def small(k, **o): (px, py), p = PT['side'], P[k]; return piece(k, x=px + (p['x'] - px) * K, y=py + (p['y'] - py) * K, h=p['h'] * K, **o)
def two(way): return dict(z='mid', to='name', hang=True, move='swing', by=1.6, secs=3.4, at=0, every=7, hold=.9, px=PT[way][0], py=PT[way][1], other=[f'm-two-{way}-peek', f'm-two-{way}-blink'])
king = dict(z='mid', to='name', hang=True, move='breath', by=.012, secs=2.6, every=6, hold=.16)
fern = lambda x, y, h, flip, secs: piece('m-fern', x=x, y=y, h=h, z='mid', to='name', hang=True, sunk=True, move='sway', by=.8, secs=secs, **({'flip': True} if flip else {}))
NEW = {'up': [piece('m-two-up', **two('up')), piece('m-king', x=133, y=516, h=153, other=['m-king-blink'], **king), fern(93, 526, 76, True, 4.6), fern(171, 530, 92, False, 5.3), piece('m-claws-up', z='front', to='name', hang=True)],
       'side': [small('m-two-side', lean=LEAN, **two('side')), piece('m-king-side', x=-207, y=274, h=100, sunk=True, other=['m-king-side-blink'], **king), fern(-240, 288, 60, True, 4.6), fern(-184, 292, 70, False, 5.3), piece('m-claws-side', z='front', to='name', hang=True)]}
for way in NEW:
    old = [l for l in J['sets']['moment'][way] if not re.match(r'm-(two|king|claws)', l['pic']) and not l.get('sunk')]
    for l in old:
        if l['pic'] == 'm-squirrel' and way == 'side': l.update(x=29, y=-101)
        if l['pic'] == 'm-dot' and way == 'up': l.update(piece('m-dot'))
        if l['pic'] == 'm-dot' and way == 'side': l['w'] = r(l['h'] * P['m-dot']['px'][0] / P['m-dot']['px'][1])
    J['sets']['moment'][way] = NEW[way] + old
n = J['new']; n['fit'] = {w: {'room': q, 'px': PT[w][0], 'py': PT[w][1]} for w, q in (('up', 435), ('side', 226))}; n['free'] = {'side': {'x': 46, 'to': -310, 'room': 240}}; n['name'].pop('swing', None)
d = lambda v: json.dumps(v, ensure_ascii=False); o = ['{', ' "note": ' + d(J['note']) + ','] + [f' "{k}": {d(J[k])},' for k in ('new', 'played', 'done')] + [' "sets": {']; S = list(J['sets'].items())
for i, (name, w) in enumerate(S):
    o.append(f'  "{name}": {{'); W = list(w.items())
    for j, (way, l) in enumerate(W): o += [f'   "{way}": ['] + ['    ' + d(x) + (',' if q < len(l) - 1 else '') for q, x in enumerate(l)] + ['   ]' + (',' if j < len(W) - 1 else '')]
    o.append('  }' + (',' if i < len(S) - 1 else ''))
open(A, 'w').write('\n'.join(o + [' }', '}']) + '\n')
