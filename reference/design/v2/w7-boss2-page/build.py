import os
d=os.path.dirname(os.path.abspath(__file__))+'/'; r=lambda p:open(d+p).read()
s='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>7-10, round 2: the hand and the hole</title>
<style>html,body{margin:0;height:100%;background:#0f1218}canvas{display:block;width:100vw;height:100vh}</style></head><body><canvas id="c" role="img" aria-label="Where Pokey hops the great hand hops a breath later, and falls through the floor up to its elbow"></canvas>
<script>{'''+r('../films.js')+'\n'+r('../w7-brow-page/brow.js')+'\n'+r('hand.js')+'\n'+r('film.js')+'''
const c=document.getElementById('c');window.paint=t=>{const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d}x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);T0=t;drawBoss(t,w,h)};
if(!location.hash)requestAnimationFrame(function f(m){paint((m/1000)%T);requestAnimationFrame(f)})}</script></body></html>'''
open(d+'index.html','w').write(s);print(len(s),'bytes')
