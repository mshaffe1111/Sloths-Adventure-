# the four moments of the arms, to scale (px of the world, 1:1), from README.md's numbers. python3 draw.py
from PIL import Image, ImageDraw, ImageFont
import os
D=os.path.dirname(os.path.abspath(__file__)); K=2; W,Hh=480,430; F=370; H=250   # H: the hollow's middle
f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s*K)
def pan(cap,pokey,stone,close=0,red=0,eyes=False,word=False):
    im=Image.new('RGB',(W*K,(Hh+60)*K),'#f6ead6'); d=ImageDraw.Draw(im); R=lambda *a,**k:d.rounded_rectangle([v*K for v in a[:4]],a[4]*K,**k); E=lambda *a,**k:d.ellipse([v*K for v in a],**k)
    d.rectangle([0,0,W*K,Hh*K],fill=['#f0c07a','#e59a62','#d97f55'][red])
    st,ed='#a19c8c','#6d685b'
    # the body, behind him: head bowed, no face to be seen
    R(H-60,F-300,H+210,F,60,fill=st,outline=ed,width=3*K); R(H-50,F-372,H+90,F-262,46,fill=st,outline=ed,width=3*K); d.rectangle([(H-46)*K,(F-318)*K,(H+60)*K,(F-272)*K],fill='#7d7869')
    d.line([(H+150)*K,(F-230)*K,(H+110)*K,(F-60)*K,(H+44)*K,(F-24)*K],fill=ed,width=46*K,joint='curve'); d.line([(H+150)*K,(F-230)*K,(H+110)*K,(F-60)*K,(H+44)*K,(F-24)*K],fill=st,width=40*K,joint='curve')
    d.rectangle([0,F*K,W*K,Hh*K],fill='#8b8374'); d.rectangle([0,F*K,W*K,(F+5)*K],fill='#d3cbb8')
    d.pieslice([(H-34)*K,(F-10)*K,(H+34)*K,(F+14)*K],0,180,fill='#f3ead2')
    if stone:
        x,y=stone; E(x-26,y-52,x+26,y,fill='#e8954a',outline='#33251c',width=3*K)
        for s in(-9,9): d.arc([(x+s-6)*K,(y-34)*K,(x+s+6)*K,(y-24)*K],0,180,fill='#33251c',width=2*K)
    # right hand: where his feet would have been
    R(H+27,F-70,H+63,F,12,fill=st,outline=ed,width=3*K)
    for q in(-52,-36,-20): d.line([(H+27)*K,(F+q)*K,(H+40)*K,(F+q)*K],fill=ed,width=2*K)
    # left hand: flat, then over it
    if close: R(H-60,F-58,H-24,F,14,fill=st,outline=ed,width=3*K); R(H-50,F-66,H+16,F-42,11,fill=st,outline=ed,width=3*K)
    else: R(H-140,F-14,H-26,F,6,fill=st,outline=ed,width=3*K)
    if pokey:
        x,y=pokey; E(x-16,y-52,x+16,y-2,fill='#b3763f',outline='#33251c',width=2*K); E(x-19,y-86,x+19,y-46,fill='#f3e2bf',outline='#33251c',width=2*K)
        for s in(-6,6): E(x+s-3,y-70,x+s+3,y-63,fill='#33251c')
    if word: d.text(((H+110)*K,(F-352)*K),'NOT',font=f(30),fill='#fff1b8')
    d.text((12*K,(Hh+12)*K),cap,font=f(13),fill='#33251c'); return im
P=[pan('0 s. It rolls by itself. He runs ahead,\nas he just has on the slope.',(150,F),(40,F-6),0,0),
   pan('7 s. The place where his feet belong\nis taken. A hand lies there.',(H+92,F),(H-100,F-14),0,1),
   pan('It bumps against the hand, as it did against\nhim. 2.0 s of nothing at all.',(H+92,F),(H,F+4),0,2),
   pan('The other hand comes up over it. No sound.\nThen the voice, very low.',(H+92,F),(H,F+4),1,2,word=True)]
o=Image.new('RGB',(P[0].width*2+20,P[0].height*2+20),'#fff')
for i,p in enumerate(P): o.paste(p,((i%2)*(p.width+20),(i//2)*(p.height+20)))
o.resize((o.width//2*1,o.height//2*1),Image.LANCZOS).save(D+'/arms.png')
