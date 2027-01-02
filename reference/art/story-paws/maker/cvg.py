import re,sys
from PIL import Image,ImageDraw
t=open('/home/user/Sloths-Adventure-/src/game/meecaCarveData.ts').read(); R={k:(int(x),int(y),int(w),int(h)) for k,x,y,w,h in re.findall(r'"(carve_\d+)": ?\{"x": (\d+), "y": (\d+), "w": (\d+), "h": (\d+)',t)}
AX={k:float(a) for k,a in re.findall(r'"(carve_\d+)": ?\{[^}]*"ax": ([\d.]+)',t)}
def grid(src,ks,fn,x0=78,y0=35,W=60,H=72):
    i=Image.open(src).convert('RGBA'); b=Image.new('RGBA',i.size,(120,165,190,255)); b.alpha_composite(i); b=b.convert('RGB'); z=10; o=Image.new('RGB',(3*(W*z+10),-(-len(ks)//3)*(H*z+20))); d=ImageDraw.Draw(o)
    for q,k in enumerate(ks):
        x,y,w,h=R[k]; f=b.crop((x,y,x+w,y+h)).crop((x0,y0,x0+W,y0+H)).resize((W*z,H*z),3); X,Y=q%3*(W*z+10),q//3*(H*z+20); o.paste(f,(X,Y+14)); d.text((X,Y),k+f' w{w}',fill=(255,255,0))
        for a in range(0,W,10):
            for c in range(0,H,10): u,v=X+a*z+5,Y+14+c*z+5; d.line([(u-3,v),(u+3,v)],fill=(255,0,255)); d.line([(u,v-3),(u,v+3)],fill=(255,0,255))
            d.text((X+a*z+2,Y+15),str(a+x0),fill=(255,255,0))
        for c in range(0,H,10): d.text((X+2,Y+14+c*z),str(c+y0),fill=(0,255,255))
    o.save(fn)
if __name__=='__main__': grid('hd/meeca-carve.webp',['carve_12','carve_14','carve_15','carve_16','carve_17','carve_21'],'cv.png')
