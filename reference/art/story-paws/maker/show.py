import re,sys,pickle
from PIL import Image,ImageDraw
m=re.findall(r"'([\w-]+)\.([\w-]+)': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",open('data.ts').read())
SL=['lp','gr','gv','gn','gy','gc','gb','gp','mc','mb','mx','pk','face','da','db','hug']
C={p+'.'+n:(int(a),int(x),int(y),int(w),int(h)) for p,n,a,x,y,w,h in m if p in SL}
K=sorted(C,key=lambda k:(SL.index(k.split('.')[0]),k))
PG={}
def cel(k):
    a,x,y,w,h=C[k]
    if a not in PG: PG[a]=Image.open(f'cels-{a}.webp').convert('RGBA')
    i=PG[a].crop((x,y,x+w,y+h)); b=Image.new('RGBA',i.size,(120,165,190,255)); b.alpha_composite(i); return b.convert('RGB')
if __name__=='__main__':
    print(len(K)); n=8
    for s in range(0,len(K),n):
        o=Image.new('RGB',(1900,1260)); d=ImageDraw.Draw(o)
        for j,k in enumerate(K[s:s+n]):
            i=cel(k); f=min(471/i.width,608/i.height); i=i.resize((int(i.width*f),int(i.height*f)),1); X,Y=j%4*475,j//4*630; o.paste(i,(X,Y+18)); d.text((X+4,Y+3),f'{k} x{f:.2f}',fill=(255,255,0))
        o.save(f'v{s//n:02d}.png')
