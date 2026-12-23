# World 7 on one phone page. python3 build.py makes index.html. One row a level: number, name, what his thumb does, the old game, what is new.
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'
S='#8f97a3';E='#2b2f38';G='#ffd577'
P=lambda x,y,r=6:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#b3763f" stroke="{E}" stroke-width="1.6"/><circle cx="{x}" cy="{y+.6}" r="{r*.6}" fill="#f3e2bf"/><circle cx="{x-1.4}" cy="{y}" r="1" fill="{E}"/><circle cx="{x+1.8}" cy="{y}" r="1" fill="{E}"/>'
R=lambda x,y,w,h,r=3,f=S:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{E}" stroke-width="1.6"/>'
eyes=lambda x,y,s=4,shut=0:(f'<path d="M{x-s-2} {y}q2 2 4 0M{x+s-2} {y}q2 2 4 0" fill="none" stroke="{E}" stroke-width="1.6" stroke-linecap="round"/>' if shut else f'<circle cx="{x-s}" cy="{y}" r="1.7" fill="{E}"/><circle cx="{x+s}" cy="{y}" r="1.7" fill="{E}"/>')
A=lambda p:f'<path d="{p}" fill="none" stroke="#c23b1e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'
L=[
('7-1','The Open Door','#f2b38a','#33150a','Tread on a face, then run. The gate opens one breath later.','Prince of Persia','the gate has to think first, so you ask before you need it.',
 R(2,46,18,8)+eyes(11,50)+R(42,14,14,40)+R(45,30,8,24,1,G)+P(11,37)+A('M22 36h13m-5-5l5 5l-5 5')),
('7-2','Brown Vines','#e6c46a','#2b1f02','Hop and knock on the ceiling. It swings open, and up you go.','Ice Climber','a cross old beetle plugs your holes. Stand on his plugs.',
 R(2,10,17,10)+R(20,10,18,10)+eyes(29,15)+R(39,10,17,10)+P(29,46)+A('M29 36v-10m-5 5l5-5l5 5')),
('7-3','Ten Chairs','#cfd8a8','#1d2408','Seen from above: run between the giants’ feet and seat five animals.','Frogger','the order they sit in is the stair you climb outside.',
 R(4,44,14,10)+R(18,34,14,10)+R(32,24,14,10)+R(46,14,10,10)+P(11,36)+A('M20 24q4-12 14-13m-6-3l6 3l-3 6')),
('7-4','The Way Up','#4a2f1c','#ffeed6','Carry each stone animal to the door that wants it.',"Montezuma’s Revenge",'with both hands full you can’t climb a rope.',
 R(38,16,18,38)+f'<circle cx="47" cy="30" r="5" fill="{E}"/>'+'<path d="M12 26l8 12l8-12" fill="none" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>'+P(20,38,8)+R(5,14,12,12,3)+R(23,14,12,12,3)+eyes(11,20,3)+eyes(29,20,3)+R(2,48,36,7)),
('7-5','Stone Sentries','#7fa3a6','#0c1f22','Knock on the floor, wait for them, run over their hats.','Lode Runner','you are the bait, and the floor opens late.',
 R(2,46,18,8)+R(38,46,18,8)+R(24,34,10,18)+R(21,30,16,4,1,'#5b6272')+R(24,20,10,10,2,'#5b6272')+P(48,37)+A('M44 24q-8-14-26-6m7-4l-7 4l5 6')),
('7-6','Falling Floors','#c9bfae','#251d10','Dig under a heavy stone, hold it up, and let go.','Dig Dug','what you dig in the picture falls in the real hall.',
 f'<rect x="2" y="8" width="54" height="46" rx="4" fill="#8a6a48" stroke="{E}" stroke-width="1.6"/><path d="M22 54V24h16v30" fill="#3c2c1e"/>'+R(20,12,20,13,5)+eyes(30,18,4,1)+P(30,46)+A('M30 28v7m-4-4l4 4l4-4')),
('7-7','Heavy Sleeper','#d98f4e','#2a1102','Shove a sleeping stone, run ahead, and be there to catch it.','Sokoban','the stone rolls off by itself, and only you can stop it.',
 R(0,48,58,7)+f'<circle cx="13" cy="37" r="10" fill="{S}" stroke="{E}" stroke-width="1.6"/>'+eyes(13,37,4,1)+P(48,40)+A('M14 20q14-12 28 2m0-7v7h-7')),
('7-8','The Upper Temple','#a8475a','#fff1ee','Keep walking, and the tower turns under you.','Tower Toppler','let go, and it stops, gaps and all.',
 R(12,6,34,12)+R(6,22,46,14)+R(12,40,34,13)+R(25,42,8,11,1,G)+P(29,22)+A('M4 29q-4 14 6 17m-6 1l6-1l-2-6')),
('7-9','The Golem’s Hall','#1f2f57','#e8f0ff','Get all four of you onto one piece of him, and it moves.','BurgerTime','the pieces hold hands, and some of them stand up.',
 R(4,32,50,12,6)+''.join(R(x,17,8,15,2)+R(x+1,11,6,6,1,'#5b6272') for x in(9,19,29))+P(46,25)+A('M29 47v8m-4-4l4 4l4-4')),
('7-10','The Golem','#141b33','#e8f0ff','Knock and be gone. His hand does what you did, one breath later.','Zelda II, the last fight','nobody hits him. At the end you let him finish.',
 R(12,2,36,24,8)+eyes(30,13,8)+R(4,34,16,14,6)+R(6,26,4,12,2)+R(12,25,4,12,2)+P(46,44)+A('M36 44h-11m4-4l-4 4l4 4'))]
