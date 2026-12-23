"""Contact sheets as they come (ART-W6): python sheets.py <spec.json>. Watches out/; the first picture alone, then three at a time; each sheet once, as sheet-<k>.jpg
and .b64 (under 70 KB, so it comes back in one cat). Ends when out/ALL is there and every whole group has its sheet."""
import json, os, subprocess, sys, time
X = json.load(open(sys.argv[1])); I = X['items']; W = [X.get('gate'), *X.get('wait', [])]
herd = lambda i: i['name'] in W or i.get('src', '')[14:-4] in W  # (they wait for his yes: never on a sheet with the rest)
A = X.get('alone', []); O = [i for i in I[1:] if not herd(i) and i['name'] not in A]; B = [i for i in I[1:] if herd(i)]; G = [I[:1]] + [[i] for i in I if i['name'] in A] + [O[i:i + 3] for i in range(0, len(O), 3)] + [B[i:i + 3] for i in range(0, len(B), 3)]; done = set()
there = lambda it: sum(os.path.exists(f"out/{it['name']}-s{s}.png") for s in it['seeds'])
while True:
    end = os.path.exists('out/ALL')
    for k, g in enumerate(G):
        if k in done or not (any if end else all)((there(i) > 0 if end else there(i) == len(i['seeds'])) for i in g): continue
        time.sleep(0 if end else 2); subprocess.run([sys.executable, 'peek.py', f'sheet-{k}.jpg', '420', '4', *[i['name'] for i in g]]); done.add(k); print('SHEET', k, *[i['name'] for i in g], flush=True)
    if end: break
    time.sleep(float(os.environ.get('EVERY', '10')))
