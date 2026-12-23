"""7-3: THE LAST FIVE CHAIRS, over the water (SCOUT-W7, 12-23). Design, not game code.   python3 water_check.py
Rows 7 and 5 are giants' feet as in cross_check.py, a bank after each (6, 4); rows 3, 2, 1 are water; row 0 the chairs.
In a water lane 's' is a slab and 't' a turtle. They go by whole squares on their lane's beat and carry him along. The square they come to
next shows a ripple SHADOW s before. A turtle he has stood on for SINK s goes under, for DOWN s, all of its pair together.
The chair in the corner, column 8, keeps its back to him until the other four are filled: it is always the tenth. For it alone everybody is
LAST quicker again. It is the picture's one hard place, on purpose (the lead, 12-23).
Off his footing, or carried off the edge: a chip, and he is back on the last bank he stood on.
THE POLITE ONE: stand still on a bank for WAIT s in front of row 5 or row 7, and that lane stops, one foot in the air, for HELD s. Once a crossing each."""
import random
W, RING, TICK, HOP, SHADOW, SINK, DOWN, WAIT, HELD = 9, 12, .05, .15, .5, 2.4, 1.5, 1.2, 1.8
FEET = {7: ('f.f..f.f....', 1, 1.3), 5: ('.f.f..f.f...', -1, 1.2)}
WATER = {3: ('ssss..ssss..', -1, 1.5), 2: ('sss...sss...', 1, 1.4), 1: ('tt..tt..tt..', -1, 1.8)}
QUICK, LAST, BANKS = .95, .95, (8, 6, 4)

class Picture:
    water = WATER
    def __init__(s, filled, easy=False, polite=True):
        k = QUICK ** filled * (LAST if filled == 4 else 1) * (1.25 if easy else 1); s.k = k; s.sh = SHADOW * (1.5 if easy else 1); s.polite = polite
        s.lane = {r: [p, d, b * k, 0., 0] for r, (p, d, b) in {**FEET, **s.water}.items()}      # pattern, way, beat, time in the beat, steps
        s.held, s.asked, s.under, s.stood = {}, set(), {}, 0.
    def at(s, r, c, ahead=0):
        p, d, _, _, n = s.lane[r]; i = (c - d * (n + ahead)) % RING
        return p[i], i // 4
    def soon(s, r): return r not in s.held and s.lane[r][3] >= s.lane[r][2] - s.sh        # its next step is showing
    def ok(s, r, c):
        """does it look good to hop there now: what is there, and what the shadow or the ripple says is coming"""
        if not 0 <= c < W: return False
        if r in BANKS: return True
        see = [s.at(r, c)] + ([s.at(r, c, 1)] if s.soon(r) else [])
        if r in FEET: return all(x != 'f' for x, _ in see)
        return all(x != '.' and g not in s.under for x, g in see)
    def step(s, him, still):
        """one tick; returns him moved, and what went wrong or ''"""
        c, r = him; why = ''
        s.stood = s.stood + TICK if still else 0.
        for f in (7, 5):
            if s.polite and r == f + 1 and r in BANKS and s.stood >= WAIT and f not in s.asked: s.asked.add(f); s.held[f] = HELD
        for f in list(s.held):
            s.held[f] -= TICK
            if s.held[f] <= 0: del s.held[f]
        for f, L in s.lane.items():
            if f in s.held: continue
            L[3] += TICK
            if L[3] >= L[2]:
                L[3] = 0.; L[4] += 1
                if f == r and r in WATER: c += L[1]
        for g in list(s.under):
            s.under[g] -= TICK
            if s.under[g] <= 0: del s.under[g]
        if not 0 <= c < W: why = 'carried off'
        elif r in FEET and s.at(r, c)[0] == 'f': why = 'a foot'
        elif r in WATER:
            x, g = s.at(r, c)
            if x == '.' or g in s.under: why = 'wet'
        return (c, r), why

