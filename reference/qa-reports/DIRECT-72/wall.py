"""7-2 "Brown Vines", the wall as data and a model that climbs it (DIRECT-52, 12-23). A model, not the game: the jump's odds are measured on the engine (hole.mts), the rest is sums.
   python3 wall.py            every hand, times and falls        python3 wall.py stuck     every state of every floor: is there a way up?        python3 wall.py plant    the planted faults
A ceiling is three stones, 140 px each: F a face, p plain, o already open. A floor is 420 wide. `h`: how far up the ceiling's top is (135, or 210: only off a cork). `t`: beetles on the floor
ABOVE that ceiling, L and R. `s`: the column his way up stands in here; `mess`: the column a cork is wanted in on THIS floor, under the high face. `pet`: columns with a petal on this floor."""
import random, sys
W, RUN, BREATH, PUSH, CORK = 140, 285, {'normal': 2.0, 'easy': 2.5}, 70, 80
WALL = [  # bottom to top: (act, stones of the ceiling over this floor, height, beetles on the floor above it, petals on this floor, what is new)
 ('1', 'Fpp', 135, '',   'C',  'he hops, as always, and bumps his head. Then the face'),
 ('1', 'ppF', 135, '',   'A',  'the other way round: a face, a far corner'),
 ('2', 'opF', 135, 'L',  'A',  'a hole nobody needs, and somebody above closes it'),
 ('2', 'FpF', 135, 'R',  'B',  'two faces: the near one is the one it is coming to'),
 ('3', 'pFp', 135, 'L',  'AC', 'it is on HIS floor, and shoves him along'),
 ('3', 'pFp', 210, '',   'AC', 'BY ACCIDENT: too high. It corks the hole he came by, and the cork is a step'),
 ('4', 'FpF', 135, 'L',  'B',  'after the vines outside: which hole is his, and which is the mess'),
 ('4', 'FpF', 210, 'R',  'AB', 'THE TURN: a mess under the high face, and wait for somebody to be annoyed'),
 ('4', 'Fpp', 210, '',   'BC', 'and once more, the other way: the first mess must be made from above, by treading'),
 ('5', 'FFF', 135, 'LR', 'AC', 'two of them. One hole to be busy with, one to go by'),
 ('5', 'FpF', 135, 'LR', 'B',  'a cork is a wall: behind it a hole is safe'),
 ('5', 'pFp', 135, 'LR', 'AC', 'only the middle, and both are coming'),
]
HANDS = {'sure': (0.15, 0.97), 'ordinary': (0.3, 0.9), 'child': (0.55, 0.78)}  # (thinks before each move, s; gets through a hole at a try)
def climb(hand, setting, rng, wall=WALL, greedy=True, log=None):
    think, odds = HANDS[hand]; odds = min(1, odds + (0.15 if setting == 'easy' else 0)); br = BREATH[setting]
    t = falls = petals = waits = 0.0; x = 2.4 * W; came = 2; k = 0; tries = 0; per = []
    while k < len(wall):
        act, stones, h, beet, pet, _ = wall[k]; t0 = t; tries += 1
        if tries > 200: return None
        below = wall[k - 1] if k else None; here = below[3] if below else ''  # the beetles on this floor
        faces = [c for c in range(3) if stones[c] in 'Fo']
        go = lambda c: abs((c + .5) * W - x) / RUN + think
        if h > 185:                                     # off a cork only: the hole under the face, made here if it was not
            can = [q for q in faces if q == came or (below and below[1][q] in 'Fo')]
            c = next((q for q in can if q != came), can[0] if can else None); made = c is not None
            if not made: return None                    # (nobody can ever make a step there)
            if came != c: t += go(c) + br; x = (c + .5) * W; # he treads on the floor's own face, and steps off
            side = [0 - W / 2, 3.5 * W - 0][here[0] == 'R'] if here else None
            if side is None: return None                # (nobody to be annoyed)
            come = abs((c + .5) * W - side) / PUSH; far = [q for q in range(3) if 'ABC'[q] in pet]
            busy = sum(2 * abs(q - c) * W / RUN / 2 for q in far); petals += len(far); t += come; waits += max(0, come - busy)
            x = (c + .5) * W; t += think
        else:
            free = [c for c in faces if c != came] or faces
            # (the one farthest from where they come from; with two of them, a second hole first, for them to be busy with)
            up = beet; c = max(free, key=lambda q: (min([abs((q + .5) * W - (-W / 2 if b == 'L' else 3.5 * W)) for b in up] or [0]), -abs((q + .5) * W - x)))
            if len(up) == 2 and len(free) > 1: d = min((q for q in free if q != c), key=go); t += go(d) + .3; x = (d + .5) * W
            t += go(c); x = (c + .5) * W
            if stones[c] == 'F':
                t += .3; cs = [q for q in ('ABC'.index(p) for p in pet) if q != c]
                # (there and back; with a petal in both corners, both)
                lo, hi = min(cs + [c]), max(cs + [c]); trip = 2 * (hi - lo) * W / RUN + .2 * len(cs) + think
                if greedy and cs: petals += len(cs); t += max(br, trip); waits += max(0, br - trip)
                else: t += br; waits += br
        n = 0
        while rng.random() > odds: t += 1.1; n += 1
        t += .9
        # a miss inside the hole drops him a storey now and then; and somebody may shove him into it
        if rng.random() < (.25 if n else 0) + (.10 if here and hand == 'child' else .03 if here else 0): falls += 1 if k >= 4 else 0; k = max(0, k - 1); came = next((q for q in range(3) if k and wall[k - 1][1][q] in 'Fo'), 2); per.append((k, t - t0)); continue
        came = c; k += 1; per.append((k - 1, t - t0))
    return t, falls, petals, waits, per
