import json,sys,os
TOL=float(os.environ.get("TOL","14"))
S='/tmp/claude-0/s/482744204183/scratchpad/cv'
def lines(p):
    d=json.load(open(p)); out=[]; cur=None
    for r in d:
        f,card,txt=r[0],r[1],r[7]
        if card and txt:
            if not cur or cur['t']!=txt or f-cur['l']>8:
                cur={'t':txt,'a':f,'l':f,'runs':[[f,f,card]]}; out.append(cur)
            else:
                k=cur['runs'][-1]
                if abs(card[0]-k[2][0])+abs(card[1]-k[2][1])<=TOL: k[1]=f
                else: cur['runs'].append([f,f,card])
                cur['l']=f
    return out
if __name__=='__main__':
    tag=sys.argv[1]; n=b=0; tot=0
    for s in ['5-%d'%i for i in range(1,10)]:
        for sh in ('up','side'):
            p=f'{S}/{s}/{tag}_{sh}/cov.json'
            if not os.path.exists(p): continue
            for c in lines(p):
                n+=1; need=0.6+0.25*len(c['t'].split()); best=max((k[1]-k[0]+1)/30 for k in c['runs']); up=(c['l']-c['a']+1)/30; tot+=best
                if best<need:
                    b+=1
                    big=[k for k in c['runs'] if k[1]-k[0]>=10]
                    if len(sys.argv)>2: print(s,sh,c['a'],'up %.1f best %.1f need %.1f'%(up,best,need),'runs',[round((k[1]-k[0]+1)/30,1) for k in big],c['t'][:60])
    print(tag,'lines',n,'not still',b,'avg best %.2f'%(tot/n))
