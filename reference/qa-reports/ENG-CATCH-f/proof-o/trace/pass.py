# read-only scratch: does a bot's candidate path pass a spot (within 60 px x, 40 px y), and when
import sys
S = sys.argv[1]
for spec in sys.argv[2:]:
    who, x, y = spec.split('@'); x, y = float(x), float(y)
    P = [l.split() for l in open(f"{S}/tr/{who}-frozen.path")]
    h = next((p for p in P if abs(float(p[1]) - x) < 60 and abs(float(p[2]) - y) < 40), None)
    res = open(f"{S}/tr/{who}-frozen.txt").read().split('\n')[0].split(';')[0]
    print(f"  {who} (cand: {res.split(': ',1)[1]}) at spot {x:.0f},{y:.0f}: {'t ' + h[0] if h else 'NEVER'}")