rows=''.join(f'<li style="--b:{b};--i:{i}"><svg viewBox="-2 0 62 58" aria-hidden="true">{s}</svg><div><h2><b>{n}</b> {t}</h2><p class="do">{do}</p><p class="old"><b>{g}.</b> New: {new}</p></div></li>' for n,t,b,i,do,g,new,s in L)
open(d+'index.html','w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>World 7 on one page</title>
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#f7d3b0;color:#33150a;font:16px/1.35 "Atkinson Hyperlegible",system-ui,sans-serif;overflow-x:clip}}
header{{padding:16px max(14px,3vw) 12px;max-width:1100px;margin:0 auto}}
h1{{margin:0;font-size:28px;line-height:1.1}}header p{{margin:6px 0 0;max-width:60ch}}
ol{{list-style:none;margin:0;padding:0}}
li{{display:grid;grid-template-columns:54px minmax(0,1fr);gap:12px;align-items:center;padding:9px max(12px,3vw);background:var(--b);color:var(--i)}}
svg{{width:54px;display:block;background:#fffaf0;border-radius:10px;padding:2px}}
h2{{margin:0;font-size:15px;font-weight:400;line-height:1.25}}
.do{{margin:1px 0 0;font-size:17px;font-weight:700;line-height:1.22;text-wrap:pretty}}.old{{margin:3px 0 0;font-size:14.5px;line-height:1.3}}
footer{{background:#141b33;color:#e8f0ff;padding:18px max(14px,3vw) 30px}}footer p{{margin:0 0 8px;max-width:62ch}}
@media(min-width:720px){{ol{{display:grid;grid-template-rows:repeat(5,auto);grid-auto-flow:column;grid-template-columns:1fr 1fr}}}}
</style></head><body>
<header><h1>World 7 in one day</h1><p>The Ancient Ruins, from dawn to dark. A stone with a face hears you. It just answers one breath late.</p></header>
<main><ol>{rows}</ol></main>
<footer><p>This is a plan. Nothing of it is in the game until you pick.</p><p>7-4 waits for you: your slide stays whole unless you say otherwise.</p></footer>
</body></html>''')
