import json,os,sys
from PIL import Image,ImageDraw,ImageFont
from show import C,K,cel
def boxes():
    o=[]
    for l in (open('box1.txt').read()+open('box2.txt').read()).split('\n'):
        if not l.strip(): continue
        k,*r=l.split(); s=K.index(k); j=s%8; a,x,y,w,h=C[k]; f=min(471/w,608/h); X,Y=j%4*475,j//4*630+18
        for q in r: n,a1,a2,a3=q.split(','); o.append((k,n,(int(a1)-X)/f,(int(a2)-Y)/f,int(a3)/f))
    return o
def tile(b,sz): k,n,x,y,r=b; i=cel(k); R=r; return i.crop((round(x-R),round(y-R),round(x+R),round(y+R))).resize((sz,sz),3)
if __name__=='__main__':
    B=boxes(); print(len(B),len({b[0] for b in B}),[k for k in K if k not in {b[0] for b in B}]); n=40
    for s in range(0,len(B),n):
        o=Image.new('RGB',(1900,1260)); d=ImageDraw.Draw(o)
        for q,b in enumerate(B[s:s+n]): X,Y=q%8*237,q//8*252; o.paste(tile(b,234),(X,Y+14)); d.text((X+3,Y+1),f'{s+q} {b[0]} {b[1]}',fill=(255,255,0))
        o.save(f'q{s//n:02d}.png')
