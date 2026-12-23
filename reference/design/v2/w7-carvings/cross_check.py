"""7-3: THE TEN CHAIRS FROM ABOVE. The first carving's lanes, and whether a child can get across (SCOUT-W7, 12-23). Design, not game code.
  python3 cross_check.py
9 squares by 9. Everything in the picture goes by whole squares. A lane is a ring of 12 squares (9 in view), 'f' = a foot is down there.
It steps one square on its own beat; the next foot's shadow is on the square for SHADOW s before it lands. A foot landing on him is a chip."""
import random
from collections import deque
W, RING, TICK, HOP, SHADOW = 9, 12, .05, .15, .5
CHAIRS = (0, 2, 4, 6, 8)
#  row: (feet, which way, seconds a step with no chair filled)
LANES = {7: ('f.f.....f.f.', 1, 1.5), 5: ('.f.f...f.f..', -1, 1.4), 3: ('.f.f...f.f..', 1, 1.3), 1: ('.f.f.f......', -1, 1.3)}
LAST_BANK = 2                    # where he lines up with his chair: the next hop is a lane, the one after it the chair
EASY = {r: (s, d, b * 1.25) for r, (s, d, b) in LANES.items()}      # and the shadow .75 s; chips never cost a heart
QUICK = .95                      # each chair filled: every step this much shorter
START_ROW, HOME_ROW = 8, 0

def make(filled, lanes=LANES):
    k = QUICK ** filled; T = {}
    for r, (s, d, b) in lanes.items(): T[r] = (s, d, max(1, round(b * k / TICK)))
    def down(c, r, t):
        if r not in T: return False
        s, d, n = T[r]; return s[(c - d * (t // n)) % RING] == 'f'
    return down

def cross(down, chair, t0, slack, limit=30.0, c0=4):
    """the soonest he can sit in `chair` leaving at tick t0, never on a square a foot is on or lands on within `slack` s of his being there"""
    hop, sl, end = round(HOP / TICK), round(slack / TICK), t0 + round(limit / TICK)
    ok = lambda c, r, a, b: not any(down(c, r, t) for t in range(a, b + 1))
    todo, seen = deque([(c0, START_ROW, t0, None)]), {(c0, START_ROW, t0)}
    layer = {t0: [(c0, START_ROW)]}
    for t in range(t0, end):
        for c, r in layer.pop(t, ()):
            for dc, dr in ((0, 0), (0, -1), (1, 0), (-1, 0), (0, 1)):
                n = (c + dc, r + dr); u = t + (1 if (dc, dr) == (0, 0) else hop)
                if not (0 <= n[0] < W and 0 <= n[1] <= START_ROW): continue
                if n[1] == HOME_ROW:
                    if n[0] == chair: return (u - t0) * TICK
                    continue
                if not ok(*n, t, u + sl) or (n, u) in seen: continue
                seen.add((n, u)); layer.setdefault(u, []).append(n)
    return None

def hand(rng, filled, chair, react, sloppy, lanes=LANES):
    """one crossing by a hand that knows no timings: it looks at the square in front, goes if no foot and no shadow is on it, and needs
    `react` s after every landing before it can go again. `sloppy`: how many of its hops go without looking. Returns (sat down?, seconds)"""
    down = make(filled, lanes); lim = round(SHADOW / TICK); hop = round(HOP / TICK)
    t = rng.randrange(400); t0 = t; c, r, ready, blind = 4, START_ROW, 0, rng.random() < sloppy
    dark = lambda c, r, t: any(down(c, r, u) for u in range(t, t + lim + 1))
    while t - t0 < 1200:
        if down(c, r, t): return False, (t - t0) * TICK
        if t >= ready:
            want = []
            if r - 1 != HOME_ROW: want.append((c, r - 1))
            elif c == chair: return True, (t + hop - t0) * TICK
            side = (c + (1 if chair > c else -1), r) if c != chair else None
            if side: want = [side] if r == LAST_BANK else [side] + want if r not in lanes and rng.random() < .6 else want + [side]
            if dark(c, r, t) and r in lanes: want.append((c, r + 1))         # a shadow on his own square: anywhere clear, back too
            for n in want:
                if n[1] == START_ROW + 1: continue
                if not dark(*n, t) or blind:
                    c, r = n; blind = rng.random() < sloppy; ready = t + hop + max(1, round(rng.gauss(react, react / 4) / TICK)); break
        t += 1
    return False, 60.0

HANDS = (('child', .45, .06), ('ordinary', .30, .03), ('sure', .18, .0))

def carving(rng, react, sloppy, lanes=LANES):
    """all five chairs, nearest first; a filled chair stays filled, even after the third chip has put him out. Returns (chips, seconds)"""
    lost, secs = 0, 0.
    for filled, chair in enumerate((4, 2, 6, 0, 8)):
        while lost < 60:
            ok, s = hand(rng, filled, chair, react, sloppy, lanes); secs += s + .6
            if ok: break
            lost += 1
    return lost, secs

if __name__ == '__main__':
    for filled in (0, 4):
        got = [cross(make(filled), ch, t0, .4) for ch in CHAIRS for t0 in range(0, 240, 12)]
        print(f'{filled} filled: a careful road exists from {sum(g is not None for g in got)} of {len(got)} starts, the longest {max(g for g in got if g is not None):.1f} s')
    wall = dict(LANES); wall[3] = ('ffffffffffff', 1, 1.)
    print('planted, a lane with no gap:', 'nobody crosses, as it should be' if cross(make(0, wall), 4, 0, .1, 12) is None else 'CROSSED, AND SHOULD NOT')
    N = 600
    for name, lanes, shadow in (('Normal', LANES, .5), ('Easy', EASY, .75)):
        SHADOW = shadow
        for who, react, sloppy in HANDS:
            rng = random.Random(5); a = [hand(rng, 0, 4, react, sloppy, lanes)[0] for _ in range(N)]; b = [hand(rng, 4, 8, react, sloppy, lanes)[0] for _ in range(N)]
            z = [carving(rng, react, sloppy, lanes) for _ in range(N // 2)]
            print(f'{name:6s} {who:9s} chipped on the first crossing {100 - 100 * sum(a) / N:3.0f}%, on the last {100 - 100 * sum(b) / N:3.0f}%; '
                  f'the whole carving {sum(x[0] for x in z) / len(z):.1f} chips, {sorted(x[1] for x in z)[len(z) // 2]:.0f} s, hearts {sum(x[0] // 3 for x in z) / len(z):.1f} each, none lost {100 * sum(x[0] < 3 for x in z) / len(z):.0f}%, two or more {100 * sum(x[0] > 5 for x in z) / len(z):.0f}%')
