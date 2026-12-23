"""7-6's FIRST CARVING, played along the road it teaches, at the toy's own speeds (ENG-W7DIG, dig.ts at 9a26b5470). SCOUT-W7, 12-23. A model.
  python3 first_dig.py
He digs D down to the left room, along to the right room, back, up under the stone, and slips out to the right. How long he holds it up,
and how slow his thumb is at every turn, decides whether the stone comes down on both sleepers, on one, or on nobody."""
from collections import deque
DIG, WALK, BEAST, WOBBLE, FALL = 1 / 4, 1 / 5, 1 / 2.6, .5, 9     # WOBBLE: from when he leaves; he holds it up while he is under it
ROOMS = {(1, 6), (2, 6), (6, 6), (7, 6)}
STONE = (4, 3)
ROAD = [(1, 0), (2, 0), (3, 0)] + [(3, r) for r in range(1, 7)] + [(4, 6), (5, 6), (4, 6), (4, 5), (4, 4), 'wait', (5, 4), (5, 3), (5, 2), (5, 1), (5, 0)]
TURNS = {(3, 1), (4, 6), (4, 5), (5, 4), (5, 3)}

def way(air, a, b):
    seen, todo = {a: None}, deque([a])
    while todo:
        c = todo.popleft()
        if c == b:
            while seen[c] not in (None, a): c = seen[c]
            return c
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (c[0] + d[0], c[1] + d[1])
            if n in air and n not in seen: seen[n] = c; todo.append(n)
    return a

def play(yawn, dawdle, thumb):
    air = {(c, 0) for c in range(9)} | ROOMS; dug = set(air)
    him, step, busy, loose = (0, 0), 0, 0., None
    zz = [dict(at=(2, 6), wake=None, move=0., under=False), dict(at=(6, 6), wake=None, move=0., under=False)]
    t, dt = 0., 1 / 30
    while t < 40:
        t += dt
        if step < len(ROAD) and t >= busy:                         # him
            n = ROAD[step]; step += 1
            if n == 'wait': busy = t + dawdle
            else:
                busy = t + (WALK if n in air else DIG) + (thumb if n in TURNS else 0); him = n; air.add(n)
        for z, door in zip(zz, ((3, 6), (5, 6))):                  # the sleepers
            if z['under']: continue
            if z['wake'] is None:
                if door in air: z['wake'] = t + yawn; z['move'] = z['wake'] + BEAST
            elif t >= z['move'] and z['wake'] <= t:
                z['at'] = way(air, z['at'], him); z['move'] = t + BEAST
            if z['at'] == him and z['wake'] is not None and t > z['wake']: return 'touched'
        if (4, 4) in air and (loose is None or t < loose and him == (4, 4)): loose = t + WOBBLE     # the stone: down column E to its foot
        if loose is not None and t >= loose:
            row = 3 + int((t - loose) * FALL)
            for z in zz:
                if z['at'][0] == 4 and 3 <= z['at'][1] <= row: z['under'] = True
            if him[0] == 4 and 3 <= him[1] <= row: return 'touched'
            if row >= 6: return ('nobody', 'one', 'both')[sum(z['under'] for z in zz)]
    return 'never fell'

if __name__ == '__main__':
    print('holds the stone up (s):          ' + ' '.join(f'{d / 4:5.2f}' for d in range(0, 17, 2)))
    for yawn in (1., 2., 3.):
        for name, thumb in (('sure', .0), ('ordinary', .15), ('child', .35)):
            print(f'yawn {yawn:.0f} s, {name:9s} thumb: ' + ' ' * 5 + ' '.join(f'{play(yawn, d / 4, thumb)[:5]:>5s}' for d in range(0, 17, 2)))
