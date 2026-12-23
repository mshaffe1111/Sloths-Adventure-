# four looks at hand3.js, to be seen: look3.html
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'; r=lambda p:open(d+p).read()
js='\n'.join([r('../films.js'),r('../w7-brow-page/brow.js'),r('../w7-boss2-page/hand.js'),r('hand3.js')])
open(d+'look3.html','w').write('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#fff}canvas{display:block}</style><canvas id="c" width="1960" height="1040"></canvas><script>{'+js+'''
const c=document.getElementById('c');x=c.getContext('2d');T0=1.2;FLIP=-1;const S=ROOM3.spots.map(q=>[q[0],-q[1]]);
const sc=(i,f)=>{x.save();x.beginPath();x.rect(i*490,0,484,1040);x.clip();x.translate(i*490+22,640);x.translate(440,0);x.scale(-1,1);x.fillStyle='#0f1218';x.fillRect(-30,-700,560,1200);f();x.restore()};
sc(0,()=>{drawBack({up:ROOM3.up,rings:1,smile:.6,wide:.3});drawEar(1);drawRoom3();for(const s of S)drawSpot(...s,'lit');pokey({x:220,y:-26,f:1})});
sc(1,()=>{drawBack({up:ROOM3.up,rings:1,smile:.6});drawEar(.5);drawRoom3();drawSpot(...S[0],'laid',1);drawSpot(...S[1],'laid',2);drawSpot(...S[2],'dark');drawRoad([[34,0],[60,0],[78,-86],[116,-172],[150,-258],[220,-258],[300,-258],[325,-172]],{});pokey({x:325,y:-172,f:1})});
sc(2,()=>{drawBack({up:ROOM3.up,rings:1,smile:.9,wide:.2});drawRoom3();drawSpot(...S[0],'done');drawSpot(...S[1],'laid',2);drawSpot(...S[2],'laid',3);const P=[[34,0],[60,0],[78,-86],[116,-172],[150,-258],[220,-258],[316,-258],[372,-86],[404,0]];drawRoad(P,{run:.52});drawHand({x:224,y:-258,act:'stand',walk:3});pokey({x:220,y:-26,f:1})});
sc(3,()=>{drawBack({up:ROOM3.up,rings:1,smile:1,lids:1});drawScratch(1.35);drawRoom3();for(const s of S)drawSpot(...s,'dark');pokeyScratch({x:220,y:-26,f:-1},.1)});
}</script>''')
