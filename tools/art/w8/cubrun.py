"""the cub's run, filmed at phone size over the gray wood: python3 tools/art/w8/cubrun.py <cubs.py's folder> <empty still-side.png> <out folder>. 215 px a second as in the toy, 30 pictures a second."""
import sys, os
from PIL import Image, ImageDraw
D,BG,O=sys.argv[1:4]; Z=2*.70; bg=Image.open(BG).convert('RGB').crop((560,300,1500,600)); P={k:Image.open(os.path.join(D,f'cub-{n}.png')) for k,n in (('leap','runs-1'),('crouch','runs-2'),('stride','runs-3'))}; H={'leap':55,'crouch':43,'stride':47} # (one head size in all)
def film(steps,name):
    """steps: (pose, how many pictures, turned by, how high at its middle, squashed to)"""
    out=[]; seq=[(p,i,n,t,h,q) for p,n,t,h,q in steps for i in range(n)]
    for f in range(54):
        p,i,n,t,h,q=seq[f%len(seq)]; c=P[p]; k=H[p]*Z/c.height; c=c.resize((round(c.width*k),round(c.height*k*q)),Image.LANCZOS).rotate(t,resample=Image.BICUBIC,expand=True); u=(i+.5)/n; y=h*4*u*(1-u)*Z; x=60+f*215/30*Z; w=bg.copy(); e=Image.new('RGBA',w.size); ImageDraw.Draw(e).ellipse((x-32+y*.3,262,x+32-y*.3,272),fill=(12,14,26,90)); w.paste(e,(0,0),e); w.paste(c,(round(x-c.width/2),round(268-c.height-y)),c); out.append(w)
    out[0].save(os.path.join(O,name+'.webp'),save_all=True,append_images=out[1:],duration=33,loop=0,quality=82); return out
def strip(out,n=12): s=Image.new('RGB',(n//2*250,2*150),(24,26,38)); [s.paste(q.crop((max(0,min(690,round(60+f*215/30*Z)-125)),130,max(0,min(690,round(60+f*215/30*Z)-125))+248,278)),((f%(n//2))*250,(f//(n//2))*150)) for f,q in enumerate(out[8:8+n])]; return s
a=film([('leap',6,0,13,1),('crouch',3,0,0,.94),('stride',4,0,2,1)],'cub-run-asked'); b=film([('stride',2,4,2,1),('leap',5,14,9,1),('leap',4,-6,6,1)],'cub-run-two')
s=Image.new('RGB',(1500,610),(24,26,38)); s.paste(strip(a),(0,0)); s.paste(strip(b),(0,308)); s.save(os.path.join(O,'cub-run-strip.webp'),quality=90)
