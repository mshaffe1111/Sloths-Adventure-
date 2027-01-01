from PIL import Image
T='/tmp/claude-0/s/955264230877/scratchpad/fp/two/'; D='/home/user/Sloths-Adventure-/reference/art/front-page/'
a=Image.open(T+'group.png').convert('RGB'); b=Image.open(T+'group-side.png').convert('RGB'); a.save(D+'27-the-group-painted.jpg',quality=92); b.save(D+'28-the-group-sideways.jpg',quality=92); Image.open(T+'group-5-side.png').convert('RGB').save(D+'31-the-group-sideways-after-world-5.jpg',quality=90)
C=[(a,(580,1380,820,1620)),(a,(300,1400,1060,1740)),(a,(980,1220,1236,1476)),(a,(850,800,1210,1160)),(a,(740,800,1040,1260)),(a,(380,510,900,720)),(b,(700,830,1180,1120)),(b,(1060,620,1330,980)),(b,(60,930,420,1170))]
o=Image.new('RGB',(1500,1500),(20,24,20))
for k,(i,c) in enumerate(C): t=i.crop(c); f=min(496/t.width,496/t.height); t=t.resize((round(t.width*f),round(t.height*f)),1); o.paste(t,(k%3*500,k//3*500))
o.save(D+'35-the-group-enlarged.jpg',quality=92); o.thumbnail((1180,1180)); v=Image.new('RGB',(1900,1180)); v.paste(o,(0,0)); v.paste(Image.open(T+'p2-side.png').convert('RGB').resize((715,330),1),(1185,0)); u=Image.open(T+'p2-up.png').convert('RGB').crop((500,1050,1236,2355)); v.paste(u.resize((475,842),1),(1185,335)); v.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
