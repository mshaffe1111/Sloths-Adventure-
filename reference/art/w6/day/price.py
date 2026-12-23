"""What the three runs cost, from the real runs in HF-SPEND.md (caps.json: seconds a new picture, seconds an edit, minutes to load). python3 price.py
Fails if a run's long end does not fit inside its time limit: a limit that cuts a run short is money for half the pictures."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(H + '/caps.json')); a = b = 0; bad = 0
for r in '1382':
    I = json.load(open(f'{H}/spec-{r}.json'))['items']; g = sum(len(i['seeds']) for i in I if 'src' not in i); e = sum(len(i['seeds']) for i in I if 'src' in i)
    lo, hi = ((g * C['gen_s'][k] + e * C['edit_s'][k]) / 60 + C['load_min'][k] + C['sheets_min'] for k in (0, 1)); lim = int(C[r][C[r].index('--timeout') + 1][:-1])
    if r == '8': lo, hi = (v + C['walks'] * C['walk_s'][k] / 60 + C['load_min'][k] for k, v in ((0, lo), (1, hi)))  # (the walk: a second painter to load, Wan)
    if r == '1': lo, hi = lo + C['swap_min'][0], hi + C['swap_min'][1]  # (the two painters change places twice more: the Golem's face comes early)
    p, q = lo / 60 * C['rate_per_hour'], lim / 60 * C['rate_per_hour']; a += p; b += q; bad += hi > lim
    print(f"run {r}: {len(I)} pictures, {g} new + {e} edit tries, {lo:.0f} to {hi:.0f} min, limit {lim}: ${p:.2f} to ${q:.2f}   so far ${a:.2f} to ${b:.2f} {'TOO SHORT A LIMIT' if hi > lim else ''}")
raise SystemExit(bad)
