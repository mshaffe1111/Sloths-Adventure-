"""7-3, THE ROUND (DIRECT-54's own idea, 12-23): his five chairs side by side over the channel. They come out one after another IN HIS ORDER, each stays a while, and round again.
Is every one of the 120 orders crossable, and how long does a hand wait? A model by the clock, not flown. A hop is 0.75 s, level."""
import random
from itertools import permutations
HOP = .75
def out(t, k, turn, stay, n=6):            # chair filled k-th (0..4): is it out at t, and for how much longer
    p = (t - k * turn) % (n * turn); return stay * turn - p if p < stay * turn else 0
def cross(order, t0, turn, stay, rng=None, react=.3, sloppy=0.):
    pos = {c: k for k, c in enumerate(order)}; t = t0; falls = 0; start = t0; c = -1; idle = 0
    while c < 5:
        nxt = c + 1; stood = t
        while True:
            here = 9 if c < 0 else out(t, pos[c], turn, stay)
            if c >= 0 and here <= 0: falls += 1; t += 2.; c = -1; break      # his own went in: back on the ledge
            left = 9 if nxt == 5 else out(t, pos[nxt], turn, stay)
            if left > HOP + .25 or (rng and rng.random() < sloppy * .05):
                r = max(.05, rng.gauss(react, react / 4)) if rng else 0
                if c >= 0 and out(t + r, pos[c], turn, stay) <= 0: falls += 1; t += 2.; c = -1; break
                t += r + HOP
                if nxt < 5 and out(t, pos[nxt], turn, stay) <= 0: falls += 1; t += 2.; c = -1; break
                c = nxt; break
            t += .05
        idle = max(idle, t - stood if c >= 0 else 0)
        if t - start > 90: return None
    return t - start, falls
for turn, stay in ((1., 3), (1., 4), (1.25, 4), (1.5, 4), (1., 5), (1.25, 5)):
    rng = random.Random(1); res = {}; stuck = 0
    for o in permutations(range(5)):
        a = [cross(o, rng.random() * 9, turn, stay, rng, .45, .06) for _ in range(20)]; stuck += sum(x is None for x in a); a = [x for x in a if x]
        if a: res[o] = (sum(x[0] for x in a) / len(a), sum(x[1] for x in a) / len(a))
    T = sorted(v[0] for v in res.values()); F = sorted(v[1] for v in res.values()); g = lambda o: ('%.0f s, %.1f falls' % res[o]) if o in res else 'NEVER'
    print(f'a turn {turn} s, stays {stay} of 6: a child: {120 - len(res)} orders never cross; time best/median/worst order {T[0]:.0f}/{T[len(T)//2]:.0f}/{T[-1]:.0f} s; falls {F[0]:.1f}/{F[len(F)//2]:.1f}/{F[-1]:.1f} | left to right {g((0,1,2,3,4))}; nearest first {g((2,1,3,0,4))}; right to left {g((4,3,2,1,0))}')
