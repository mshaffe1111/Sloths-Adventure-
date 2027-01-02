# enlarged, with a grid: out.png [new] set.frame,x,y,N ...   (px of the frame)
import sys,os
from hdpaws import frames,load
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/tmp/claude-0/s/955264230877/scratchpad/fp/row.ttf',13)
PG={}
def cel(s,k,new=False):
    p,x,y,w,h=frames(s)[k]; key=(s,p,new); n=f'hdnext/{s}-{p}.png'
    if key not in PG: PG[key]=load(n if new and os.path.exists(n) else f'hd/{s}-{p}.webp')
    i=PG[key].crop((x,y,x+w,y+h)); b=Image.new('RGBA',i.size,(120,165,190,255)); b.alpha_composite(i); return b.convert('RGB')
if __name__=='__main__':
    A=sys.argv[2:]; new='new' in A; L=[a for a in A if ',' in a]; o=Image.new('RGB',(1900,645*-(-len(L)//3))); d=ImageDraw.Draw(o)
    for q,a in enumerate(L):
        n,x0,y0,N=a.split(','); s,k=n.split('.'); x0,y0,N=int(x0),int(y0),int(N); c=cel(s,k,new); z=624/N; X,Y=q%3*633,q//3*645; o.paste(c.crop((x0,y0,x0+N,y0+N)).resize((624,624),3),(X,Y+18)); d.text((X+2,Y+1),f'{a}  size {c.size}',font=f,fill=(255,255,0)); st=20 if N>110 else 10
        for g in range(0,N+1,st):
            for h in range(0,N+1,st): u,v=X+g*z,Y+18+h*z; d.line([(u-3,v),(u+3,v)],fill=(255,0,255)); d.line([(u,v-3),(u,v+3)],fill=(255,0,255))
            d.text((X+g*z+2,Y+19),str(g+x0),font=f,fill=(255,255,0)); d.text((X+2,Y+18+g*z),str(g+y0),font=f,fill=(0,255,255))
    o.save(sys.argv[1])
