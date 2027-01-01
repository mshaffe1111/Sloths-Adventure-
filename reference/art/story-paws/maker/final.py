from sheet import boxes,tile
from count import W,U,ONE
from PIL import Image,ImageDraw,ImageFont
B=boxes(); S='/tmp/claude-0/s/955264230877/scratchpad/'; F=lambda z: ImageFont.truetype(S+'fp/row.ttf',z)
def val(i): return (str(W[i]),(235,60,50)) if i in W else (U[i],(245,190,40)) if i in U else (f'{ONE[i]} seen',(150,170,160)) if i in ONE else ('3',(90,200,110))
def sheet(ix,sz,nc,fn,big=False):
    nr=-(-len(ix)//nc); h=sz+(44 if big else 36); o=Image.new('RGB',(nc*(sz+6)+6,nr*h+6),(20,24,22)); d=ImageDraw.Draw(o)
    for q,i in enumerate(ix):
        X,Y=6+q%nc*(sz+6),6+q//nc*h; t,c=val(i); o.paste(tile(B[i],sz),(X,Y)); d.rectangle([X,Y,X+sz-1,Y+sz-1],outline=c,width=5 if i in W else 3)
        d.text((X+2,Y+sz+1),f'{i} {B[i][0]}',font=F(15 if big else 11),fill=(230,230,220)); d.text((X+2,Y+sz+(18 if big else 14)),f'{B[i][1]}:  {t}',font=F(18 if big else 14),fill=c)
    o.save(fn,quality=88); print(fn,o.size)
if __name__=='__main__':
    D='/home/user/Sloths-Adventure-/reference/art/story-paws/'; import os; os.makedirs(D,exist_ok=True)
    sheet(range(len(B)),140,20,D+'1-all-paws.jpg'); w=[i for i in range(len(B)) if i in W or i in U]; sheet(w,230,10,D+'2-not-three.jpg',True); print(len(W),len(U),len({B[i][0] for i in W}))
    import collections
    g=collections.defaultdict(list)
    for i in sorted(W): g[B[i][0]].append(f'{B[i][1]} {W[i]} (#{i})')
    for k,v in g.items(): print(k,'|',', '.join(v))
    print([ (i,B[i][0],B[i][1],U[i]) for i in sorted(U)])
