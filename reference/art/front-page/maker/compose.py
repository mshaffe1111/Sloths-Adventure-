"""compose.py (ART-W6): the group photograph put together again from its cut layers (group/), on any screen, by FRONT's own numbers (layout.ts): the test of the pieces. python3 compose.py"""
import sys; sys.argv=['x','.']
import numpy as np, json
from PIL import Image
S='/tmp/claude-0/s/955264230877/scratchpad/fp/'; J=json.load(open(S+'group/group.json')); Q=3
UP=['golem','drake','hill-up','general','eagle','chick','monarch','pell','queen','grandpa','queen-arm','otter','cat','log','pair','dot','bloom','bud','sentry','snake','croc']
SIDE={'golem':(232,306,.72),'drake':(32,318,.885),'eagle':(254,88,.81),'chick':(192,98,.765),'monarch':(352,92,.82),'pell':(24,300,.826),'otter':(66,346,.859),'cat':(428,347,.925),'bloom':(358,320,1.),'bud':(358,320,1.),'sentry':(120,314,.868),'snake':(428,384,.846)}
ANCH={'golem':(188,506),'drake':(-30,508),'eagle':(228,219),'chick':(152,232),'monarch':(58,262),'pell':(24,436),'otter':(62,540),'cat':(414,548),'bloom':(342,519),'bud':(342,519),'sentry':(40,514),'snake':(380,610)}
WHO={'chick':4,'snake':1,'croc':2,'cat':3,'eagle':4,'queen':5,'otter':6,'golem':7,'monarch':8,'drake':9}; GEN={'up':(24,6),'side':(44,10)}; END=('pell','grandpa','queen-arm','bloom'); 
def side(n): # the same picture, its place sideways: x, y, h
    j=J['g-'+(n+'-side' if n in('drake','croc') else n)]; 
    if n=='croc': return j['x'],j['y'],j['h']
    if n in SIDE: (x,y,k),(ax,ay)=SIDE[n],ANCH[n]; return x+(j['x']-ax)*k,y+(j['y']-ay)*k,j['h']*k
    if n in('queen','queen-arm','grandpa'): k=.926; return 382+(j['x']-300)*k,268+(j['y']-432)*k,j['h']*k
    if n=='log': k=330/372; return 238+(j['x']-204)*k,294+(j['y']-483)*k,j['h']*k
    if n=='pair': k=.84; return 259+(j['x']-230.5)*k,313.2+(j['y']-506.5)*k,j['h']*k
    if n=='dot': k=.84; return 322+(j['x']-336)*k,118+(j['y']-226)*k,j['h']*k
    if n=='general': k=.95; return 20+(j['x']-24)*k,171+(j['y']-400)*k,j['h']*k
    return j['x'],j['y'],j['h']
def go(W,H,s,cx,foot,way,met=None,extra=''):
    F={'up':(560,1040,640,514,206,606),'side':(1120,560,330,313,245,390)}[way]; fw,fh,fl,feet,mid,gf=F; ft=foot-(gf-feet)*s; gs=max(2*max(cx,W-cx)/fw,ft/fl,(H-ft)/(fh-fl),s)*1.004
    o=Image.new('RGB',(W*Q,H*Q)); g=Image.open(S+f'group/g-{way}.webp').convert('RGB').resize((round(fw*gs*Q),round(fh*gs*Q)),1); o.paste(g,(round((cx-fw/2*gs)*Q),round((ft-fl*gs)*Q)))
    for n in UP:
        m=n
        if n=='hill-up': m='hill-'+way
        if n in('drake','croc') and way=='side': m=n+'-side'
        if met is not None:
            if n in END or(n in WHO and WHO[n]>met and n not in('golem','drake')) or(n=='sentry' and met<7): continue
            if n in('golem','drake') and WHO[n]>met: m=m+'-far'
        elif n in('bud','general'): continue
        j=J['g-'+m]; x,y,h=side(n) if way=='side' and n!='hill-up' else (j['x'],j['y'],j['h']); x,y=(x+GEN[way][0],y+GEN[way][1]) if n=='general' else (x,y); i=Image.open(S+f'group/g-{m}.webp').convert('RGBA'); 
        # a hill belongs to the ground: it goes with the ground's own size
        if n in('hill-up','general'): X,Y,k=cx+(x-mid)*gs,ft+(y-feet)*gs,gs
        else: X,Y,k=cx+(x-mid)*s,foot+(y-gf)*s,s
        h2=max(1,round(h*k*Q)); w2=round(h2*i.width/i.height); i=i.resize((w2,h2),1); o.paste(i,(round(X*Q-w2/2),round(Y*Q-h2)),i)
    o.save(S+f'two/c-{W}x{H}{extra}.png'); return o
if __name__=='__main__':
    L=[go(412,785,.8795,206,578,'up'),go(360,640,.7263,180,456,'up'),go(412,785,.8795,206,578,'up',5,'-5'),go(844,390,.9877,242,390,'side'),go(844,390,.9877,242,390,'side',5,'-5'),go(667,375,.7746,189.8,375,'side')]
    o=Image.new('RGB',(1900,1280)); x=0
    for i in L[:3]: t=i.resize((i.width*440//(412*3),i.height*440//(412*3)),1); o.paste(t,(x,0)); x+=t.width+4
    y=0
    for i in L[3:]: t=i.resize((640,640*i.height//i.width),1); o.paste(t,(1255,y)); y+=t.height+4
    o.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
