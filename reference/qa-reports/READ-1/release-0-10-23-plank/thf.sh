t () 
{ 
    curl -s -m 110 -d "$1" http://127.0.0.1:$C
}
e () 
{ 
    curl -s -m 60 -d "$1" http://127.0.0.1:$C/ev;
    echo
}
reset='(()=>{const e=window.__engine(),q=e.player;q.x=330;q.y=1310;q.vx=0;q.vy=0;q.hp=q.maxHp;return 1})()'
r(){ e "$reset" >/dev/null; echo "## $1"; t "W150 $2" | sed 's/  /\n   /g'; t "U1 U2 W1200" >/dev/null; }
btn(){ e "(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).find(b=>new RegExp('$1','i').test((b.ariaLabel||'')+' '+b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()"; }
xy(){ btn "$1" | tr -d '[]"' ; }
txt(){ e "document.body.innerText.replace(/\s+/g,' ').slice(0,${1:-160})"; }
