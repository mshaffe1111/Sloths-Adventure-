"""7-3: THE COURT ANSWERS WITH HIS ORDER (SCOUT-W7, 12-23). A model, not game code.   python3 court_check.py
The wall behind is cut in blocks, five across (COL px from middle to middle: the picture's five chairs) and five high (RISE px each). The chair
he filled first comes out of the lowest row, in its own column, the next out of the row over it, and so on. A chair's seat is WIDE px across. He starts on a doorstep under the middle column, and a sill waits over the fifth.
1. can every order be climbed: his jump from physics.ts (closed form, not flown), pushed off from a standstill at the chair's near edge.
2. the last climb: a chair he treads on goes down one BREATH later, and calls the next but one, which is there one breath after he trod.
   On Easy three stand ready and each calls the next but two, or Easy would be the harder one: a longer breath is a longer wait.
3. does the order cost him anything inside the picture."""
import random
from itertools import permutations
import cross_check as C, water_check as M
COL, WIDE, RISE, SILL, BREATH = 50, 64, 60, 100, {'Normal': 2.0, 'Easy': 2.5}
RUN, ACC, JUMP, UP, DOWN, SECOND, FOOT = 285., 1700., 640., 1900., 2500., 540., 21
def flight(rise, double):
    """seconds from take-off to coming down on something `rise` px higher"""
    top = JUMP ** 2 / 2 / UP + (SECOND ** 2 / 2 / UP if double else 0)
    return JUMP / UP + (SECOND / UP if double else 0) + (2 * (top - rise) / DOWN) ** .5
def reach(rise, double): t = flight(rise, double); k = RUN / ACC; return ACC * k * k / 2 + RUN * (t - k) + FOOT
def gap(a, b, w=WIDE, v=WIDE): return max(0, abs(a - b) - w / 2 - v / 2)
def climb(rng, react, sloppy, breath, n=5, ahead=2):
    """n chairs from the doorstep to the sill; the first `ahead` are up, each calls the one `ahead` of it. Returns (made it, which chair he fell from, seconds)"""
    up = [0.] * ahead; T = 0.                                  # when chair k is there; when he landed on chair k
    for k in range(n):
        up.append(T + breath); gone = T + breath; last = k == n - 1
        go = max(T + .1, 0 if last else up[k + 1]) + max(.05, rng.gauss(react, react / 4))
        if rng.random() < sloppy: go = T + rng.random() * .6              # goes without looking
        if go > gone: return False, k, go
        T = go + flight(RISE, False)
        if not last and T < up[k + 1]: return False, k, T
    return True, n, T

if __name__ == '__main__':
    one, two = reach(RISE, False), reach(RISE, True); X = [i * COL for i in range(5)]; mid = X[2]; worst = {}
    for o in permutations(range(5)):
        hops = [gap(mid, X[o[0]], SILL)] + [gap(X[a], X[b]) for a, b in zip(o, o[1:])] + [gap(X[o[4]], mid, WIDE, SILL)]
        worst[max(hops)] = worst.get(max(hops), 0) + 1
    print(f'one jump, {RISE} px up, reaches {one:.0f} px from a standstill, two reach {two:.0f}. The widest hop of each of the 120 orders: ' + ', '.join(f'{g:.0f} px in {n}' for g, n in sorted(worst.items())))
    print('planted, columns 100 px apart:', 'out of one jump, as it should be' if gap(0, 400) > one else 'NOT CAUGHT')
    for mode, b in BREATH.items():
        for who, react, sloppy in C.HANDS:
            rng = random.Random(3); N = 4000; falls = secs = 0; where = [0] * 5
            for _ in range(2 * N):
                while True:
                    ok, k, t = climb(rng, react, sloppy, b, ahead=3 if mode == 'Easy' else 2); secs += t
                    if ok: break
                    falls += 1; where[k] += 1
            print(f'{mode:6s} {who:9s} the last climb, two flights of five: {falls / N:.2f} falls by the clock alone, {secs / N:.0f} s')
    for name, order in (('nearest first', (4, 2, 6, 0, 8)), ('left to right', (0, 2, 4, 6, 8)), ('right to left', (8, 6, 4, 2, 0))):
        for who, react, sloppy in C.HANDS[:2]:
            rng = random.Random(5); N = 300; a = b = 0
            for _ in range(N):
                for f, ch in enumerate(order):
                    while not C.hand(rng, f, ch, react, sloppy)[0]: a += 1
                for f, ch in enumerate([c for c in order if c != 8] + [8]): b += M.cross(rng, f, ch, react, sloppy)[0]      # over the water the corner is always last
            print(f'filled {name}, {who:9s}: chips in the first carving {a / N:.1f}, over the water {b / N:.1f}')
