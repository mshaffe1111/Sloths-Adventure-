import json,glob,collections
def visits(d):
    out=[];last=None
    for v in d['V']:
        if v['t']==0 and v['broke']: continue
        out.append(v)
    return out
if __name__=='__main__':
    for base,lab in((0,'as it is'),(100,'340')):
        for who in('child','middle'):
            c=collections.Counter()
            for f in glob.glob(f'fl/{who}-*'):
                d=json.load(open(f)); 
                if (d['trial']>=100)!=(base==100): continue
                for v in visits(d):
                    k=15400<v['x']<16000 or 29600<v['x']<30300
                    c['two' if k else 'others','broke' if v['broke'] else 'over']+=1
            print(lab,who,dict(c))
    for who in('child','middle'):
        R=collections.defaultdict(lambda:[0,0,0,[],[]])
        for f in glob.glob(f'wood/{who}-*'):
            d=json.load(open(f)); k=(d['id'],d['set']); r=R[k]; r[2]+=1; r[4].append(d['maxX'])
            for v in visits(d): r[0]+=1; r[1]+=v['broke']; r[3].append(v['t'])
        for k in sorted(R,key=lambda k:(int(k[0].split('-')[0]),int(k[0].split('-')[1]),k[1])):
            r=R[k]; t=sorted(r[3]); print(who,*k,'runs',r[2],'stood on',r[0],'broke',r[1],'median t',t[len(t)//2] if t else '-','maxX',r[4])
