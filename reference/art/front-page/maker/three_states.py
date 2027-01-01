import sys; sys.argv=['x','.']
import group as G
from PIL import Image
L=[G.whole('group',None),G.whole('group-side',None,True),G.whole('group-1',1),G.whole('group-5',5),G.whole('group-5-side',5,True)]
o=Image.new('RGB',(1900,1180)); x=0
for i in(0,2,3): o.paste(L[i].resize((412,785),1),(x,0)); x+=416
for k,i in enumerate((1,4)): o.paste(L[i].resize((640,296),1),(1252,k*300))
o.save(G.S+'l.png')
