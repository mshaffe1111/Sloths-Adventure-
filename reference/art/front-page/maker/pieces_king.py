"""pieces_king.py (ART-W6): the king for sideways, lower and flatter, with his blink; in the NAME's units"""
import pieces as Q; from pieces import *
Q.J.update(json.load(open(OUT+'pieces.json'))); bx=None
for nm,k in(('',K0),('-blink',kblink())): P2.KING=k; p=shot(lambda c:croc2(c,*P2.SIDEWAYS[2][:2],P2.SIDEWAYS[2][2]),844,470); bx=Q.save('m-king-side'+nm,p,NS,bx,2.2)
json.dump(Q.J,open(OUT+'pieces.json','w'),indent=1)
