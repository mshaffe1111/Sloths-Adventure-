"""7-6: THE HALL FALLS WHERE HE DUG. A model of the rule and the check that every dig leaves a road (SCOUT-W7, 12-23). Design, not game code.
  python3 dig_check.py [digs]
The picture is COLS wide; row 0 is the hall's air, rows 1..ROWS are earth. A dig is the set of squares he hollowed: he goes in at the top left,
so it is always in one piece. Outside, one square is one bay of the hall (BAY px wide, ROW px deep) and:
  AIR      every square he hollowed is air out there too.
  THIN     a hall-floor square (row 1) of earth with a hollow right under it gives way one breath after he treads on it, and is air from then on.
  HOLD     whatever he dug he can hold: he walks its floors, climbs its walls, creeps under its roofs, and goes round their corners.
  FALL     he may let go anywhere and lands on the next floor below; more than SAFE rows costs a heart on Normal.
A dig LEAVES A ROAD when, from every place he can ever stand or land, he can still get to the door and back to the carving."""
import random, sys
from collections import deque
COLS, ROWS, SAFE = 9, 8, 3
DOOR = (8, 6)          # the door is in the right-hand wall of this square; it counts once the square is hollow
FULL = frozenset({'wall', 'roof', 'corner'})
ROCK = set()           # squares that can't be dug, and so are never thin

def solid(air, c, r):
    if r < 0: return False                      # above the hall: open
    return (c, r) not in air                    # outside the picture is rock

def holds(air, c, r, can):
    s = []
    if solid(air, c, r + 1): s.append('F')
    if 'wall' in can and r >= 0:
        if solid(air, c - 1, r) and r > 0: s.append('L')
        if solid(air, c + 1, r) and r > 0: s.append('R')
    if 'roof' in can and r > 0 and solid(air, c, r - 1): s.append('C')
    return s

def nexts(air, node, can):
    c, r, s = node; out = []
    H = lambda c, r: holds(air, c, r, can) if (c, r) in air else []
    for t in H(c, r):                           # an inside corner of one square
        if t != s and {s, t} not in ({'F', 'C'}, {'L', 'R'}): out.append((c, r, t))
    if s in 'FC':
        for d in (-1, 1):
            if (c + d, r) not in air: continue
            if s in H(c + d, r): out.append((c + d, r, s))
            elif 'corner' in can:               # round the edge of a floor, or of a roof
                v = r + (1 if s == 'F' else -1); w = 'L' if d == 1 else 'R'
                if w in H(c + d, v): out.append((c + d, v, w))
    else:
        for d in (-1, 1):
            if (c, r + d) not in air: continue
            if s in H(c, r + d): out.append((c, r + d, s))
            elif 'corner' in can:               # over the top of a wall, or round under its foot
                h = c + (-1 if s == 'L' else 1); w = 'F' if d == -1 else 'C'
                if w in H(h, r + d): out.append((h, r + d, w))
    q = r                                       # let go
    while not solid(air, c, q + 1): q += 1
    if q != r: out.append((c, q, 'F'))
    return out

def reach(air, start, can):
    seen, todo = {start}, deque([start])
    while todo:
        for m in nexts(air, todo.popleft(), can):
            if m not in seen: seen.add(m); todo.append(m)
    return seen

def thin(air): return [c for c in range(COLS) if (c, 1) not in air and (c, 1) not in ROCK and (c, 2) in air]

def check(dug, can=FULL):
    """'' when the dig leaves a road; else what is wrong. The worst case is all the thin floor gone; both ends are looked at."""
    hall = {(c, 0) for c in range(COLS)}
    for gone in (set(), {(c, 1) for c in thin(hall | dug)}):
        air = hall | dug | gone
        home = (0, 0, 'F') if (0, 1) not in air else (0, 1, 'L')
        for n in reach(air, home, can) | {(c, r, 'F') for (c, r) in air if solid(air, c, r + 1)}:
            got = reach(air, n, can)
            if not any(m[:2] in ((0, 0), (0, 1)) for m in got): return f'no way back to the carving from {n}'
            if DOOR in dug and not any(m[:2] == DOOR for m in got): return f'no way to the door from {n}'
    return ''

def drops(dug):
    """rows he falls if he is still on each thin square when it goes"""
    air = {(c, 0) for c in range(COLS)} | dug; out = []
    for c in thin(air):
        q = 1
        while not solid(air | {(c, 1)}, c, q + 1): q += 1
        out.append(q)
    return out

def dig(rng, steps, greed):
    """a random dig in one piece: greed 0 goes for the door, 1 wanders"""
    c, r, d = 0, 1, {(0, 1)}
    for _ in range(steps):
        if rng.random() < greed: dc, dr = rng.choice(((1, 0), (-1, 0), (0, 1), (0, -1)))
        else: dc, dr = ((DOOR[0] > c) - (DOOR[0] < c), 0) if rng.random() < .55 else (0, (DOOR[1] > r) - (DOOR[1] < r))
        n = (c + dc, r + dr)
        if 0 <= n[0] < COLS and 1 <= n[1] <= ROWS: c, r = n; d.add(n)
    return d

if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 500
    # planted faults: the check must be able to say no
    cave = {(0, 1), (0, 2), (0, 3), (1, 3), (2, 3), (3, 3), (4, 3), (1, 4), (2, 4), (3, 4), (2, 5)}
    print('planted, a cave, floors only :', check(cave, frozenset()) or 'PASSED, AND SHOULD NOT')
    print('planted, two pieces           :', check({(0, 1), (5, 5), (5, 6)}) or 'PASSED, AND SHOULD NOT')
    for name, can in (('floors only', frozenset()), ('floors and walls', frozenset({'wall'})), ('and round corners', frozenset({'wall', 'corner'})), ('and under roofs (the rule)', FULL)):
        rng = random.Random(7); bad = 0; first = ''
        for i in range(N):
            why = check(dig(rng, rng.randint(10, 70), rng.random()), can)
            if why: bad += 1; first = first or why
        print(f'{name:28s} {bad:5d} of {N} digs leave him stuck   {first}')
    for name, g, lo, hi in (('neat', .1, 20, 30), ('middling', .5, 40, 60), ('greedy', .95, 120, 200)):
        rng = random.Random(3); t = h = q = 0
        for i in range(2000):
            x = drops(dig(rng, rng.randint(lo, hi), g)); t += len(x); h += sum(v > SAFE for v in x); q += len(dig(rng, 1, 0))
        print(f'{name:9s} thin bays {t / 2000:.1f} of {COLS}, of them over a drop that costs a heart {h / 2000:.2f}')
