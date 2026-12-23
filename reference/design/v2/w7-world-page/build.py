# World 7 on one phone page. python3 build.py makes index.html; the shape is in ../world_page.py
import os,sys
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/..');sys.dont_write_bytecode=True
from world_page import *
L=[
('7-1','The Open Door','#f2b38a','#33150a','Tread on a face, then run. The gate opens one breath later.','Prince of Persia','the gate has to think first, so you ask before you need it.',
 R(2,46,18,8)+eyes(11,50)+R(42,14,14,40)+R(45,30,8,24,1,G)+P(11,37)+A('M22 36h13m-5-5l5 5l-5 5')),
('7-2','Brown Vines','#e6c46a','#2b1f02','Climb fast, by small ledges beside the green water in the wall.','Contra, the waterfall','a ledge goes one breath after you land. Left is long, right is late.',
 f'<rect x="42" y="0" width="12" height="58" fill="#4fae8c" stroke="{E}" stroke-width="1.6"/>'+R(3,46,18,6)+R(21,31,18,6)+eyes(30,33,4)+R(3,16,18,6)+P(12,38)+A('M18 32q3-8 10-8m-5-3l5 3l-4 4')),
('7-3','Ten Chairs','#cfd8a8','#1d2408','Seen from above: run between the giants’ feet and seat five animals.','Frogger','the order they sit in is the stair you climb outside.',
 R(4,44,14,10)+R(18,34,14,10)+R(32,24,14,10)+R(46,14,10,10)+P(11,36)+A('M20 24q4-12 14-13m-6-3l6 3l-3 6')),
('7-4','The Way Up','#4a2f1c','#ffeed6','Ride a great stone head down through the temple.','Super Mario Land','lean, and that’s its way on the next floor. Your slide comes first, whole.',
 R(0,50,58,7,1)+f'<circle cx="26" cy="36" r="14" fill="{S}" stroke="{E}" stroke-width="1.6"/>'+eyes(26,33,5)+R(20,41,12,3,1,E)+P(26,15)+A('M42 26h12m-5-5l5 5l-5 5')),
('7-5','Stone Sentries','#7fa3a6','#0c1f22','Knock on a sleeping sentry, wait a breath, and find out.','Zelda II','a present, or a friend. No dust on his feet means he walks at night.',
 R(0,51,58,6,1)+R(32,24,14,26)+R(34,12,10,12,2,'#a6aebb')+R(30,8,18,4,1,'#5b6272')+R(34,1,10,7,1,'#5b6272')+'<path d="M36 18h2M40 18h2" stroke="#2b2f38" stroke-width="1.6" stroke-linecap="round"/>'+P(13,43)+A('M20 36h8m-4-4l4 4l-4 4')),
('7-6','Falling Floors','#c9bfae','#251d10','Dig under a heavy stone, hold it up, and let go.','Dig Dug','what you dig in the picture falls in the real hall.',
 f'<rect x="2" y="8" width="54" height="46" rx="4" fill="#8a6a48" stroke="{E}" stroke-width="1.6"/><path d="M22 54V24h16v30" fill="#3c2c1e"/>'+R(20,12,20,13,5)+eyes(30,18,4,1)+P(30,46)+A('M30 28v7m-4-4l4 4l4-4')),
('7-7','Heavy Sleeper','#d98f4e','#2a1102','Push him home. You can’t pull him back.','Sokoban','he is asleep, so he takes a breath before he rolls.',
 R(0,48,58,7)+f'<circle cx="36" cy="37" r="10" fill="{S}" stroke="{E}" stroke-width="1.6"/>'+eyes(36,37,4,1)+P(18,40)+A('M32 20h16m-5-5l5 5l-5 5')),
('7-8','The Upper Temple','#a8475a','#fff1ee','Take the wind outside, or the dark inside.','Castlevania III','the two ways cross twice, and the sentry you thanked comes along.',
 R(27,2,5,54,1)+f'<rect x="32" y="2" width="24" height="54" fill="#1d212a" stroke="{E}" stroke-width="1.6"/>'+R(8,40,19,5,1)+R(32,40,24,5,1)+R(8,20,19,5,1)+P(17,33)+eyes(45,30,4).replace(E,G)+'<path d="M2 10h12M5 15h14" stroke="#5d6b8a" stroke-width="2" stroke-linecap="round"/>'),
('7-9','The Golem’s Hall','#1f2f57','#e8f0ff','Get all four of you onto one piece of him, and it moves.','BurgerTime','the pieces hold hands, and some of them stand up.',
 R(4,32,50,12,6)+''.join(R(x,17,8,15,2)+R(x+1,11,6,6,1,'#5b6272') for x in(9,19,29))+P(46,25)+A('M29 47v8m-4-4l4 4l4-4')),
('7-10','The Golem','#141b33','#e8f0ff','Knock and be gone. His hand does what you did, one breath later.','Mega Man, the robot that copies you','nobody hits him. At the end you let him finish.',
 R(12,2,36,24,8)+eyes(30,13,8)+R(4,34,16,14,6)+R(6,26,4,12,2)+R(12,25,4,12,2)+P(46,44)+A('M36 44h-11m4-4l-4 4l4 4'))]
page(d,'World 7 on one page','World 7 in one day','The Ancient Ruins, from dawn to dark. A stone with a face hears you. It just answers one breath late.','#f7d3b0','#33150a','#141b33','#e8f0ff',L,
 ['7-1 to 7-9 are your picks. The main ideas for 7-2, 7-4, 7-5 and 7-8 are yours to choose next.','This is a plan. Nothing of it is in the game yet.'])
