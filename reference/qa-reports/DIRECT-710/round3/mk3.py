"""part3.js: rule.cjs and draw3.js in the shape of a part for SCOUT-W7's shell (w7-10-page)"""
r=open('rule.cjs').read();r=r[:r.index("if (typeof module")]
open('part3.js','w').write("// 7-10, round 3 for the shell: made by mk3.py from rule.cjs and draw3.js (DIRECT-54). Don't edit here\nconst PART3=(()=>{"+r+open('draw3.js').read()+"""
return{name:'Round 3',make:e=>{fresh();return round3(e)},step:(s,dt,I)=>{const g=s.again;step(s,dt,I.dir,I.hop,I.punch);if(s.again!==g)fresh();tick(s,dt)},draw,won:s=>s.won>ENDS,hearts:s=>s.won?null:s.hearts,line:()=>''}})();
""")
