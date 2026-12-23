import json,glob,os,sys
S='/tmp/claude-0/s/482744204183/scratchpad/ls/'
V='-v' in sys.argv; ids=[l.strip() for l in open(S+'../ids.txt')]; ids=[i for i in ids if os.path.exists(S+f'w6a/{i}.json') and os.path.exists(S+f'w6b/{i}.json')]
T=dict(plays=0,err=0,endDiff=0,cardsB=0,cardsA=0,lost=0,gain=0,storyB=0.,storyA=0.,overB=0.,overA=0.,tipOver=0.,shortStory=0,newShort=0,tipShorter=0,tapB=0,tapA=0,taplost=0)
W=[]
for i in ids:
    B,A=(json.load(open(S+f'{t}/{i}.json')) for t in ('w6b','w6a'))
    for b,a in zip(B,A):
        T['plays']+=1
        if 'error' in b or 'error' in a: T['err']+=1; W.append((i,b['play'],'ERR',b.get('error'),a.get('error'))); continue
        if b['end']!=a['end']: T['endDiff']+=1; W.append((i,b['play'],'END',b['end'],a['end']))
        def tot(d):
            m={}
            for c in d['cards']:
                k=(c['text']); e=m.setdefault(k,dict(kind=c['kind'],seen=0,takes=c['takes'],why=c['why'],n=0,best=0,up=c['up'],over=0)); e['seen']+=c['seen']; e['n']+=1; e['best']=max(e['best'],c['seen']); e['over']+=c['over']
            return m
        mb,ma=tot(b),tot(a); T['cardsB']+=len(mb); T['cardsA']+=len(ma)
        for k in mb:
            if k not in ma: T['lost']+=1; W.append((i,b['play'],'LOST',mb[k]['kind'],round(mb[k]['seen'],1),k[:70]))
        for k in ma:
            if k not in mb: T['gain']+=1; W.append((i,b['play'],'GAIN',ma[k]['kind'],round(ma[k]['seen'],1),k[:70]))
        for k in mb:
            if mb[k]['kind']=='story': T['storyB']+=mb[k]['seen']; T['overB']+=mb[k]['over']
        for k in ma:
            c=ma[k]
            if c['kind']=='story':
                T['storyA']+=c['seen']; T['overA']+=c['over']
                if c['best']<c['takes']-.05:
                    T['shortStory']+=1
                    if k in mb and mb[k]['best']>=mb[k]['takes']-.05: T['newShort']+=1; W.append((i,b['play'],'NEWSHORT',round(mb[k]['best'],1),round(c['best'],1),c['takes'],c['why'],k[:70]))
            else:
                T['tipOver']+=c['over']
                if k in mb and c['best']<mb[k]['best']-.3: 
                    T['tipShorter']+=1; W.append((i,b['play'],'TIPSHORTER',c['kind'],round(mb[k]['best'],1),round(c['best'],1),'takes',c['takes'],mb[k]['why'],c['why'],k[:60]))
        tb,ta=(any(c['tap'] for c in d['cards']) for d in (b,a)); T['tapB']+=tb; T['tapA']+=ta
        if tb and not ta: T['taplost']+=1; W.append((i,b['play'],'TAPLOST'))
print(len(ids),'levels',{k:(round(v) if isinstance(v,float) else v) for k,v in T.items()})
if V:
    for w in W: print(*w)
