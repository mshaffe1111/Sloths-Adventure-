"""paws.py (ART-W6): every paw of the two in all four pictures, enlarged, to be counted"""
from PIL import Image, ImageDraw
T='/tmp/claude-0/s/955264230877/scratchpad/fp/two/'; D='/home/user/Sloths-Adventure-/reference/art/front-page/'
P={'24':('p2-up.png',[('his loose hand',419,1113,90),('foot',498,1244,75),('held foot',623,1244,75),('on the sign',825,162,75),('her grip',668,1152,85),('her free hand',1126,1611,90)]),
 '25':('p2-side.png',[('his loose hand',1172,608,60),('foot',1160,698,50),('held foot',1231,733,50),('on the sign',1764,88,50),('her grip',1280,720,55),('her free hand',1418,1013,60)]),
 '27':('group.png',[('letter hand',190,1060,85),('lower hand',670,1510,75),('foot',444,1670,75),('foot',570,1660,75),('her hands',800,1470,95)]),
 '28':('group-side.png',[('letter hand',377,584,70),('lower hand',762,935,60),('foot',567,1070,60),('foot',705,1059,60),('her hands',900,926,75)])}
o=Image.new('RGB',(6*300,4*320),(20,24,20)); d=ImageDraw.Draw(o)
for r,(k,(f,L)) in enumerate(P.items()):
    i=Image.open(T+f).convert('RGB')
    for c,(n,x,y,h) in enumerate(L): o.paste(i.crop((x-h,y-h,x+h,y+h)).resize((296,296),1),(c*300,r*320+18)); d.text((c*300+4,r*320+3),f'{k} {n}',fill=(255,255,255))
o.save(D+'36-every-paw.jpg',quality=92)
