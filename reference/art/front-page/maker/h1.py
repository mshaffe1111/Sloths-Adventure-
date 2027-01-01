import sys; sys.argv=['x','.']
import page2 as P
from PIL import Image
P.SIDEWAYS=(((524,142),.162,44,.138,33),((604,35),.17,28),((474,424),.155,-22)); b=P.side(); b.save(P.T+'p2-side-44.png')
P.SIDEWAYS=(((526,142),.150,33,.129,37),((588,35),.165,20),((480,425),.155,-22)); c=P.side(); c.save(P.T+'p2-side-34.png')
o=Image.new('RGB',(1900,1180)); o.paste(b.resize((1270,587),1),(0,0)); o.paste(c.resize((1270,587),1),(0,592)); o.paste(b.crop((1050,500,1650,1060)).resize((626,584),1),(1274,0)); o.paste(c.crop((1050,500,1650,1060)).resize((626,584),1),(1274,592)); o.save(P.S+'l.png')
