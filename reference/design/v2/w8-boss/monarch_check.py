"""8-10, THE MONARCH: how near do you let her come? (SCOUT-W7, 12-23) A model of round 1's numbers, not game code.   python3 monarch_check.py
Awake she comes to him in the dark at COME px/s from FAR away. Dot's feathers go up at FEATHERS px. Both thumbs off, and SHUT s later his eyes
are half shut, which is enough for her: she hangs herself up on the nearest perch (one every PERCH px) and stays. At 2.0 s he sees her; he opens his eyes, and has one BREATH to get
beside her: run, and HOP s to get up to her bough. If she is within TOUCH before that she lifts him off: that is the loss."""
import random
FAR, COME, FEATHERS, SHUT, PERCH, TOUCH, RUN, HOP, BESIDE, OPEN = 900, 200, (650, 480, 330), .6, 160, 40, 285, .6, 60, .2
HANDS = (('child', .5, .16), ('ordinary', .3, .08), ('sure', .2, .04))
def one(rng, react, wob, feather, breath, late=0.):
    """he lets go at this feather. Returns 'taken', 'beside' or 'too far', and how near she hung"""
    act = lambda: max(.08, rng.gauss(react, wob))
    if feather is None: return 'taken', 0
    near = FEATHERS[feather] - COME * (act() + late + SHUT)
    if near <= TOUCH: return 'taken', 0
    perch = max(BESIDE, round((near + rng.uniform(-PERCH / 2, PERCH / 2)) / 1))          # the perches are where they are
    t = OPEN + act() + max(0, perch - BESIDE) / RUN + HOP
    return ('beside' if t <= breath else 'too far'), perch
if __name__ == '__main__':
    print('planted, he never lets go:', one(random.Random(1), .3, 0, None, 2.)[0])
    for mode, breath in (('Normal', 2.), ('Easy', 2.5)):
        for who, react, wob in HANDS:
            row = []
            for f in (0, 1, 2):
                rng = random.Random(4); N = 4000; got = [one(rng, react, wob, f, breath)[0] for _ in range(N)]
                row.append(f'feather {f + 1}: beside her {100 * got.count("beside") / N:3.0f}%, too far {100 * got.count("too far") / N:3.0f}%, taken {100 * got.count("taken") / N:2.0f}%')
            rng = random.Random(4); got = [one(rng, react, wob, 2, breath, rng.uniform(0, 1.4))[0] for _ in range(4000)]
            row.append(f'third, and then hangs on for up to 1.4 s: beside {100 * got.count("beside") / 4000:.0f}%, taken {100 * got.count("taken") / 4000:.0f}%')
            print(f'{mode:6s} {who:9s} ' + ' | '.join(row))
