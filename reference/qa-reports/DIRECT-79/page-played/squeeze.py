import sys;p=sys.argv[1]
s=open(p+'/open.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
# he stands still on a piece: the three shove up, down to 22 px apart, if that gets the last one on
r("let edge=seen;","let edge=seen;const pk=I.dx||R?null:pieceAt(P.x),room=pk?(side<0?P.x-x0(pk.c):x0(pk.c)+PW-P.x)-13:0,gp=pk&&room>=66&&room<96?room/3:GAP;")
r("edge+side*GAP-s.x","edge+side*gp-s.x")
r("Math.abs(m)>4&&","Math.abs(m)>(gp<GAP?1:4)&&")
open(p+'/open2.html','w').write(s)