def cross(rng, filled, chair, react, sloppy, easy=False, polite=True):
    """one animal carried to its chair by a hand that looks one hop ahead; returns chips, seconds"""
    P = Picture(filled, easy, polite); [P.step((4, 8), False) for _ in range(rng.randrange(200))]; P.stood = 0.
    him, back, ready, t, chips, ride = (4, 8), (4, 8), 0., 0., 0, 0.
    blind = rng.random() < sloppy; why_ = {}
    while t < 120 and chips < 30:
        t += TICK; c, r = him; hopped = False
        if t >= ready:
            if r == 1 and c == chair: return chips, t + HOP, why_
            up = (c, r - 1); toward = 1 if chair > c else -1; opts = []
            if r == 1:                                            # the turtles: go along the pair toward the chair, else ride; back if sinking
                if chair != c: opts.append((c + toward, r))
                if ride > .9 or not 1 <= c <= 7: opts += [(c, r + 1), (c - toward, r)]
            elif r in WATER:
                drift = P.lane[r][1]; edge = c + drift * 2 < 0 or c + drift * 2 >= W
                opts = [up] + ([(c - drift, r)] if edge or (c - chair) * drift > 0 else []) + ([(c, r + 1)] if edge else [])
            elif r in FEET: opts = [up] + ([(c, r + 1), (c + 1, r), (c - 1, r)] if not P.ok(r, c) else [])
            else: opts = ([(c + toward, r)] if r == 4 and abs(chair - c) > 1 else []) + [up]
            for n in opts:
                if n[1] >= 1 and 0 <= n[0] < W and n[1] <= 8 and (P.ok(n[1], n[0]) or blind):
                    him = n; hopped = True; blind = rng.random() < sloppy; ready = t + HOP + max(.05, rng.gauss(react, react / 4)); ride = 0.; break
        if him[1] in BANKS: back = him
        him, why = P.step(him, not hopped)
        if not why and him[1] == 1:
            ride += TICK
            if ride >= SINK: P.under[P.at(1, him[0])[1]] = DOWN; why = 'sank'
        if why: chips += 1; why_[why] = why_.get(why, 0) + 1; him = back; ready = t + .8; ride = 0.
    return chips, t, why_

HANDS = (('child', .45, .06), ('ordinary', .30, .03), ('sure', .18, .0))
ORDER = (4, 2, 6, 0, 8)
if __name__ == '__main__':
    Picture.water = {**WATER, 2: ('............', 1, 1.4)}; rng = random.Random(1)
    print('planted, a water lane with nothing in it:', 'nobody crosses, as it should be' if all(cross(rng, 0, 4, .18, 0)[1] >= 120 or cross(rng, 0, 4, .18, 0)[0] >= 30 for _ in range(4)) else 'CROSSED, AND SHOULD NOT')
    Picture.water = WATER
    for easy in (False, True):
        for who, react, sloppy in HANDS:
            rng = random.Random(5); n = 300; per = [0.] * 5; secs = []; why = {}; hearts = []
            for _ in range(n):
                tot = 0.; lost = 0
                for f, ch in enumerate(ORDER):
                    a, t, w = cross(rng, f, ch, react, sloppy, easy); per[f] += a / n; tot += t; lost += a
                    for k, v in w.items(): why[k] = why.get(k, 0) + v / n
                secs.append(tot); hearts.append(lost // 3)
            print(('Easy  ' if easy else 'Normal'), f'{who:9s} chips at each chair {" ".join(f"{p:.1f}" for p in per)}  in all {sum(per):4.1f}, {sorted(secs)[n // 2]:.0f} s, hearts {sum(hearts) / n:.1f} each, none lost {100 * hearts.count(0) / n:.0f}%, two or more {100 * sum(h > 1 for h in hearts) / n:.0f}%   ', ' '.join(f'{k} {v:.1f}' for k, v in sorted(why.items())))
