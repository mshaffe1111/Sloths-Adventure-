import json,sys; import numpy as np; from PIL import Image,ImageDraw
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../'); L=open(R+'reference/art/w2-ferry/from/crocAnimData.ts').read().split('\n'); d=json.JSONDecoder()
get=lambda n:(lambda l:d.raw_decode(l[l.index('= {')+2:])[0])([l for l in L if l.startswith('export const '+n)][0])
CL=get('CROC_CLIPS'); F=get('CROC_ANIM_FRAMES'); A=Image.open(R+'reference/art/w2-ferry/from/croc-anim.webp').convert('RGBA')
def cut(n): f=F[n]; return A.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
if __name__=='__main__':
    N=['idle_005','idle_019','crawl_006','crawl_010','crawl_013','slamUp','pant','stagger','roll','hurt']; N=[n if n in F else CL[n][len(CL[n])//2] for n in N]
    W=Image.new('RGB',(1760,1500),(110,140,150)); D=ImageDraw.Draw(W)
    for i,n in enumerate(N):
        q=cut(n); q=q.resize((q.width*2,q.height*2),1); x,y=(i%2)*880,(i//2)*300; W.paste(q,(x+5,y+14),q); D.text((x+5,y),n,fill='white')
        for g in range(0,440,50): D.line((x+5+g*2,y+14,x+5+g*2,y+22),fill='white'); D.text((x+7+g*2,y+14),str(g),fill='white')
    W.save('/tmp/fr.png')
