from PIL import Image
T='/tmp/claude-0/s/955264230877/scratchpad/fp/two/'; D='/home/user/Sloths-Adventure-/reference/art/front-page/'
a=Image.open(T+'group.png').convert('RGB'); b=Image.open(T+'group-side.png').convert('RGB'); a.save(D+'27-the-group-painted.jpg',quality=92); b.save(D+'28-the-group-sideways.jpg',quality=92); Image.open(T+'group-5-side.png').convert('RGB').save(D+'31-the-group-sideways-after-world-5.jpg',quality=90)
C=[(a,(560,1380,800,1620)),(b,(660,830,860,1030)),(a,(300,1420,1060,1760)),(a,(900,860,1160,1120)),(b,(1060,370,1300,610)),(a,(390,530,900,740)),(a,(0,1540,520,1840)),(b,(0,930,440,1170)),(a,(980,1200,1236,1560))]
o=Image.new('RGB',(1500,1500),(20,24,20))
for k,(i,c) in enumerate(C): t=i.crop(c); f=min(496/t.width,496/t.height); t=t.resize((round(t.width*f),round(t.height*f)),1); o.paste(t,(k%3*500,k//3*500))
o.save(D+'35-the-group-enlarged.jpg',quality=92); o.thumbnail((1180,1180)); v=Image.new('RGB',(1900,1180)); v.paste(o,(0,0)); v.paste(Image.open(T+'p2-side.png').convert('RGB').resize((715,330),1),(1185,0)); u=Image.open(T+'p2-up.png').convert('RGB').crop((500,1050,1236,2355)); v.paste(u.resize((475,842),1),(1185,335)); v.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
