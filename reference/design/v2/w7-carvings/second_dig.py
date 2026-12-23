"""7-6's SECOND CARVING: two in one room, and one stone for the two (SCOUT-W7, 12-23). A model, not game code.   python3 second_dig.py
Played by deep_check.py's rules, but a sleeper yawns 2 s here. The pair lies in the only way to the face, and nobody gets past one who
lies there: he has to bring them out. They come in single file. The stone falls down the
shaft he climbed, so it takes whoever is in it: pull it too soon and only the first is there. And he must step out on the FAR side: back
the way he came there is a second road to him, and they take it."""
import deep_check as K, dig_check as D
PICTURE = ['P========',
           '.........',
           '.........',
           '..O......',
           '.....O...',
           '.........',
           '=B.......',
           '......BB@',
           '.........']
DOOR, YAWN = (7, 7), 2.
def use():
    at = {(c, r): ch for r, row in enumerate(PICTURE) for c, ch in enumerate(row)}; of = lambda x: [k for k, ch in at.items() if ch in x]
    K.PICTURE, K.CELL, K.ROCK, K.STONES, K.BEASTS, K.HOLLOW, K.SEEDS, K.YAWN = PICTURE, at, set(of('#@')), of('O'), of('B'), set(of('=BP')), set(of('s')), YAWN
    K.DOOR = D.DOOR = DOOR; D.ROCK = K.ROCK

def one(wait, far=True, after='RRRRR'): return 'RRR' + 'DDDDDD' + 'L' + 'U' + '.' * wait + 'U' + ('L' if far else 'R') + 'UUUU' + after
#   down D, C6 opens the left room, up to C5, wait, C4 pulls the stone, and out: far = by B, new earth; else back into D
def two(wait, far=True): return 'DDDDDDD' + 'R' + 'U' + '.' * wait + 'U' + ('R' if far else 'L') + 'UUUUU'
#   from E0 down E, F7 opens the pair's room, up to F6, wait, F5 pulls the stone, and out by G; else back into E
HOME = 'L' * 2 + 'DDDDDDD' + 'RRR'                     # the hall, down his own E, and along to the face

if __name__ == '__main__':
    use(); HANDS = (('sure', .05), ('ordinary', .15), ('child', .35)); W = range(0, 11)
    print('settled/chips. He waits under the stone (s)   ' + ' '.join(f'{w / 4:4.2f}' for w in W))
    for name, f, pre in (('the one', one, ''), ('the pair', lambda w, far: two(w, far) + 'RR', 'RRRR')):
        for far in (True, False):
            for who, th in HANDS:
                got = [K.play(pre + f(w, far), th) for w in W]
                print(f'  {name:9s} out by the {"far side" if far else "way he came"}, {who:9s}'.ljust(46) + ' '.join(f'{g[1]}/{g[2]}'.rjust(4) if g[0] else 'stop' for g in got))
    for name, p in (('all three', one(2, True, 'RRR') + two(3) + HOME), ('the pair only', 'RRRR' + two(3) + HOME)):
        dug, n, chips, t = K.play(p, .15); air = {(c, 0) for c in range(9)} | dug; a, b = K.outside(dug, False, DOOR), K.outside(dug, True, DOOR)
        print(f'{name}: {t:.0f} s, {len(dug)} squares, settled {n} of 3, chips {chips}, door {"open" if DOOR in dug else "SHUT"}; the hall: gone {"".join("ABCDEFGHI"[c] for c in range(9) if (c, 1) in dug)}, '
              f'thin {"".join("ABCDEFGHI"[c] for c, _ in sorted(D.thin(air))) or "none"}, to the door {a[0]:.0f} s ({b[0]:.0f} when the thin floor is gone); {D.check(dug) or "leaves a road"}')
    print('straight at the face, past the pair:', K.play('RRRR' + 'DDDDDDD' + 'RRR')[1])
