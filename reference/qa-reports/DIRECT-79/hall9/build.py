"""index.html from page.html, rule.cjs, draw.js and SCOUT-W7's films.js and brow.js (t-w7-scout c004b6244)"""
r=open('rule.cjs').read();i=r.index("if (typeof module");x=r[i:];r='const R=(()=>{'+r[:i]+'return '+x[x.index('{'):x.index('}')+1]+'})();\n'
open('index.html','w').write(open('page.html').read().replace('@game',r+''.join(open(f).read()+'\n' for f in('films.js','brow.js','draw.js'))))
