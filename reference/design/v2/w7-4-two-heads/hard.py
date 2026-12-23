# the hard place in sums, before anybody has flown it: how many tries lost, by how long an eye stays open. Made-up hands. python3 hard.py
import random
random.seed(7)
H={'sure':(.35,.12,.3,.1,.03,.9),'ordinary':(.55,.25,.45,.2,.08,.5),'child':(.9,.4,.8,.35,.18,.35)} # look before the hop, spread; look before the second lean, spread; leans the wrong way; first go: sends the far one first
def run(h,hold,more):
    a,sa,b,sb,wrong,first=H[h];lost=0
    if not(random.random()<first and random.random()>2*wrong): lost+=1   # the first go, from the floor above: the far one has to go first (1.3 s apart), else 2.9 s
    else: return 0
    while lost<30:
        d=max(.1,random.gauss(a,sa))+.45+max(.1,random.gauss(b,sb)) # hop .45 s
        if random.random()>wrong*1.5 and d<hold+more*(lost-1): return lost
        lost+=1
    return lost
for hold,more in((3.8,0),(2.0,.5),(1.7,.5),(1.4,.5),(1.4,.3),(1.2,.4)):
    print(f'eye open {hold} s, {more} s more after each miss:',' '.join(f'{h} {sum(run(h,hold,more) for _ in range(20000))/20000:.1f}' for h in H))
