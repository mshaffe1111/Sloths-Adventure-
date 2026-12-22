"""The two creates' exact arguments and what they can cost at most (the lead, 12-22: $9 a day). Fails if the caps, the limits in the run scripts or the
sum disagree."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(H, 'caps.json'))); t = 0
for c in ('c1', 'c2'):
    m = int(C[c][C[c].index('--timeout') + 1][:-1]); r = int(re.search(r'^LIMIT=(\d+)', open(os.path.join(H, c, 'run.sh')).read(), re.M)[1])
    assert m == r, (c, 'run.sh', r, 'create', m); t += m; print(c, m, 'min, at most $%.2f' % (m / 60 * C['rate_per_hour']), ' '.join(C[c]))
d = t / 60 * C['rate_per_hour']; assert d <= C['day_cap'], d; print('the day at most $%.2f of $%.2f' % (d, C['day_cap']))
