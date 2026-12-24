// the shell: one Pokey, one thumb, from the harmless minute to the last ring. PARTS in order; each brings {name, make, step, draw, won, hearts, line}
const $=i=>document.getElementById(i),c=$('c');x=c.getContext('2d');
const PARTS=[PART1,PART2,PART3,PARTEND].filter(Boolean);let W=0,H=0,D=1,easy=false,at=0,st,last=0,veil=0,nextAt=-1,plays={t:0,lost:[]};const I={dir:0,hop:0,punch:0};
const size=()=>{D=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*D;c.height=H*D};new ResizeObserver(size).observe(c);
function start(i){at=i;st=PARTS[i].make(easy);I.hop=I.punch=0;for(const b of document.querySelectorAll('[data-p]'))b.setAttribute('aria-pressed',+b.dataset.p===i)}
function tick(dt){const P=PARTS[at];if(nextAt>=0){veil=Math.min(1,veil+dt*2.6);if(veil>=1){start(nextAt);nextAt=-1;return}P.step(st,dt,{dir:0,hop:0,punch:0});return}veil=Math.max(0,veil-dt*2.2);P.step(st,dt,{dir:I.dir*FLIP,hop:I.hop,punch:I.punch});I.hop=I.punch=0;if(P.won(st)&&at<PARTS.length-1)nextAt=at+1}
function draw(){const P=PARTS[at];x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;x.save();if(FLIP<0){x.translate(W,0);x.scale(-1,1)}P.draw(st,W,H);x.restore();x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;
  const h=P.hearts(st);if(h!==null)for(let i=0;i<5;i++){x.globalAlpha=i<h?1:.25;x.fillStyle='#d9534f';x.beginPath();x.arc(20+i*24,22,8,0,7);x.fill()}x.globalAlpha=1;
  if(veil>0){x.globalAlpha=veil;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.globalAlpha=1}const l=P.line?P.line(st):'';if($('w').textContent!==l)$('w').textContent=l;$('b').textContent=P.end&&P.end(st)?'Again?':'Again'}
// his thumb: drag along to walk, flick up to hop, tap to knock
// TWO THUMBS (DIRECT-54, by touch): every finger has its own entry. The first that drags along is the one that walks; only its own up stops him. Any finger may flick or tap; one that comes while another is down, and flicks, never steers
const F=new Map();let walker=null;const lift=e=>{const q=F.get(e.pointerId);F.delete(e.pointerId);if(walker===e.pointerId){walker=null;I.dir=0}return q};
c.addEventListener('pointerdown',e=>{F.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),m:0,h:0,flew:0,last:0});try{c.setPointerCapture(e.pointerId)}catch{}});
c.addEventListener('pointermove',e=>{const q=F.get(e.pointerId);if(!q)return;const a=e.clientX-q.x,b=e.clientY-q.y,mine=walker===e.pointerId;if(b<-32&&!q.h&&-b>Math.abs(a)*.8){q.h=q.m=q.flew=1;I.hop=1;q.y=e.clientY}else if(b>q.last)q.y=Math.max(q.y,e.clientY);if(b>-8)q.h=0;
  if(Math.abs(a)>14){q.m=1;if(mine||walker===null&&(F.size===1||!q.flew&&Math.abs(a)>Math.abs(b)*1.2)){walker=e.pointerId;I.dir=Math.sign(a);if(Math.abs(a)>46)q.x=e.clientX-46*I.dir}}q.last=b});
c.addEventListener('pointerup',e=>{const q=lift(e);if(q&&!q.m&&performance.now()-q.t<350)I.punch=1});c.addEventListener('pointercancel',lift);c.addEventListener('lostpointercapture',lift);
const K={},go=()=>{I.dir=(K.ArrowRight||0)-(K.ArrowLeft||0)};c.addEventListener('keydown',e=>{const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k))return;e.preventDefault();if(e.repeat)return;K[k]=1;if(k==='ArrowUp')I.hop=1;if(k===' ')I.punch=1;go()});c.addEventListener('keyup',e=>{K[e.key]=0;go()});c.addEventListener('blur',()=>{for(const k in K)K[k]=0;F.clear();walker=null;I.dir=0});
$('b').onclick=()=>{start(0);c.focus({preventScroll:true})};$('e').onclick=()=>{easy=!easy;$('e').textContent=easy?'Easy: on':'Easy: off';start(at);c.focus({preventScroll:true})};for(const b of document.querySelectorAll('[data-p]'))b.onclick=()=>{start(+b.dataset.p);c.focus({preventScroll:true})};
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
FLIP=-1; // one way round for all of 7-10, the engine's (the lead, 6:34 PM): the ring left, the slab right. The parts keep their own numbers, the picture and the thumb are turned
size();start(0);window.__g=()=>({at,st,PARTS});window.__start=start;requestAnimationFrame(loop);
