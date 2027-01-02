#!/bin/bash
# mockrun.sh <out>: both arrangements, three players, as two sheets
D=/home/user/Sloths-Adventure-/reference/qa-reports/FRONT/tools; O=$1
node $D/shots.mjs $O 412x785 & PORT=8896 node $D/shots.mjs $O 844x390; wait
python3 $D/row.py $O/up.jpg 1100 $O/{new,mid,done}-412x785.png
python3 - $O <<'P'
import sys;from PIL import Image
S=sys.argv[1]+'/';I=[Image.open(S+k+'-844x390.png').convert('RGB').resize((1266,585)) for k in('new','mid','done')];o=Image.new('RGB',(1266,585*3+12))
for i,a in enumerate(I):o.paste(a,(0,i*591))
o.save(S+'side.jpg',quality=84)
P
