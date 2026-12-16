# comeback.py <log.json>: every card text in the order it was on Dot's card, the +N badge and the tap hint set aside; a text shown again
# after another card was up between is a COMEBACK (said again). Prints each card's runs with x.
import json, re, sys
d = json.load(open(sys.argv[1]))
def norm(b):
    b = b.split(' | ')[0]
    b = re.sub(r"^(Dot|Pokey)", "", b); b = re.sub(r"^\+\d+", "", b)
    b = b.replace("Tap here when you've read it. I'll wait!", "").replace("Skip tips", "")
    return re.sub(r"\s+", " ", b).strip()
runs = []
for s in d['said']:
    m = re.match(r"([\d.?]+)s x(-?\d+|\?): (.*)", s, re.S)
    if not m: continue
    t, x, b = m.groups(); k = norm(b)
    if not k or k.startswith('FIND CARD'): continue
    if runs and runs[-1]['k'] == k: continue
    runs.append({'k': k, 't': t, 'x': x})
seen = {}
for r in runs:
    seen.setdefault(r['k'], []).append(r)
for k, rs in seen.items():
    tag = 'COMEBACK' if len(rs) > 1 else 'once    '
    print(tag, ' / '.join(f"{r['t']}s x{r['x']}" for r in rs), '|', k[:90])
