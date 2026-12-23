# One world on one phone page: the shape shared by w7- to w10-world-page. A level: number, name, color, ink, what his thumb does, the old game, what is new, a tiny drawing.
S='#8f97a3';E='#2b2f38';G='#ffd577'
P=lambda x,y,r=6:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#b3763f" stroke="{E}" stroke-width="1.6"/><circle cx="{x}" cy="{y+.6}" r="{r*.6}" fill="#f3e2bf"/><circle cx="{x-1.4}" cy="{y}" r="1" fill="{E}"/><circle cx="{x+1.8}" cy="{y}" r="1" fill="{E}"/>'
R=lambda x,y,w,h,r=3,f=S:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{E}" stroke-width="1.6"/>'
eyes=lambda x,y,s=4,shut=0:(f'<path d="M{x-s-2} {y}q2 2 4 0M{x+s-2} {y}q2 2 4 0" fill="none" stroke="{E}" stroke-width="1.6" stroke-linecap="round"/>' if shut else f'<circle cx="{x-s}" cy="{y}" r="1.7" fill="{E}"/><circle cx="{x+s}" cy="{y}" r="1.7" fill="{E}"/>')
A=lambda p:f'<path d="{p}" fill="none" stroke="#c23b1e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'
B='#7a5230';Y='#ffd34d'
bough=lambda x,y,w:R(x,y,w,6,3,B)
def Z(x,y,r=6):return P(x,y,r).replace(f'<circle cx="{x-1.4}" cy="{y}" r="1" fill="{E}"/><circle cx="{x+1.8}" cy="{y}" r="1" fill="{E}"/>',f'<path d="M{x-3} {y}h2M{x+1} {y}h2" stroke="{E}" stroke-width="1.3" stroke-linecap="round"/>')
dot=lambda x,y,r=3:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{Y}" stroke="{E}" stroke-width="1.2"/>'
line=lambda p,c=E,w=2:f'<path d="{p}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
bed=lambda x,y,r=8:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3c2c1e" stroke="{E}" stroke-width="1.6"/>'
moth=lambda x,y:f'<path d="M{x} {y}l-15-7l2 13zM{x} {y}l15-7l-2 13z" fill="#b9a7d8" stroke="{E}" stroke-width="1.6" stroke-linejoin="round"/>'+f'<ellipse cx="{x}" cy="{y+1}" rx="4" ry="7" fill="#8d78b5" stroke="{E}" stroke-width="1.6"/>'
DOT='#4fb06a'
dotty=lambda x,y,r=7:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{DOT}" stroke="{E}" stroke-width="1.6"/><path d="M{x+r} {y}l5 2l-5 2z" fill="{Y}" stroke="{E}" stroke-width="1"/><circle cx="{x+2}" cy="{y-1}" r="1.2" fill="{E}"/>'
fork=lambda x,y,c='#c9ced6':line(f'M{x} {y}v14M{x-4} {y-7}v5q0 3 4 3q4 0 4-3v-5M{x} {y-7}v8',E,2.4)
ring=lambda x,y,r,c,w=4:f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c}" stroke-width="{w}"/>'
ball=lambda x,y,r,f:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{E}" stroke-width="1.6"/>'
def page(d,title,h1,intro,sky,ink,end,endink,L,foot):
    rows=''.join(f'<li style="--b:{b};--i:{i}"><svg viewBox="-2 0 62 58" aria-hidden="true">{s}</svg><div><h2><b>{n}</b> {t}</h2><p class="do">{do}</p><p class="old"><b>{g}.</b> {'' if new.startswith('Built') else 'New: '}{new}</p></div></li>' for n,t,b,i,do,g,new,s in L)
    open(d+'/index.html','w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:{sky};color:{ink};font:16px/1.35 "Atkinson Hyperlegible",system-ui,sans-serif;overflow-x:clip}}
header{{padding:16px max(14px,3vw) 12px;max-width:1100px;margin:0 auto}}
h1{{margin:0;font-size:28px;line-height:1.1}}header p{{margin:6px 0 0;max-width:60ch}}
ol{{list-style:none;margin:0;padding:0}}
li{{display:grid;grid-template-columns:54px minmax(0,1fr);gap:12px;align-items:center;padding:9px max(12px,3vw);background:var(--b);color:var(--i)}}
svg{{width:54px;display:block;background:#fffaf0;border-radius:10px;padding:2px}}
h2{{margin:0;font-size:15px;font-weight:400;line-height:1.25}}
.do{{margin:1px 0 0;font-size:17px;font-weight:700;line-height:1.22;text-wrap:pretty}}.old{{margin:3px 0 0;font-size:14.5px;line-height:1.3}}
footer{{background:{end};color:{endink};padding:18px max(14px,3vw) 30px}}footer p{{margin:0 0 8px;max-width:62ch}}
@media(min-width:720px){{ol{{display:grid;grid-template-rows:repeat(5,auto);grid-auto-flow:column;grid-template-columns:1fr 1fr}}}}
</style></head><body>
<header><h1>{h1}</h1><p>{intro}</p></header>
<main><ol>{rows}</ol></main>
<footer>{''.join(f'<p>{f}</p>' for f in foot)}</footer>
</body></html>''')
