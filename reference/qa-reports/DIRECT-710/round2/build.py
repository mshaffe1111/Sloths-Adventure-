"""index.html from page.html, rule.cjs, draw.js and SCOUT-W7's films.js, brow.js (t-w7-scout 4a1b4cea5) and hand.js (39e5568af)"""
r=open('rule.cjs').read();i=r.index("if (typeof module");m=r[i:];r='const R=(()=>{'+r[:i]+'return '+m[m.index('{'):m.index('}')+1]+'})();\n'
open('index.html','w').write(open('page.html').read().replace('@game',r+''.join(open(f).read()+'\n' for f in('films.js','brow.js','hand.js','draw.js'))))
