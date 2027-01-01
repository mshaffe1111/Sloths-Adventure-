import sys; sys.argv=['x','.']
import group as G
from PIL import Image
a=G.whole('group',None); b=G.whole('group-side',None,True)
o=Image.new('RGB',(1900,1180)); o.paste(a.resize((618,1178),1),(0,0)); o.paste(b.resize((880,407),1),(624,0)); o.paste(a.crop((840,740,1236,1100)).resize((440,400),1),(624,412)); o.paste(a.crop((400,530,960,760)).resize((440,181),1),(1068,412)); o.paste(a.crop((520,1400,840,1620)).resize((440,303),1),(1068,598)); o.paste(a.crop((0,1500,620,1900)).resize((440,284),1),(624,816)); o.paste(b.crop((0,150,1500,700)).resize((780,286),1),(1068,904)); o.save(G.S+'l.png')
