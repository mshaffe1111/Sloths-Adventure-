"""Takes one of the two paintings off the front page, or both, by data alone (src/assets/front/scene.json): the page as it was before stands there again, its art was never taken away.
python3 tools/art/front/without.py new        the first visit's painting
python3 tools/art/front/without.py played     the group photograph (played and done)"""
import json, re, sys
A = 'src/assets/front/scene.json'; t = open(A).read()
OLD = lambda row: {'ground': 'world', 'people': True, 'log': True, 'name': {'log': 'namelog', 'letters': 'name', 'tilt': 0, 'vines': True}, 'pair': None, 'row': row, 'layers': 'air'}
for who in sys.argv[1:]:
    for k in ('played', 'done') if who == 'played' else ('new',): t, n = re.subn(rf'^ "{k}": .*,$', lambda m: f' "{k}": {json.dumps(OLD(k != "new"))},', t, flags=re.M); assert n == 1, k
json.loads(t); open(A, 'w').write(t)
