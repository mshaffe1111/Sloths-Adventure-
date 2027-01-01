import sys; sys.argv=['x','.']
import group as G
from PIL import Image
a=G.whole('group',None); b=G.whole('group-side',None,True); d=G.whole('group-5-side',5,True)
o=Image.new('RGB',(1900,1570)); o.paste(a.resize((824,1570),1),(0,0)); o.paste(a.crop((700,700,1236,1100)).resize((536,400)),(830,0)); o.paste(a.crop((0,1600,1236,2100)).resize((530,214),1),(1368,0)); o.paste(b.resize((1066,493),1),(830,410)); o.paste(d.resize((1066,493),1),(830,910)); o.save(G.S+'l.png')
