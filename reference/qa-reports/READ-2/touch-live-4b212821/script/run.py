"""run.py <port> <place>[,place] <out.json> : every stroke three times at that place. Same strokes, same seeds, same steps every time."""
import sys,json,zlib; from t import ask; from rows import *
P,places,out=sys.argv[1:4]; R=json.load(open(out)) if False else {}
def cell(pl,name,mark,ev,k,least=0):
    """he is put there, as often as it takes (5 at most), then the stroke"""
    lv,_,how,there=PLACES[pl]; seed=zlib.crc32(f'{pl}|{name}|{k}'.encode())
    for i in range(5):
        if there(ask(P,{'seed':seed},*how,{'st':1})[-1]): break
    r=ask(P,{'seed':seed+1},{'phase':[1,6,11][k]},{'st':1},{'ev':ev,'after':600,'least':least}); return r[-2],r[-1],there(r[-2])
def read(a,o,ctrl,mark):
    """what he does, and when (ms after the mark)"""
    E={}
    def at(n,s): E.setdefault(n,s['ms']-mark)
    hung=a['c'] or a['h']
    for i,s in enumerate(o):
        if s['ms']<=mark: continue
        c=ctrl[min(i,len(ctrl)-1)]; dy=(s['y']-a['y'])-(c['y']-ctrl[0]['y']); 
        if s['d'] and not a['d']: at('duck',s)
        if s['mega']: at('mega',s)
        elif s['pu']: at('punch',s)
        if s['ki']: at('kick',s)
        if s['div']: at('dive',s)
        if hung and not (s['c'] or s['h']): at('lets go',s)
        if a['w']:
            if dy<-4: at('up',s)
            if dy>6: at('down',s)
        elif hung:
            if dy<-2 and (s['c'] or s['h']): at('up',s)
            if dy>3: at('down',s)
        else:
            if s['vy']<-60 and not s['g']: at('hop',s)
            if dy>6: at('down',s)
    last=o[-1]; dys=[(s['y']-a['y'])-(ctrl[min(i,len(ctrl)-1)]['y']-ctrl[0]['y']) for i,s in enumerate(o)]
    return {'e':E,'rose':round(-min(dys)),'sank':round(max(dys)),'dx':round((last['x']-a['x'])-(ctrl[min(len(o),len(ctrl))-1]['x']-ctrl[0]['x'])),'duck':sum(17 for s in o if s['d'])}
for pl in places.split(','):
    _,ctrl,ok=cell(pl,'no press',0,[],0,2100); R[pl]={}; ALONE=[cell(pl,'steers alone',300,RUN+[[900,'up',1]],k,900)[:2] for k in range(3)]; alone=[read(a,o,ctrl,300)['e'] for a,o in ALONE]; print(pl,'steering alone, from 0.3 s on:',[{n:round(t) for n,t in e.items()} for e in alone],flush=True); print(pl,'there' if ok else 'NOT THERE',flush=True)
    for name,m,mark,ev in S:
        got=[]
        for k in range(3):
            a,o,th=cell(pl,name,mark,ev,k); steers=ev[:3]==RUN; q=read(a,o,ALONE[k][1] if steers else ctrl,mark)
            # (what steering alone does at about that time is no answer to the other thumb)
            if steers: q['e']={n:t for n,t in q['e'].items() if not any(n in e and abs(e[n]-t)<=70 for e in alone)}
            got.append({**q,'there':th})
        R[pl][name]=got; print(f'{pl:7s}{name:52s}',[(' '.join(f'{n} {round(t)}' for n,t in sorted(g['e'].items(),key=lambda z:z[1])) or '-')+f" u{g['rose']} d{g['sank']} x{g['dx']}"+('' if g['there'] else ' NOT THERE') for g in got],flush=True)
        json.dump(R,open(out,'w'))
if 'head' in places:
    Q="const q=e.pieces.find(z=>z.kind==='head');return [q.on,Math.round(q.ball.x),q.met,q.over]"; R['club']={}
    for name in ['no press']+CLUB:
        ev,mark=([],0) if name=='no press' else next((ev,mk) for n,m,mk,ev in S if n==name); row={}
        for L in (500,300,200):
            res=[]
            for k in range(2):
                r=ask(P,{'seed':zlib.crc32(f'club|{name}|{L}|{k}'.encode())},{'js':HEAD.replace('XX',str(6692-60*(L+mark+500)/1000))},{'w':500},{'phase':[1,9][k]},{'ev':ev,'after':0,'least':mark+L+400},{'js':Q}); q=r[-1]
                res.append('HIT' if q[2]==7 and not q[3] and q[1]<6700 else 'ok' if q[3] or q[1]>6694 else '?')
            row[L]=res
        R['club'][name]=row; print(f"club   {name:52s}",row,flush=True); json.dump(R,open(out,'w'))
