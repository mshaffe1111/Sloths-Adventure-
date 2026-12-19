# Usage: python3 bylines.py <before.txt> <after.txt>: each distinct card (first time its words reach Dot's bubble), before vs after, by line:
# its x and time in each; LOST (in before, not after), NEW (after only), and how many px earlier or later.
import re, sys
def cards(path):
    out = {}
    for line in open(path):
        m = re.match(r'\s*SAID ([\d.]+)s x(-?\d+): (.*)', line)
        if not m: continue
        t, x, w = float(m.group(1)), int(m.group(2)), m.group(3)
        w = re.sub(r"^(Dot|Pokey)?(\+\d+)?", '', w)
        w = re.sub(r"(Skip tips|Tap here when you've read it\. I'll wait!)$", '', w).strip()
        if w and w not in out: out[w] = (x, t)
    return out
b, a = cards(sys.argv[1]), cards(sys.argv[2])
lost = 0
for w, (x, t) in b.items():
    if w in a:
        xa, ta = a[w]
        d = xa - x
        print(f"{'same ' if abs(d) <= 150 else ('EARLY' if d < 0 else 'LATER')} {x:>6} -> {xa:<6} ({d:+5d} px)  {w[:60]}")
    else:
        print(f"LOST  {x:>6}                       {w[:60]}"); lost += 1
for w, (x, t) in a.items():
    if w not in b: print(f"NEW          -> {x:<6}               {w[:60]}")
print('LOST', lost)
