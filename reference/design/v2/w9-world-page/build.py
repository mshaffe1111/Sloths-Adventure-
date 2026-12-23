# World 9 on one phone page. python3 build.py makes index.html; the shape is in ../world_page.py
import os,sys
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+"/..");sys.dont_write_bytecode=True
from world_page import *
RED='#e2532f';BLK='#3a3d45';lava=lambda y:f'<rect x="0" y="{y}" width="58" height="{58-y}" fill="{RED}"/>'
L=[
('9-1','Pepper Air','#f2aaa0','#35100c','Walk, or he gets too hot. Then sneeze him over the lava.','Excitebike','no gauge. You see it on his face.',
 lava(48)+R(0,40,20,16,2)+R(42,40,16,16,2)+P(12,31)+A('M20 28q12-16 26 2m0-7v7h-7')),
('9-2','Rising Heat','#dccdb8','#2b2014','Stand in a smoke ring, and ride it up.','Bubble Bobble','somebody up there is practicing, and the rings get better.',
 ring(29,36,13,'#9aa0ab',5)+P(29,36)+ring(29,9,6,'#c3c8d0',3)+A('M50 44v-22m-5 5l5-5l5 5')),
('9-3','Ember Canopy','#cba677','#2a1905','Pour water on lava to make a step. He can have five.','Solomon’s Key','pour a sixth, and the first one melts.',
 lava(46)+''.join(R(x,40,11,9,2,BLK) for x in(13,25))+R(1,40,11,9,2,'#a8442c')+P(31,31)+line('M41 28q6 2 6 12','#4a90c8',3.5)),
('9-4','The Drake’s Doorstep','#d98f3f','#2a1402','Hit the coal back over the wall. And don’t win.','Pong','you never see who is playing with you.',
 R(26,20,9,38,2)+P(11,44)+ball(44,16,5,RED)+A('M14 32q8-22 24-20m-6-4l6 4l-5 5')),
('9-5','Lava Steps','#b8452b','#fff3ec','Hop on each hot stone to cool it, but never twice.','Q*bert','the black ones are the way up the real mountain.',
 ''.join(R(5+c*17,5+r*17,14,14,3,BLK if (c,r) in((0,2),(0,1),(1,1)) else RED) for r in range(3) for c in range(3))+P(29,29)),
('9-6','Ash Fields','#8d8078','#130e0a','Slide every hunter a drink before he reaches you.','Tapper','nobody is chased off. Some pass their drink on.',
 ''.join(R(0,y,58,4,1,B) for y in(24,50))+P(8,42)+R(20,41,7,9,2,'#4a90c8')+A('M30 45h9m-4-4l4 4l-4 4')+ball(50,41,7,'#c98a3f')+eyes(50,40,2.6)+ball(46,15,7,'#8a5a34')+eyes(46,14,2.6)),
('9-7','Vent Riding','#6d3a4b','#fff0f2','Out, and the warm air carries you up. In, and you hold on to a rock.','Balloon Fight','it’s the mountain, snoring.',
 f'<path d="M12 18q17-18 34 0q-17-5-34 0z" fill="#6fa14a" stroke="{E}" stroke-width="1.6"/>'+P(29,26)+A('M17 52v-12m-4 4l4-4l4 4')+A('M41 52v-12m-4 4l4-4l4 4')),
('9-8','Pell’s Thread','#4b2740','#fdeef8','Draw a line all the way back, and that bit fills with stitches.','Qix','it turns into a picture of Dot, with her beak on wrong.',
 R(6,6,46,46,3,'#f0e2c8')+f'<path d="M6 6h27v24h-27z" fill="{DOT}" stroke="{E}" stroke-width="1.6"/>'+f'<path d="M33 30v14h-27" fill="none" stroke="#c23b1e" stroke-width="2.6" stroke-dasharray="4 3"/>'+P(33,30,6)),
('9-9','The Drake’s Hoard','#5e2420','#fff0e6','Carry one thing, put it back. Can’t climb with full hands? Drop it down the hole first.','Adventure on the Atari','a bat keeps swapping it, mostly for a sock.',
 f'<path d="M8 38v10q0 5 6 5h8v-6h-6v-9z" fill="#c9553f" stroke="{E}" stroke-width="1.6"/>'+P(40,43)+f'<path d="M29 14l-6-5l-15 4l8 3l2 6l6-3l5 4l5-4l6 3l2-6l8-3l-15-4z" fill="#6b5a94" stroke="{E}" stroke-width="1.6" stroke-linejoin="round"/>'+A('M38 24q-2 6-12 8m3-5l-3 5l5 2')),
('9-10','The Drake','#2b0f18','#ffeee8','Keep his coal going, there and back. Catch the very last one.','Pong again','he isn’t beaten. Somebody came to play.',
 lava(50)+f'<path d="M58 14h-14q-10 2-12 12q8 6 26 6z" fill="#7d8f4e" stroke="{E}" stroke-width="1.6"/>'+ball(46,20,2,E)+ball(24,14,5,'#fff3d0')+R(6,40,14,4,1)+P(13,33)+line('M7 24h12l-2 5h-8z',E,2))]
page(d,'World 9 on one page','World 9 in one hot day','The Volcanic Jungle, from pink dawn to red night. Somebody up there has wanted a visitor for a hundred years, and has no idea how you do it.','#fbd0c4','#35100c','#2b0f18','#ffeee8',L,
 ['This is a plan. Nothing of it is in the game until you pick.'])
