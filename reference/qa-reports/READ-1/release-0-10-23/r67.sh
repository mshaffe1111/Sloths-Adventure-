. ./thf.sh; C=$1; case $C in 5431|5433) R="D1,90,640 M1,150,640,120"; L="D1,150,640 M1,90,640,120"; J="D2,300,690 M2,300,610,60 U2";; *) R="D1,150,280 M1,215,280,120"; L="D1,215,280 M1,140,280,120"; J="D2,792,347 W200 U2";; esac
sp='(()=>{const e=window.__engine(),q=e.player;q.x=5435;q.y=1228;q.vx=0;q.vy=0;q.hp=q.maxHp;return [e.lives,q.hp]})()'
l(){ sed 's/  /\n   /g' | tail -$1; }
e "(window.__play('6-7'),1)" >/dev/null; t "W5200" >/dev/null; echo "=== $C $(e "localStorage.getItem('sloth_difficulty')")"
e "window.__engine().platforms.filter(p=>p.x+p.width>5380&&p.x<5640&&p.y>1000&&p.y<1600).map(p=>[p.x,p.y,p.width,p.height].map(Math.round).join('/')).join(' ')"
e "$sp">/dev/null; echo "walks off right:"; t "W300 $R W600 U1 W500" | l 1
echo "then walks LEFT, no jump:"; t "$L W900 U1 W700" | l 2
echo "if down there: 6 tries out, double jumps both ways:"; for i in 1 2 3; do t "$R W150 $J W280 $J W900 U1 W100" | l 1; t "$L W150 $J W280 $J W900 U1 W100" | l 1; done
e "$sp">/dev/null; echo "the normal running jump off the board:"; t "W300 $R W60 $J W1000 U1 W400" | l 2
e "$sp">/dev/null; echo "standing jump at the very edge, right:"; t "W200 $R W130 U1 W200 $J W30 $R W900 U1 W300" | l 2
