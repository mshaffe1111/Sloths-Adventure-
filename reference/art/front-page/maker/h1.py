import sys; sys.argv=['x','.']
import page2 as P
from PIL import Image
a=P.up(); a.save(P.T+'p2-up.png'); b=P.side(); b.save(P.T+'p2-side.png'); s=P.small()
D='/home/user/Sloths-Adventure-/reference/art/front-page/'; a.save(D+'24-the-painted-two.jpg',quality=92); b.save(D+'25-the-painted-two-sideways.jpg',quality=92); s.save(D+'26-the-painted-two-small-phone.jpg',quality=91)
o=Image.new('RGB',(1500,1000)); C=[(a,(560,1050,810,1300)),(a,(700,120,950,370)),(a,(1000,1560,1236,1796)),(b,(1180,760,1400,980)),(b,(1660,0,1880,220)),(b,(1280,930,1520,1170))]
for k,(i,c) in enumerate(C): o.paste(i.crop(c).resize((496,496),1),(k%3*500,k//3*500))
o.save(D+'34-hands-and-feet-enlarged.jpg',quality=92); o.save(P.S+'l.png')
