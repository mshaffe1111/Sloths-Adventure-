import sys
from hg import cel,f
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/tmp/claude-0/s/955264230877/scratchpad/fp/row.ttf',16)
def run(L,fn,nc,w,h):
    o=Image.new('RGB',(nc*(2*w+16),-(-len(L)//nc)*(h+28)),(20,24,22)); d=ImageDraw.Draw(o)
    for q,n in enumerate(L):
        s,k=n.split('.'); X,Y=q%nc*(2*w+16),q//nc*(h+28); d.text((X+3,Y+3),n,font=F,fill=(235,230,210))
        for j in(0,1): i=cel(s,k,bool(j)); i.thumbnail((w,h),1); o.paste(i,(X+j*(w+3),Y+25))
    o.save(fn,quality=91); print(fn,o.size)
if __name__=='__main__': run(['pokey.face_shout','pokey.face_sleep','pokey.face_stars','pokey.slump','pokey.think','meeca.hurt_a','meeca.sad','meeca.scared','meeca.shiver','meeca.dwalk_a','meeca.dwalk_b','meeca.look_l','meeca.jump_up','meeca.leap','meeca.knock_b','meeca.lie','meeca.prone_a'],'/home/user/Sloths-Adventure-/reference/art/story-paws/12-round4-before-after.jpg',4,236,300)
