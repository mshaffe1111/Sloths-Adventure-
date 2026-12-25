"""m.py: a small hand. hop(dir, run ms before, hold ms) as moves"""
import sys
def hop(d,run,hold,after=400,name='h'):
    return f"down a {.25 if d>0 else .6} .78; move a {45*d} 0 60; wait {run}; down b .75 .78; move b 0 -60 60; wait {hold}; up b; until 900 p.grounded||p.climbing; up a; wait {after}; shot {name}"
def hop2(d,run,first,after=300,name='d',second=200):
    return f"down a {.25 if d>0 else .6} .78; move a {45*d} 0 60; wait {run}; down b .75 .78; move b 0 -60 60; wait {first}; up b; down b .75 .78; move b 0 -60 60; wait {second}; up b; until 900 p.grounded||p.climbing; up a; wait {after}; shot {name}"
def to(x0,x,name='t',after=150):
    d=1 if x>x0 else -1; c=f"(p.x-{x})*{d}>-(Math.abs(p.vx)*0.07)"
    return f"down a {.25 if d>0 else .7} .78; move a {45*d} 0 34; down b .75 .78; move b 0 -60 60; until 700 {c}; up a; until 500 p.vy>=0; up b; until 900 p.grounded; wait {after}; shot {name}; read [p.x,p.y]"
def run(x0,x,name='r'):
    d=1 if x>x0 else -1; return f"down a {.25 if d>0 else .7} .78; move a {45*d} 0 34; until 9000 (p.x-{x})*{d}>-(Math.abs(p.vx)*0.06); up a; wait 250; shot {name}; read [p.x,p.y]"
def dbl(x0,x,name='d',after=150):
    d=1 if x>x0 else -1; c=f"(p.x-{x})*{d}>-(Math.abs(p.vx)*0.07)"
    return f"down b .75 .78; move b 0 -60 60; until 500 p.vy>=-60; up b; down a {.25 if d>0 else .7} .78; move a {45*d} 0 34; down b .75 .78; move b 0 -60 60; until 1100 {c}; up a; until 500 p.vy>=0; up b; until 900 p.grounded; wait {after}; shot {name}; read [p.x,p.y]"
def go(dx,name='g',limit=9000):
    d=1 if dx>0 else -1; return f"read (window.X=Math.round(p.x+({dx})),0); down a {.25 if d>0 else .7} .78; move a {45*d} 0 34; until {limit} (p.x-window.X)*{d}>-(Math.abs(p.vx)*0.06); up a; wait 200; shot {name}; read [p.x,p.y]"
def jump(name='j',hold=0):
    return f"down b .75 .78; move b 0 -60 60; until 500 p.vy>=0; up b; until 900 p.grounded; wait 120; shot {name}"
def leap(dx,name='l',second=300,wait=0):
    d=1 if dx>0 else -1; return f"read (window.X=Math.round(p.x+({dx})),0); down a {.25 if d>0 else .7} .78; move a {45*d} 0 60; wait {wait}; down b .75 .78; move b 0 -60 60; wait 230; up b; down b .75 .78; move b 0 -60 60; until {second} p.grounded; up b; until 1200 p.grounded||(p.x-window.X)*{d}>-(Math.abs(p.vx)*0.07); up a; until 1200 p.grounded; wait 200; shot {name}; read [p.x,p.y]"
def walk(d,ms,name='w'): return f"down a {.25 if d>0 else .6} .78; move a {45*d} 0 60; wait {ms}; up a; wait 200; shot {name}"
print('; '.join(eval(a) if a.startswith(('hop','go(','jump','leap','walk','to','run','dbl')) else a for a in sys.argv[1:]))
