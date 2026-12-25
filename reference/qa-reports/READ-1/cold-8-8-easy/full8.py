import sys,md
md.PORT={'s':int(sys.argv[1])}
import nt,hand8
from hand8 import *
u=nt.u
name=sys.argv[2];easy=sys.argv[2]=='easy'
# a flier that three bumps in a row did not tip: let it be for 5 s
u.ev("document.querySelector('button').click()");u.w(300)
lab=u.ev("[...document.querySelectorAll('button')].find(b=>/^(Normal|Easy)$/.test(b.innerText)).innerText")
if (lab=='Easy')!=easy: u.ev("[...document.querySelectorAll('button')].find(b=>/^(Normal|Easy)$/.test(b.innerText)).click()")
else: u.ev("[...document.querySelectorAll('button')].find(b=>/whole tree/.test(b.innerText)).click()")
u.w(500);say('start '+name);t0=u.T
for i in range(3):
  a=u.T;play(150);print('TREE',i+1,round(u.T-a,1),flush=True)
  if cur()!=min(i+1,2) and i<2: print('did not get on');break
print('WHOLE',round(u.T-t0,1));report()
