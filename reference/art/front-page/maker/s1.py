import sys; sys.argv=['x','.']
import group as G
D='/home/user/Sloths-Adventure-/reference/art/front-page/'
for k,m,n in(('group',None,'27-the-group-painted'),('group-1',1,'29-the-group-after-world-1'),('group-5',5,'30-the-group-after-world-5')): G.whole(k,m).convert('RGB').save(D+n+'.jpg',quality=91)
