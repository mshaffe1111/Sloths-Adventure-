# World 8 on one phone page. python3 build.py makes index.html; the shape is in ../world_page.py
import os,sys
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/..');sys.dont_write_bytecode=True
from world_page import *
B='#7a5230';Y='#ffd34d'
bough=lambda x,y,w:R(x,y,w,6,3,B)
def Z(x,y,r=6):return P(x,y,r).replace(f'<circle cx="{x-1.4}" cy="{y}" r="1" fill="{E}"/><circle cx="{x+1.8}" cy="{y}" r="1" fill="{E}"/>',f'<path d="M{x-3} {y}h2M{x+1} {y}h2" stroke="{E}" stroke-width="1.3" stroke-linecap="round"/>')
dot=lambda x,y,r=3:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{Y}" stroke="{E}" stroke-width="1.2"/>'
line=lambda p,c=E,w=2:f'<path d="{p}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
bed=lambda x,y,r=8:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3c2c1e" stroke="{E}" stroke-width="1.6"/>'
moth=lambda x,y:f'<path d="M{x} {y}l-15-7l2 13zM{x} {y}l15-7l-2 13z" fill="#b9a7d8" stroke="{E}" stroke-width="1.6" stroke-linejoin="round"/>'+f'<ellipse cx="{x}" cy="{y+1}" rx="4" ry="7" fill="#8d78b5" stroke="{E}" stroke-width="1.6"/>'
L=[
('8-1','As the Light Goes','#d98a66','#2b1006','Take both thumbs off. He sleepwalks, and you only hop him.','Moon Patrol','he sets off when you let go, and he won’t stop.',
 bough(0,44,24)+bough(36,44,22)+Z(12,37)+A('M20 30q10-14 20 2m0-7v7h-7')),
('8-2','Night Blooms','#6d5590','#fff4ff','In his dream, gather fireflies. Don’t bump your own tail.','Snake','when he wakes up, the tail is the bridge he stands on.',
 line('M8 46h16v-16h18v-14','#c9a227',1.5)+''.join(dot(x,y) for x,y in((8,46),(16,46),(24,46),(24,38),(24,30),(33,30),(42,30)))+Z(42,18)+dot(52,12)),
('8-3','Long Swings','#3a3a78','#eef0ff','Let go of one vine just as the next one comes.','Jungle Hunt','Dot and Flicker both count for you, and only one is right.',
 line('M14 2q-2 18 8 34','#4d7a3a',3)+line('M46 2q2 18-8 30','#4d7a3a',3)+P(23,40)+A('M29 34q3-4 6-3m-4-2l4 2l-2 4')),
('8-4','Lantern Run','#1f2d63','#e8efff','Run from flower to flower before the light in the jar runs down.','Adventure Island','a bloom to sleep by, and the jar fills while he does.',
 R(20,14,18,26,5,'#fff3bd')+R(23,9,12,6,2,'#8a6a48')+dot(26,32)+dot(32,28)+dot(30,35)+A('M46 16v18m-4-4l4 4l4-4')+line('M4 48h50','#4d7a3a',3)+f'<circle cx="8" cy="42" r="5" fill="#ff9ec4" stroke="{E}" stroke-width="1.4"/>'),
('8-5','Next Branch','#34578f','#f0f6ff','Get above a giant moth, and sit down on it.','Joust','it folds up, very offended, and is your next branch.',
 moth(29,40)+P(29,12)+A('M29 20v9m-4-4l4 4l4-4')),
('8-6','Glide by Moonlight','#9db5d6','#0d1d33','Three soft puffs with the leaf, and land without a sound.','Lunar Lander','there are sleepers on the branches. Don’t wake them.',
 bough(2,46,54)+Z(44,39)+f'<path d="M8 14q10-12 22 0q-11-3-22 0z" fill="#6fa14a" stroke="{E}" stroke-width="1.6"/>'+P(19,22)+A('M19 30v9m-4-4l4 4l4-4')),
('8-7','The Tallest Tree','#12172b','#e8efff','In his dream, push mushrooms and steer a caterpillar to bed.','Centipede','every mushroom you move is a step on the real tree.',
 ''.join(dot(x,14,4.5) for x in(8,16,24,32))+f'<path d="M42 22v-6M36 16q6-10 12 0z" fill="#e2785a" stroke="{E}" stroke-width="1.6"/>'+A('M34 24v8h-22m4-4l-4 4l4 4')+f'<path d="M6 50q12-12 26 0q-13 5-26 0z" fill="#6fa14a" stroke="{E}" stroke-width="1.6"/>'),
('8-8','Night Hunters','#2d3557','#eef1ff','Bump the branch from below, then tuck them into bed.','Mario Bros. on the 7800','every hollow you fill is one less way out for them.',
 bough(2,28,54)+f'<path d="M12 27q8-10 18 0z" fill="#8a5a34" stroke="{E}" stroke-width="1.6"/>'+line('M16 18v-6M25 18v-6',E,2)+bed(47,14)+P(20,48)+A('M20 40v-5m-4 4l4-4l4 4')),
('8-9','Monarch’s Wood','#a3a8ae','#16191f','Go gently, all the way. Dot is asleep on his head.','Ghosts ’n Goblins','she is your armor. One bump and she’s awake, two and you go back.',
 bough(2,50,54)+P(26,38,10)+f'<circle cx="26" cy="22" r="7" fill="#4fb06a" stroke="{E}" stroke-width="1.6"/><path d="M33 22l5 2l-5 2z" fill="{Y}" stroke="{E}" stroke-width="1"/>'+line('M23 21h2M27 21h2',E,1.3)+line('M40 14h5l-5 6h5M48 5h4l-4 5h4','#5d6b8a',1.8)),
('8-10','The Monarch','#51476a','#f6f0ff','Shut his eyes to see her. Open them to go to her.','No old game','nobody hits her. You let her come close, then hang up beside her.',
 bough(2,8,54)+line('M18 14v8M40 14v8')+f'<path d="M18 20q-12 6-10 26q5-6 10-3q5-3 10 3q2-20-10-26z" fill="#6b5a94" stroke="{E}" stroke-width="1.6"/>'+line('M14 32h2M20 32h2',Y,2)+Z(40,30,8))]
page(d,'World 8 on one page','World 8 in one night','The Twilight Treetops, from last light to gray. He is so tired. Take both thumbs off, and he falls asleep.','#f0b48c','#2b1006','#51476a','#f6f0ff',L,
 ['8-4 is your own pick, and it is built, all but the sleep. The rest is a plan, and nothing of it is in the game until you pick.'])
