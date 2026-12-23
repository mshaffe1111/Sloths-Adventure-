import json,sys,os
S=sys.argv[-1] if len(sys.argv)>2 else '.'  # the folder holding <stage>/<before|after>_<up|side>/cov.json (tools/testlink/cover.mjs)
# him: his painted body, +-18*zoom, feet up 58*zoom (inside the art, no margin)
def meet(a,b): return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
def one(p,show=False):
    d=json.load(open(p)); c=dd=cards=hops=runs=dg=wn=0; ft=0; on=False; prev=None; lst=[]
    air=[k for k in range(1,len(d)) if d[k][6]=='ground' and d[k-1][6]!='ground' and d[k][0]>0]; ai=0
    for i,r in enumerate(d):
        while ai<len(air) and air[ai]<=i: ai+=1
        if r[1] and ai<len(air) and air[ai]-i<=45:
            q=d[air[ai]]; z=r[5]; fx=r[3]+(q[13]-r[13])*z; fy=r[4]+(q[14]-r[14])*z
            ft+=meet(r[1],[fx-20*z,fy-4*z,fx+20*z,fy+8*z])
        f,card,dot,x,y,z,st,txt,ex=r[:9]
        him=[x-18*z,y-58*z,x+18*z,y-2*z]
        if card:
            cards+=1
            if prev and prev[0]==txt and abs(card[0]-prev[1][0])+abs(card[1]-prev[1][1])>60: hops+=1
            prev=(txt,card)
        k=bool(card and meet(card,him))
        c+=k
        if k and not on: runs+=1; lst.append((f,txt,st))
        on=k
        dg+=bool(card and (r[11] or (len(r)>15 and r[15]))); wn+=bool(card and r[12])
        if dot and meet([dot[0]+8,dot[1]+6,dot[2]-8,dot[3]-6],him): dd+=1
    return len(d),cards,c,runs,dd,hops,dg,wn,ft,lst
if __name__=='__main__':
    for tag in sys.argv[1].split(','):
        T=[0]*9
        for s in ['5-%d'%i for i in range(1,10)]:
            for sh in ('up','side'):
                p=f'{S}/{s}/{tag}_{sh}/cov.json'
                if not os.path.exists(p): continue
                r=one(p); T=[a+b for a,b in zip(T,r)]
                print(tag,s,sh,'frames %d, card up %d, card on him %d in %d spells, Dot on him %d, card jumps %d, card on live %d, on its subject %d, on his next foothold %d'%r[:9], r[9] if len(sys.argv)>2 else '')
        print(tag,'ALL',T)
