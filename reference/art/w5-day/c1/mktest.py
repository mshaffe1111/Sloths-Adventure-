"""spec-test.json: the three takes create 1 paints first (the lead, 12-22): the edit runner on a GPU, the butler's LoRA, the spider without one."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); L = lambda p: {i['name']: i for i in json.load(open(os.path.join(H, p)))['items']}
f, w = L('spec-feast.json'), L('../c2/spec-web.json')
one = lambda i: {**i, 'seeds': i['seeds'][:1]}
json.dump({'items': [one(w['butlerpour']), one(w['spiderbow2']), one(f['sniffa'])]}, open(os.path.join(H, 'spec-test.json'), 'w'), indent=1)
