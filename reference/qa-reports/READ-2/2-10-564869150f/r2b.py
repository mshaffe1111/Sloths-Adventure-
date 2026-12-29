from tail_ import *
stop=float(sys.argv[3]); near=float(sys.argv[4]); home=1115
def to(x):
    global r
    for i in range(80):
        d=x-r['x']
        if abs(d)<14: r=do('h0 w34'); return
        r=do(('hr' if d>0 else 'hl')+' w34')
r=do('w50'); t0=r['t']; T=dict
while r['t']-t0<stop:
    m=mouth(r)
    if m<25:
        if abs(r['x']-home)>40 and r['y']>1130: to(home)
        else: r=do('w100')
        continue
    n0=r['t']; y0=r['y']; r=do('w150')
    # is it a tip? his head goes down and mine side slides: y falls away; else he breathes in
    tip= mouth(r)>60 and r['x']>home+6
    print('JAWS',n0,r['x'],r['y'],m,'tip?',tip)
    if not tip:
        while r['x']<near and mouth(r)>20: r=do('hr w34')
        print('close',r['t'],r['x'],r['hp'])
    while r['x']>960 and r['t']-n0<2.6: r=do('hl w34')
    r=do('h0 w34'); print('back',r['t'],r['x'],r['y'])
    l=lamps(r)
    for i in range(12):
        r=do('w200'); print((r['t'],r['x'],r['y'],r['hp'],lamps(r),dim(r)),end='')
    print()
