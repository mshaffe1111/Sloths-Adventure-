from edges import *
# the whole road (first room 6) was seven rows with a second big one on the middle ledge and a second hole (git: 8b8dbbf06); played, it took a minute, so it is the shorter one now (12-23, 5:10 PM)
LEVEL=[
Room('1 TWO EDGES','''
........
....L...
..#####.
........
*.......
########'''),
Room('2 A FLOOR','''
........
.L......
####....
........
.....S.*
####.###'''),
Room('3 ON HIS BACK','''
........
....S.L.
...#####
........
........
#.###*##
########'''),
Room('4 HE GOES ALONE','''
........
.....L..
....###.
........
........
.###....
........
..*.....
#######.
########'''),
Room('5 THE WHOLE ROAD','''
........
.L.S....
#####...
........
........
.....###
........
*.......
####.###
########'''),
Room('6 THE OTHER WAY','''
........
..L.S...
..###...
........
*....S..
#.#.####
########'''),
]

import random
def tries(room, q, care, n=3000, seed=1):
    """a hand that pushes anything (of the rows that end somewhere: off an edge, home, against something, or one cell); `care`: how often it sees a wrong one coming. A wrong row: the laugh, and that row is undone"""
    rng = random.Random(seed); lost = 0
    for _ in range(n):
        a = room.st
        for _ in range(300):
            if room.won(a): break
            ms = q['E'][a]; far = {}
            for m, b in ms: far[(m[0], m[1], m[2], m[3])] = (m, b)
            ms = list(far.values()) if rng.random() < .8 else ms
            good = [z for z in ms if z[1] in q['alive']]; m, b = rng.choice(good) if good and rng.random() < care else rng.choice(ms)
            if b in q['alive']: a = b
            else: lost += 1
    return lost / n
def traps(room, q):
    """on the right way: each row a child could try instead that spoils it (off an edge, or all the way)"""
    a = room.st; out = []
    for m in q['path']:
        out.append([tell(z) for z, b in q['E'][a] if b not in q['alive'] and (z[6] or z[0] == 'L')]); a = [b for z, b in q['E'][a] if z == m][0]
    return out
if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['plant']:
        for r in LEVEL[1:]:
            if not any(k == 'S' for k, _, _ in r.st): continue
            p = '\n'.join(r.rows)
            for i, c in enumerate(p):
                if c == 'S': print(r.name, 'without one big one:', 'STUCK, as it should be' if not Room('', p[:i] + '.' + p[i+1:]).solve() else 'A WAY: that one is not needed')
        sys.exit()
    Q = C = R = 0
    for r in LEVEL:
        q = r.solve(); a, b = clock(q, .6), clock(q, 3); Q += a; C += b; R += q['rows']
        print(r.name); print('\n'.join('   ' + ' '.join(x) for x in r.rows)); print('   the way:', '; '.join(tell(m) for m in q['path']))
        for i, t in enumerate(traps(r, q)): print(f'   wrong instead of row {i + 1}:', '; '.join(t) or '-')
        print(f"   rows {q['rows']}, shortest ways {q['ways']}, places {q['places']}, of them spoiled {q['dead']}; quick {a:.0f} s, child {b:.0f} s; rows lost: trying anything {tries(r, q, 0):.1f}, a child {tries(r, q, .6):.1f}, a grown-up {tries(r, q, .85):.1f}")
    print(f'rows {R}; the rooms alone: quick {Q:.0f} s, child {C:.0f} s without a lost row')