def ways(wall=WALL):
    """every floor, every column he may have come up by, every set of its holes corked or open: can he still get up?"""
    bad = []; n = 0
    for k, (act, stones, h, beet, pet, _) in enumerate(wall):
        below = wall[k - 1] if k else None; here = below[3] if below else ''
        came = [c for c in range(3) if below[1][c] in 'Fo'] if below else [0, 1, 2]
        for c0 in came:
            for corks in range(8):
                n += 1; faces = [c for c in range(3) if stones[c] in 'Fo']
                if not faces: bad.append((k, c0, corks, 'no face over him')); continue
                if h <= 185: continue                   # a face or a cork over him always answers, and he is through in 0.9 s; nobody can close it in under W / PUSH
                if not any((corks >> c & 1) or ((c == c0 or below[1][c] in 'Fo') and here) for c in faces): bad.append((k, c0, corks, 'no step, and nobody to make one'))
                if here and W / PUSH < .9 + .55: bad.append((k, c0, corks, 'shut before a child is through'))
    return n, bad
if __name__ == '__main__':
    m = sys.argv[1] if len(sys.argv) > 1 else ''
    if m == 'stuck': n, b = ways(); print(n, 'states, stuck in', len(b), b[:3])
    elif m == 'plant':
        for name, i, row in (('a ceiling with no face', 4, ('3', 'ppp', 135, 'L', 'AC', '')), ('a high floor with nobody on it', 4, ('3', 'pFp', 135, '', 'AC', '')), ('the high face over plain floor', 7, ('4', 'pFp', 210, 'R', 'AB', ''))):
            w = list(WALL); w[i] = row; print(name + ':', len(ways(w)[1]), 'states stuck')
    else:
        for s in ('normal', 'easy'):
            for hand in HANDS:
                R = [climb(hand, s, random.Random(i)) for i in range(400)]; R = [r for r in R if r]; med = lambda j: sorted(r[j] for r in R)[len(R) // 2]
                print(f'{s:7}{hand:9} the wall in {med(0):5.0f} s, falls that cost {sum(r[1] for r in R) / len(R):.1f}, petals {sum(r[2] for r in R) / len(R):.0f}, standing with nothing to do {med(3):4.1f} s')
        R = [climb('ordinary', 'normal', random.Random(i)) for i in range(400)]
        for k in range(len(WALL)): v = [d for r in R for q, d in r[4] if q == k]; print(f'  floor {k + 1:2} ({WALL[k][0]}) {sum(v) / len(v):4.1f} s   {WALL[k][5]}')
