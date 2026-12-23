# World 10 on one phone page. python3 build.py makes index.html; the shape is in ../world_page.py
import os,sys
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+"/..");sys.dont_write_bytecode=True
from world_page import *
bolt=lambda x,y:f'<path d="M{x} {y}l-6 10h5l-3 9l9-12h-5l4-7z" fill="{Y}" stroke="{E}" stroke-width="1.3" stroke-linejoin="round"/>'
hand=lambda x,y,f='#8a5a34':R(x-5,y-4,10,9,4,f)
L=[
('10-1','The Door Made for Him','#7f86a0','#0c0f1a','Just walk. The castle gets bigger with every screen.','Smurf','every step and every gap is exactly his size.',
 R(34,12,20,40)+R(31,8,6,8,1)+R(41,8,6,8,1)+R(51,8,6,8,1)+R(40,36,9,16,4,G)+R(0,50,58,6,1)+P(12,43)+A('M20 43h9m-4-4l4 4l-4 4')),
('10-2','The Thousand Steps','#5f6883','#f3f5ff','Hop the soup pots that come bouncing down the steps.','Donkey Kong, the first screen','before each one, from far above: “I am so sorry!”',
 R(0,48,58,8,1)+R(20,38,38,11,1)+R(38,28,20,11,1)+P(9,41)+f'<path d="M34 12h14l-2 12h-10z" fill="#4a4f5a" stroke="{E}" stroke-width="1.6"/>'+A('M32 18q-10 2-12 14m-4-5l4 5l5-3')),
('10-3','Thunder','#434d6b','#eff3ff','You are a spoon on his map. Eat the crumbs, run from the forks.','Pac-Man','find the soup and they run from you.',
 R(3,4,52,50,3,'#ecdcb8')+line('M14 12v32M44 12v18','#a08a5c',5)+f'<ellipse cx="29" cy="18" rx="5" ry="7" fill="#c9ced6" stroke="{E}" stroke-width="1.6"/>'+line('M29 25v14',E,3)+fork(47,42)+''.join(ball(x,y,1.6,'#8a5a34') for x,y in((22,46),(29,46),(36,46)))),
('10-4','Holding On','#2b3350','#eef2ff','Your thumbs are his hands. Lift one and it reaches, put it down and it grips.','Crazy Climber','when it thunders, hold on with both.',
 R(2,2,54,54,4,'#6a7183')+line('M18 18q2 10 11 14q9-2 11-14','#8a5a34',5)+P(29,34,9)+hand(17,16)+hand(41,16)+bolt(50,30)),
('10-5','Halfway Up','#1c2947','#eaf1ff','Be Dot. Get under everyone who falls out of the nests.','Kaboom','it is the night she was late. Yours to decide.',
 ''.join(f'<path d="M{x} 9h14q-2 8-7 8q-5 0-7-8z" fill="{B}" stroke="{E}" stroke-width="1.6"/>' for x in(4,22,40))+P(29,27,4.5)+f'<path d="M16 42q13 9 26 0q-13 2-26 0z" fill="#6fa14a" stroke="{E}" stroke-width="1.6"/>'+dotty(28,50,5)+A('M42 26v9m-4-4l4 4l4-4')),
('10-6','The Iron Netting','#3b4d58','#ecf6fa','Hold on tight, and the whole net swings you across.','Donkey Kong, the last screen','Dot pulls the pin. Where you hold on is where you land.',
 f'<g transform="rotate(24 46 8)">'+line('M22 8h24v24h-24zM30 8v24M38 8v24M22 16h24M22 24h24','#4b5260',2)+P(25,30)+'</g>'+ball(46,8,3.4,Y)+dotty(11,10,5)+A('M16 46q12 10 28 2m-7-2l7 2l-3 6')),
('10-7','The Walls','#8f5a2c','#fff4e4','Ride the lifts from door to door while somebody walks the corridor.','Elevator Action','behind each door a guard helps, and won’t say so.',
 R(3,28,16,26,2,'#b03a2e')+R(39,28,16,26,2,'#b03a2e')+line('M29 2v14')+R(22,16,14,20,2,'#d8c9a8')+P(29,28,5)+A('M29 40v12m-4-4l4 4l4-4')),
('10-8','The Last Steps','#12141f','#edf0ff','Reach out, pull back, and his fork is your next hold.','Space Invaders','all he throws to stop you becomes your ladder.',
 R(2,2,28,54,3,'#6a7183')+fork(17,14)+fork(17,36)+P(38,44,7)+line('M33 40q-6-4-12-14','#8a5a34',4)+A('M54 12h-17m5-4l-5 4l5 4')),
('10-9','The Fortress Gate','#46526f','#eff4ff','Stand still beside each guardian. For one breath he helps you across.','No old game','it’s everybody you have helped, the snake, the Prowler and all.',
 line('M8 50q-4-12 8-14q14-2 10-14q-2-10 8-12','#5f9a4a',7)+ball(37,11,6,'#5f9a4a')+eyes(38,10,2.4)+P(44,45)+R(33,52,24,5,1)+A('M36 36l-8-9m0 6v-6h6')),
('10-10','The General','#f1cd98','#2d1804','Stand still. He strikes where you’re going to be.','Karateka, the ending','you never hit him. At the end you hold on with both thumbs, and lift one.',
 R(0,50,58,6,1)+P(14,43)+ball(44,30,11,'#9a9080')+eyes(43,29,4)+R(34,13,20,8,2,'#5b3a3a')+line('M36 38l-10 10',B,5)+line('M22 38v10','#c23b1e',2)+line('M17 24q3-4 6 0','#c23b1e',0))]
page(d,'World 10 on one page','World 10 in one last night','The Stormy Highlands, from dusk to first light. The storm is loud, but holding on is always safe.','#a9b0c6','#0c0f1a','#f1cd98','#2d1804',L,
 ['10-5 is Dot’s own story, so it is yours to say yes or no to.','The ending of 10-10 is in the game already, every word. The rest is a plan until you pick.'])
