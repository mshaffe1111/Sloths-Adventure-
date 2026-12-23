// 7-10, round 2 for the shell: made from rule.cjs and draw.js by mk2.py (DIRECT-54). Don't edit here
const PART2=(()=>{const R=(()=>{// 7-10, round 2: "HE CAN'T GET DOWN HERE. SO I HAVE TO MAKE HIM A HOLE." (idea SCOUT-W7, rule and numbers DIRECT-54, 12-23.) The rule alone, no picture. px, seconds; y up, the upper floor
// is 0, the lower one -274. The room is SCOUT-W7's drawing (w7-boss2-page/hand.js): 440 wide, slab i from 30 + 76 i.
// He does what Pokey did, in the same place, one breath later. Only a hop and a punch land; walking he only follows. He never aims.
//   five slabs are the floor. Where Pokey hops, the hand hops, and that slab goes: it falls straight down and lies there, 28 high to his feet, and Pokey can WALK over it
//   three places to knock on, low on the back wall downstairs, under slabs 0, 2 and 4 (Easy: 0 and 4). Pokey knocks, steps away, and the hand finishes it, if it can get in:
//   THROUGH A HOLE IT REACHES THAT COLUMN AND ONE TO EACH SIDE (where it is light). In the dark it only knocks on the slab from above, politely: tock
//   THE FIRST HOP IS FREE AND CAN'T BE MISSED (the lead): he comes in from the left, and a stump, 40 high and steep, lies in his way on the sill
//   a slab lying on a place covers it: the first knock breaks the slab to pieces, the next one the place
const G = { breath: 2, breathEasy: 2.5, n: 5, x0: 30, w: 76, deep: 274, thick: 34, lo: 26, hi: 414, loUp: 44, start: -38, stump: [-10, 38, 40], run: 285, hop: 640, up: 1900, dn: 2500, places: [0, 2, 4], placesEasy: [0, 4], reach: 34, near: 46, fall: .42, lies: 28, hearts: 5, safe: 1.4, tum: .7 };
const slabAt = (x) => Math.max(0, Math.min(G.n - 1, Math.floor((x - G.x0) / G.w))), mid = (i) => G.x0 + (i + .5) * G.w;
function round2(easy = false) { return { easy, t: 0, x: G.start, in: false, y: 0, vy: 0, air: false, hopped: false, f: 1, go: 0, punch: 0, tum: 0, kick: 0, safe: 0, hearts: G.hearts, lost: 0, again: 0, rolls: 0, whole: Array(G.n).fill(true), lying: Array(G.n).fill(false), fall: [], todo: [], log: [{ t: 0, x: G.start, y: 0 }], broken: Array(G.n).fill(false), won: 0, tocks: 0, hole: false, ev: [] }; }
const breathOf = (s) => (s.easy ? G.breathEasy : G.breath), placesOf = (s) => (s.easy ? G.placesEasy : G.places), down = (s) => s.y < -60;
/** the hand gets in to this column: through its own hole or the one beside it */
const light = (s, i) => [i, i - 1, i + 1].find((k) => k >= 0 && k < G.n && !s.whole[k]) ?? -1;
const placeAt = (s, x) => { const i = placesOf(s).find((k) => Math.abs(x - mid(k)) < G.reach); return i === undefined || s.broken[i] ? -1 : i; };
/** the lower floor, with what lies on it: up one side and down the other on foot */
const lower = (s, x) => { const i = slabAt(x); return -G.deep + (s.lying[i] ? Math.max(0, Math.min(G.lies, (x - G.x0 - i * G.w) * 1.4, (G.x0 + (i + 1) * G.w - x) * 1.4)) : 0); };
function hurt(s, from, free) { if (s.safe > 0 || s.won) return; s.tum = G.tum; s.safe = G.safe; s.kick = s.x < from ? -1 : 1; if (s.x < 100) s.kick = 1; if (s.x > 340) s.kick = -1; s.ev.push('ow'); if (free) { s.rolls++; return; } s.hearts--; s.lost++; }
function remember(s, k, x) { if (k === 'punch' && s.todo.some((d) => d.k === 'punch' && d.x === x)) return; s.todo.push({ k, x, f: s.f, down: down(s), t: s.t + breathOf(s) }); s.ev.push(k); }
function lands(s, d) { const i = slabAt(d.x), here = (r) => Math.abs(s.x - d.x) < r, first = !s.hole;
  if (d.k === 'hop') { if (s.whole[i]) { if (!down(s) && here(G.near)) hurt(s, d.x, first); s.whole[i] = false; s.hole = true; s.fall.push({ i, t: G.fall, free: first }); s.ev.push('slab'); return; }
    if (down(s) && here(G.near)) hurt(s, d.x); s.ev.push('hand'); return; }
  if (!d.down) { if (!down(s) && here(G.near)) hurt(s, d.x, first); s.ev.push('hand'); return; }
  if (light(s, i) < 0) { s.tocks++; s.ev.push('tock'); return; }
  if (down(s) && here(G.near)) { hurt(s, d.x); return; } // something soft in the way: he stops short, and it doesn't count
  s.ev.push('hand'); const p = placeAt(s, d.x); if (s.lying[i]) { s.lying[i] = false; s.ev.push('bits'); return; } if (p >= 0) { s.broken[p] = true; s.ev.push('ring'); if (placesOf(s).every((k) => s.broken[k])) s.won = .01; } }
function step(s, dt, dir, hop, punch) { s.t += dt; s.ev.length = 0; if (s.won) { s.won += dt; return s; }
  if (s.hearts <= 0) { const n = { ...round2(s.easy), t: s.t, lost: s.lost, rolls: s.rolls, again: s.again + 1, tocks: s.tocks }; n.log[0].t = s.t; n.log[0].x = n.x = 190; n.in = true; /* the start of the round, already over the stump */ Object.assign(s, n); s.ev.push('again'); return s; }
  s.safe = Math.max(0, s.safe - dt); s.tum = Math.max(0, s.tum - dt); s.punch = Math.max(0, s.punch - dt); const go = s.tum > 0 ? 0 : dir; if (go) s.f = go; s.go = go;
  const lo = s.in ? (down(s) ? G.lo : G.loUp) : G.start - 6, [a, b, high] = G.stump; let x = Math.max(lo, Math.min(G.hi, s.x + (go * G.run + (s.tum > 0 ? s.kick * 170 : 0)) * dt));
  if (!s.in) { if (s.x <= a && x > a && s.y < high) x = a; if (x > a && x < b && s.y <= high && s.vy <= 0) { x = Math.min(b + 1, s.x + 220 * dt); s.y = high; s.vy = 0; } } s.x = x; // over it, or on it and down the far side
  const holds = s.y > -G.thick && (s.x < G.x0 || s.x > G.x0 + G.n * G.w || [0, -8, 8].some((o) => s.whole[slabAt(s.x + o)])), g = holds ? 0 : lower(s, s.x);
  if (hop && !s.air && s.tum <= 0) { s.vy = G.hop; s.air = s.hopped = true; }
  if (!s.air && s.y > g + 12) s.air = true; const on = !s.in && s.x > a && s.x < b && s.y === high;
  if (on) ; else if (s.air) { const was = s.y, lid = -G.thick - 84; s.vy = Math.max(-900, s.vy - (s.vy > 0 ? G.up : G.dn) * dt); s.y += s.vy * dt; if (s.vy > 0 && was <= lid && s.y > lid && s.whole[slabAt(s.x)]) { s.y = lid; s.vy = 0; } if (s.vy <= 0 && s.y <= g) { s.y = g; s.vy = 0; s.air = false; if (s.hopped) { s.hopped = false; if (s.x > b) s.in = true; if (s.in) remember(s, 'hop', s.x); } } } else s.y = g;
  if (punch && s.tum <= 0 && s.punch <= 0) { s.punch = .28; const p = down(s) ? placeAt(s, s.x) : -1; remember(s, 'punch', p >= 0 ? mid(p) : s.x); }
  s.log.push({ t: s.t, x: s.x, y: s.y }); while (s.log.length > 1 && s.log[1].t <= s.t - breathOf(s)) s.log.shift();
  while (s.todo.length && s.todo[0].t <= s.t && !s.won) lands(s, s.todo.shift());
  for (const q of s.fall) if ((q.t -= dt) <= 0) { s.lying[q.i] = true; if (down(s) && Math.abs(s.x - mid(q.i)) < G.w / 2 + 4) hurt(s, mid(q.i), q.free); } s.fall = s.fall.filter((q) => q.t > 0);
  return s; }
return { G, slabAt, mid, round2, breathOf, placesOf, down, light, placeAt, lower, step }})();
// lays SCOUT-W7's drawing (films.js, brow.js, hand.js) behind the rule. Decides nothing.
const {G:RG,slabAt,round2,breathOf,placesOf,down,light,lower,step}=R;
let W,H,DPR=1,easy=false,s=round2(false),last=0,cx=null,dust=[],hd,mem=0,wide=0,smile=0,shake=0,I={dir:0,hop:0,punch:0};
const fresh=()=>{hd={x:330,act:'stand',walk:0,el:null,tock:null,reach:null,f:-1};cx=null;dust=[];mem=wide=smile=shake=0};
const puff=(a,b,n=9,w=26)=>{for(let i=0;i<n;i++)dust.push({x:a+(Math.random()-.5)*w*2,y:b,vx:(Math.random()-.5)*170,vy:-60-Math.random()*150,t:.7,r:2.5+Math.random()*4})};
// where the hand gets in for this deed: the hole it goes through, or -1: it stays upstairs
const through=d=>{const i=slabAt(d.x);if(!d.down)return s.whole[i]?-1:i;if(d.k==='hop')return s.whole[i]?-1:i;return light(s,i)};
const rest=a=>{let best=null;for(const q of[14,...[0,1,2,3,4].filter(i=>s.whole[i]).map(mid),426])if(best===null||Math.abs(q-a)<Math.abs(best-a))best=q;return s.whole[slabAt(a)]&&a>RG.x0&&a<410?a:best};
function hand(dt){const n=s.todo[0],left=n?n.t-s.t:9;mem-=dt;wide=Math.max(0,wide-dt*.7);shake=Math.max(0,shake-dt*14);
  for(const e of s.ev){if(e==='hop'||e==='punch'){mem=.6;wide=1}if(e==='ring')smile+=.3,shake=6,puff(hd.to??hd.x,LOW-58,14);if(e==='bits')shake=5,puff(hd.to??hd.x,LOW-20,18);if(e==='slab'){const q=s.fall.at(-1);shake=6;puff(mid(q.i),20);hd.el={i:q.i,t:s.t,pat:0}}if(e==='tock')hd.tock={x:hd.goal,t:s.t}}
  if(hd.tock&&s.t-hd.tock.t>.9)hd.tock=null;if(hd.reach&&s.t-hd.reach.t>.45)hd.reach=null;if(hd.el&&(s.t-hd.el.t>4||left<.6||(s.whole[hd.el.i])))hd.el=null;
  if(n&&left<.45){const h=through(n),k=1-Math.max(0,left)/.45;hd.goal=n.x;hd.el=null;hd.tock=null;if(h>=0){hd.act='reach';hd.hole=h;hd.to=n.x;hd.k=k;hd.reach={t:n.t};return}hd.act=n.k==='hop'?'hop':n.down?'tock0':'hop';hd.x+=(n.x-hd.x)*Math.min(1,k*.5);hd.k=n.k==='hop'?k:0;return}
  if(hd.el){const q=hd.el,p=down(s)&&Math.abs(s.x-mid(q.i))<56&&s.t-q.t>.9;if(p&&!q.pat)q.pat=s.t;hd.x=mid(q.i);hd.act=q.pat&&s.t-q.pat>.8&&s.t-q.pat<2?'pat':'elbow';hd.k=q.pat?(s.t-q.pat<.8?s.t-q.pat:(s.t-q.pat-.8)/1.2):s.t-q.t;hd.found=!!q.pat&&s.t-q.pat<.8;if(q.pat)wide=Math.max(wide,.8);if(q.pat&&s.t-q.pat>=2)hd.el=null;else wide=Math.max(wide,.75);return}
  if(hd.reach){hd.act='reach';hd.k=1-(s.t-hd.reach.t)/.45;return}if(hd.tock){hd.act='tock';hd.x=hd.tock.x;hd.k=(s.t-hd.tock.t)/.9;return}
  hd.act='stand';hd.up=0;let to=s.log[0].x;if(!down(s)&&Math.abs(to-s.x)<74)to=s.x+(hd.x<s.x?-74:74);to=rest(Math.max(14,Math.min(426,to)));const d=to-hd.x,v=Math.max(-430*dt,Math.min(430*dt,d));hd.x+=v;if(Math.abs(d)>2)hd.walk+=dt*11,hd.f=Math.sign(d);else hd.f=Math.sign(s.x-hd.x)||1}
function draw(){T0=s.t;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();const land=W>H,top=-420,z=land?H/(LOW+50+190):Math.min(W/HW,H/(LOW+60-top)),want=s.in?220:Math.min(220,W/z/2-64);cx=cx===null?want:cx+(want-cx)*.06;
  x.translate(W/2-cx*z+(shake?Math.sin(s.t*90)*shake*.5:0),land?190*z:(H-(LOW+60-top)*z)*.4-top*z);x.scale(z,z);for(let i=-9;i<15;i++)rr(i*110-30,-1200,34,1200,4,'#171b24');
  const gone=s.whole.map(q=>!q),lk=hd.act==='stand'||hd.act==='hop'?hd.x:hd.act==='reach'?hd.to:hd.x;drawBack({look:cl((lk-220)/170,-1,1),wide,smile:cl(smile),rings:s.won?1:2,crack:s.broken.filter(Boolean).length});drawHall(gone);if(land){x.fillStyle='#1a1f28';x.fillRect(-900,0,840,900);x.fillRect(500,0,900,900)}
  if(!s.in||cx<215)drawStump(...RG.stump);
  const pend=s.todo.filter(d=>d.k==='punch'&&d.down).map(d=>slabAt(d.x));for(const i of placesOf(s))drawPlace(i,s.broken[i]?'done':light(s,i)<0?'dark':pend.includes(i)&&!s.lying[i]?'cracked':'lit');
  for(let i=0;i<5;i++){if(s.lying[i]){if(placesOf(s).includes(i)&&!s.broken[i])drawCovered(i,pend.includes(i)?1:0);else drawSlab(i,{y:LOW-TH})}
    const f=s.fall.find(q=>q.i===i);if(f)drawSlab(i,{y:(LOW-TH)*Math.pow(1-f.t/RG.fall,2)});if(s.whole[i]){const d=s.todo.find(d=>d.k==='hop'&&slabAt(d.x)===i),q=d?1-(d.t-s.t)/breathOf(s):0;drawSlab(i,{crack:d?.25+.75*q:0,shake:d&&d.t-s.t<.3?2:0})}}
  for(const d of s.todo)drawPrint(d.x,d.down?-lower(s,d.x):0,(d.t-s.t)/breathOf(s));
  const P=()=>{x.save();if(s.tum>0){x.translate(s.x,-s.y-40);x.rotate((RG.tum-s.tum)*9*s.kick);x.translate(-s.x,s.y+40)}if(s.safe>0&&s.tum<=0&&Math.floor(s.t*12)%2)x.globalAlpha=.45;pokey({x:s.x,y:-s.y,f:s.f,go:s.go&&!s.air,air:s.air},{knock:s.punch>0});x.restore()};
  const h=hd,o={x:h.x,act:h.act,k:h.k,f:h.f,finger:mem>0,walk:h.walk};if(h.act==='tock0'){o.act='tock';o.k=0}if(h.act==='reach'){o.x=mid(h.hole);o.to=h.to}if(h.act==='elbow'&&h.found){o.found=1;o.foundY=-s.y-88}if(h.act==='pat'){o.to=cl(s.x,mid(slabAt(h.x))-60,mid(slabAt(h.x))+60);o.toY=-s.y-88}
  if(down(s)){drawHand(o);P()}else if(h.act==='elbow'||h.act==='reach'||h.act==='pat'){drawHand(o);P()}else{drawHand(o);P()}if(['elbow','reach','pat'].includes(h.act))drawLip(slabAt(o.x));
  for(const d of dust)el(d.x,d.y,d.r,d.r,`rgba(180,186,198,${Math.min(1,d.t*1.8)})`);x.restore();
}
function tick(dt){step(s,dt,s.won?0:I.dir,I.hop,I.punch);if(s.ev.includes('again'))fresh();I.hop=I.punch=0;hand(dt);for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=520*dt}dust=dust.filter(d=>d.t>0);}

return{name:'Round 2',make:e=>{easy=e;s=round2(e);fresh();return s},step:(q,dt,J)=>{I={dir:J.dir,hop:J.hop,punch:J.punch};tick(dt)},draw:(q,w,h)=>{W=w;H=h;draw()},won:()=>s.won>1.8,hearts:()=>s.hole?s.hearts:null,line:()=>''}})();
