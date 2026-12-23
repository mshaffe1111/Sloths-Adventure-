"""index.html: the whole of 7-10 on one page. part2.js and part3.js are DIRECT-54's; until they are here, a stand-in says so."""
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'; r=lambda p:open(d+p).read() if os.path.exists(d+p) else ''
p2=r('part2.js') or 'const PART2=null;'; p3=r('part3.js') or 'const PART3=null;'
js='\n'.join([r('../films.js'),r('../w7-brow-page/brow.js'),r('../w7-boss2-page/hand.js'),r('hand3.js'),r('rule01.cjs').split("if(typeof module")[0],r('draw01.js'),p2,p3,r('end.js'),r('shell.js')])
open(d+'index.html','w').write(r('page.html').replace('@game',js));print(os.path.getsize(d+'index.html'),'bytes; round 2',bool(r('part2.js')),'round 3',bool(r('part3.js')))
