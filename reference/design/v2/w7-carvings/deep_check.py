"""7-6's DEEP CARVING, and the hall that is left when he steps out (SCOUT-W7, 12-23). A model, not game code.   python3 deep_check.py
's' = a seed, worth having; A1 is the sill he steps out on, rock; H3 is the lock: it stands under the hole beside the face, and only falls if he digs under it.
Each plan is a road a player might dig, played at the toy's speeds (first_dig.py). Then the hall outside: how long his best way to the door is,
what it costs, and how many sleepers he left on it."""
import heapq, sys
from collections import deque
import dig_check as D
PICTURE = ['P========',
           '#.....s##',
           '.sO...#=@',
           '......#O.',
           '.=B.s.#..',
           '.....O#s.',
           '..#...#..',
           's...B=.=B',
           '#.......#']
DOOR = (7, 2)          # the little hole beside the face; the stone at H3 is its lock
CELL = {(c, r): ch for r, row in enumerate(PICTURE) for c, ch in enumerate(row)}
ROCK = {k for k, ch in CELL.items() if ch in '#@'}
STONES = [k for k, ch in CELL.items() if ch == 'O']
BEASTS = [k for k, ch in CELL.items() if ch == 'B']
HOLLOW = {k for k, ch in CELL.items() if ch in '=BP'}
SEEDS = {k for k, ch in CELL.items() if ch == 's'}
DIG, WALK, BEAST, WOBBLE, FALL, YAWN = 1 / 4, 1 / 5, 1 / 2.6, .5, 9, 1.   # WOBBLE: from when he leaves; he holds it up while he is under it
STEP = {'L': (-1, 0), 'R': (1, 0), 'U': (0, -1), 'D': (0, 1)}

def way(air, a, b):
    seen, todo = {a: None}, deque([a])
    while todo:
        c = todo.popleft()
        if c == b:
            while seen[c] not in (None, a): c = seen[c]
            return c
        for d in STEP.values():
            n = (c[0] + d[0], c[1] + d[1])
            if n in air and n not in seen: seen[n] = c; todo.append(n)
    return a

def play(plan, thumb=.1):
    """plan: letters a square each, and '.' = wait a quarter second. Returns what he hollowed, who is settled, chips, seconds"""
    air = set(HOLLOW); him = (0, 0); t = busy = 0.; dt = 1 / 30; i = 0; chips = 0; safe = 0.
    st = [dict(at=s, loose=None, top=s[1], done=False) for s in STONES]
    zz = [dict(at=b, wake=None, move=0., gone=False) for b in BEASTS]; last = ''
    while i < len(plan) or t < busy + .5 or any(s['loose'] and not s['done'] for s in st):
        t += dt
        if t > 120: break
        if t >= busy and i < len(plan):
            k = plan[i]; i += 1
            if k == '.': busy = t + .25
            else:
                n = (him[0] + STEP[k][0], him[1] + STEP[k][1])
                blocked = n in ROCK or not (0 <= n[0] < 9 and 0 <= n[1] < 9) or any(s['at'] == n and not s['done'] for s in st) \
                    or any(z['at'] == n and not z['gone'] and (z['wake'] is None or t < z['wake']) for z in zz)   # fat: nobody gets past one who lies there
                if blocked: return None, f'blocked at {n} by letter {i}', 0, 0
                busy = t + (WALK if n in air else DIG) + (thumb if k != last else 0); him = n; air.add(n); last = k
        for z in zz:
            if z['gone']: continue
            if z['wake'] is None:
                room = {z['at']} | {q for q in HOLLOW if q[1] == z['at'][1] and abs(q[0] - z['at'][0]) == 1 and q[1] > 0}
                if any((q[0] + d[0], q[1] + d[1]) in air - room for q in room for d in STEP.values()): z['wake'] = t + YAWN; z['move'] = z['wake'] + BEAST
            elif t >= z['move']: z['at'] = way(air, z['at'], him); z['move'] = t + BEAST
            if z['wake'] is not None and t > z['wake'] and z['at'] == him and t > safe: chips += 1; safe = t + 1.5
        for s in st:
            if s['done']: continue
            c, r = s['at']
            if s['loose'] is None or (t < s['loose'] and him == (c, r + 1)):
                if (c, r + 1) in air: s['loose'] = t + WOBBLE              # him right under it: paws up, and it waits
            elif t >= s['loose']:
                foot = r
                while (c, foot + 1) in air: foot += 1
                row = min(foot, r + int((t - s['loose']) * FALL))
                for z in zz:
                    if not z['gone'] and z['at'][0] == c and r <= z['at'][1] <= row: z['gone'] = True
                if him[0] == c and r <= him[1] <= row and t > safe: chips += 1; safe = t + 1.5
                if row >= foot: s['done'] = True; air.add((c, r))
    one, todo = {(0, 0)}, [(0, 0)]                                  # only what joins the hall is his dig: a room never opened stays shut
    while todo:
        c, r = todo.pop()
        for d in STEP.values():
            q = (c + d[0], r + d[1])
            if q in air and q not in one: one.add(q); todo.append(q)
    return {q for q in one if q[1] > 0}, sum(z['gone'] for z in zz), chips, t

