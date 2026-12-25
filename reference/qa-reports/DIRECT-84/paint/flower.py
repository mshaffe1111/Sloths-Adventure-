# 8-4's still: the flower's states cut and tinted from art we own (w5moon/moonflower.webp; w8/lantern.webp jar). Nothing drawn new, nothing bought.
import numpy as np, json
from PIL import Image, ImageDraw, ImageFilter
m=Image.open('src/assets/w5moon/moonflower.webp').convert('RGBA')
def poly(im,pts):
    k=4; q=Image.new('L',(im.width,im.height),0); d=ImageDraw.Draw(q); d.polygon(pts,fill=255); q=q.filter(ImageFilter.GaussianBlur(0.8))
    a=np.asarray(im).copy(); a[...,3]=(a[...,3].astype(float)*np.asarray(q)/255).astype('uint8'); return Image.fromarray(a)
head=poly(m,[(0,0),(884,0),(884,690),(640,690),(640,641),(520,629),(489,622),(452,674),(396,614),(368,631),(240,641),(240,690),(0,690)]).crop((0,0,884,690))
front=poly(m,[(120,470),(186,432),(270,398),(372,432),(441,470),(510,432),(610,398),(716,432),(760,500),(770,690),(640,690),(640,641),(520,629),(489,622),(452,674),(396,614),(368,631),(240,641),(240,690),(120,690)]).crop((0,0,884,690))
bud=m.crop((890,0,1200,665))
leaf=m.crop((466,712,712,838)); leaf=poly(leaf,[(4,0),(246,0),(246,126),(4,126)])
def lum(a): return (a[...,:3]*[.3,.59,.11]).sum(-1,keepdims=True)
def tint(im,mul,sat=1.0,glow=None):
    a=np.asarray(im).astype(float).copy(); g=lum(a); a[...,:3]=(g+(a[...,:3]-g)*sat)*np.array(mul)
    if glow:
        (cx,cy,r,c,k)=glow; y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]; u=np.clip(1-np.hypot(x-cx,y-cy)/r,0,1)[...,None]; w=u*u*(3-2*u)*k
        ink=np.clip((lum(np.asarray(im).astype(float))-90)/60,0,1)  # the ink lines stay ink
        a[...,:3]=a[...,:3]*(1-w*ink)+np.array(c)*w*ink
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
W=(1.0,.90,.60); G=(441,430,430,(255,226,120),.95)
out={'open':tint(head,W,.6,G),'front':tint(front,W,.6,G),'double':tint(head,(1.0,.70,.38),.6,(441,430,300,(255,200,90),.8)),
 'shut':tint(bud,(.42,.44,.58),.35).rotate(180),'cold':tint(bud,(.70,.82,1.12),.6,(155,300,260,(190,215,255),.75)).rotate(180),'leaf':tint(leaf,(.8,.92,.85),.8)}
S={'open':.32,'front':.32,'double':.32,'shut':.32,'cold':.32,'leaf':.32}
x=0; fr={}; sheet=Image.new('RGBA',(1500,240),(0,0,0,0))
for k,v in out.items():
    q=v.resize((round(v.width*S[k]),round(v.height*S[k])),Image.LANCZOS); sheet.paste(q,(x,0)); fr[k]=[x,0,q.width,q.height]; x+=q.width+4
sheet=sheet.crop((0,0,x,240)); sheet.save('src/assets/w8/home-still.webp',quality=92,method=6); print(json.dumps(fr),sheet.size)
b=Image.new('RGB',sheet.size,(16,20,44)); b.paste(sheet,(0,0),sheet); b.save('/tmp/claude-0/s/557829914932/scratchpad/pt/heads.png')
