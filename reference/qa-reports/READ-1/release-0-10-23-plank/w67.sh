. ./thf.sh; C=$1; case $C in 5431|5433) R="D1,90,640 M1,150,640,120"; L="D1,150,640 M1,90,640,120"; J="D2,300,690 M2,300,610,60 U2";; *) R="D1,150,280 M1,215,280,120"; L="D1,215,280 M1,140,280,120"; J="D2,792,347 W200 U2";; esac
b(){ e "(()=>{const e=window.__engine(),q=e.player;q.x=$1;q.y=$2;q.vx=0;q.vy=0;q.hp=q.maxHp;e.lives=9;return 1})()">/dev/null; t "W300">/dev/null; }
z(){ t "$1" | sed 's/.*  //'; }
e "(window.__play('6-7'),1)" >/dev/null; t "W5200" >/dev/null; echo "=== $C $(e "localStorage.getItem('sloth_difficulty')")"
e "window.__engine().platforms.filter(p=>p.x+p.width>5380&&p.x<5640&&p.y>1200&&p.y<1510).map(p=>[p.x,p.y,p.width,p.height].map(Math.round).join('/')).join(' ')"
b 5435 1228; echo "board, walk right:      $(z "$R W600 U1 W500")"
echo "plank, walk left:       $(z "$L W900 U1 W600")"
echo "plank, walk right:      $(z "$R W900 U1 W600")"
echo "plank, walk left again: $(z "$L W900 U1 W600")"
echo "from left end, 1 hop up:$(z "$J W900")  (under the board)"
echo "then right and hop on:  $(z "$R W500 $J W900 U1 W400")"
b 5435 1228; t "$R W600 U1 W400">/dev/null; echo "plank, hop back left:   $(z "$L W30 $J W900 U1 W500")"
b 5435 1228; echo "board, walk left off:   $(z "$L W900 U1 W700")"
b 5435 1228; t "$R W600 U1 W300 $L W700 U1 W300">/dev/null; echo "left end, jump+left x2: $(z "$L W60 $J W700 $J W900 U1 W400")"
b 5435 1228; echo "running jump on:        $(z "$R W60 $J W1000 U1 W400")"