RUN, CLIMB, CREEP, TURN, BAY, DEEP = 285., 220., 130., .3, 320., 140.
def outside(dug, thin_gone=False, to=DOOR):
    """his quickest way from the carving to `to` that costs no heart: seconds, hearts lost, steps of it hand over hand"""
    air = {(c, 0) for c in range(9)} | dug
    if thin_gone: air |= {(c, 1) for c in D.thin(air)}
    start = (0, 0, 'F') if (0, 1) not in air else (0, 1, 'L'); best = {}; todo = [(0., 0, 0, start)]
    while todo:
        s, h, hand, n = heapq.heappop(todo)
        if n in best: continue
        best[n] = 1
        if n[:2] == to: return s, h, hand
        for m in D.nexts(air, n, D.FULL):
            fell = m[1] - n[1] if m[2] == 'F' and m[1] > n[1] + 0 and not (abs(m[0] - n[0]) == 1) else 0
            if fell: c, hh = .25 * fell ** .5 + .2, int(fell > D.SAFE)
            elif n[2] == 'F' == m[2]: c, hh = BAY / RUN, 0
            elif n[2] in 'LR' and m[2] == n[2]: c, hh = DEEP / CLIMB, 0
            elif n[2] == 'C' == m[2]: c, hh = BAY / CREEP, 0
            else: c, hh = TURN, 0
            if hh: continue                                      # the way that costs no heart
            heapq.heappush(todo, (s + c, h + hh, hand + (m[2] != 'F'), m))
    return None

FIRST = 'RRR' + 'DDD' + 'L' + 'R'                                 # stone C, on the first sleeper
MIDDLE = 'DDDDDD' + 'RD'                                        # down E, and through under stone F
LOCK = 'RR' + 'UUU' + 'R'                                       # into the far room, up under the lock, and aside
OUT = '.' * 4 + 'L' + 'UU'                                      # it falls; up through the place where it was
PLANS = {
    'the short way        ': 'RRRR' + MIDDLE + LOCK + OUT,
    'the short way, dawdling': 'RRRR' + MIDDLE + 'R' + '..' + 'R' + '..' + 'UUU' + 'R' + OUT,
    'neat, all three      ': FIRST + 'U' * 3 + 'R' + MIDDLE + LOCK + OUT,
    'greedy, all the seeds': FIRST + 'UUU' + 'RRR' + 'DU' + 'LLLLL' + 'DDDD' + 'DDD' + 'LR' + 'UU' + 'RR' + 'UR' + 'DD' + 'RD' + LOCK + OUT,
}
if __name__ == '__main__':
    D.DOOR = DOOR; D.ROCK = ROCK
    for name, plan in PLANS.items():
        dug, got, chips, t = play(plan)
        if dug is None: print(name, got); continue
        air = {(c, 0) for c in range(9)} | dug; thin = D.thin(air); far = [v for v in D.drops(dug) if v > D.SAFE]
        slow = [play(plan, th)[2] for th in (.2, .35)]
        a, b = outside(dug), outside(dug, True)
        if not a or not b: print(name, f'{t:.0f} s, settled {got}, chips {chips}: the door is not reached', a, b, D.check(dug)); continue
        print(f'{name} {t:4.0f} s, {len(dug):2d} squares, seeds {len(SEEDS & dug)} of {len(SEEDS)}, settled {got} of 3, chips {chips} (slower thumbs {slow[0]}, {slow[1]}), door {"open" if DOOR in dug else "SHUT"} | hall: open shafts {sum((c, 1) in air for c in range(9))}, thin {len(thin)}, of them a heart {len(far)}; '
              f'to the door {a[0]:.0f} s ({b[0]:.0f} once the thin floor is gone), hand over hand {b[2]} | {D.check(dug) or "leaves a road"}')

    import random
    base = play(PLANS['neat, all three      '])[0]; rng = random.Random(4)
    for extra in (0, 8, 16, 24):
        rows = []
        for _ in range(1 if not extra else 120):
            dug = set(base)
            while len(dug) < len(base) + extra:                  # more digging, always from a square he has
                c, r = rng.choice(sorted(dug)); d = rng.choice(list(STEP.values())); q = (c + d[0], r + d[1])
                if 0 <= q[0] < 9 and 1 <= q[1] < 9 and q not in ROCK and q not in STONES: dug.add(q)
            a = outside(dug, True); end = outside(dug, True, (8, 0)); thin = D.thin({(c, 0) for c in range(9)} | dug)
            rows.append((a[0], a[2], sum((c, 1) in dug for c in range(9)), len(thin), sum(v > D.SAFE for v in D.drops(dug)), D.check(dug) == '', end[0]))
        n = len(rows); m = [sum(x[i] for x in rows) / n for i in range(7)]
        print(f'neat and {extra:2d} squares more: to the door {m[0]:4.1f} s (to the far end of the hall {m[6]:4.1f}), hand over hand {m[1]:4.1f}, bays gone {m[2]:.1f}, thin {m[3]:.1f}, so what stood on {m[2] + m[3]:.1f} of 7 is lost; leaves a road {100 * m[5]:.0f}%')
