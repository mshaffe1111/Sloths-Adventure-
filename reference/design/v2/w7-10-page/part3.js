// 7-10, round 3 for the shell: made by mk3.py from rule.cjs and draw3.js (DIRECT-54). Don't edit here
const PART3=(()=>{// 7-10, round 3, LET HIM FINISH (SCOUT-W7's w7-boss3-page; lit one, two, three: DIRECT-65; the scratch: the lead; rule and numbers DIRECT-54, 12-23). The rule alone, no picture.
// px, seconds; 440 wide, y UP, the floor 0. Three places on ring three: 0 low left, 1 high in the middle, 2 low right.
//   Pokey knocks on the places that are lit, and nothing happens. He takes the thumb off: after one breath the giant does it ALL, in order, by the road Pokey took, in 1.9 s.
//   FIRST sentence: only 0 is lit. SECOND: 2 and 1. THIRD: all three. What is said stays said
//   So: not on the road, and don't move while he speaks. Moving: he loses his place, nothing that was laid is lost. In the way of his walk: the sentence is lost. Where a knock lands: a heart (Easy: none)
//   THE STAIRS rise toward the middle. (They rose toward the walls: then every way down ended on the plain stone, thumb down, and his own road ran over the one safe place.) Off the ledge
//   with the thumb down he lands at the low place itself
//   THE SCRATCH: thumb off for a second, and Pokey scratches his belly. That was the last thing he did, so it is the last word of the sentence: the giant scratches his. By then he may move again.
//   With nothing laid, the giant scratches a breath after Pokey, just so. Never a place where nothing comes
const Q = { breath: 2, say: 1.9, knock: .28, scratchAfter: 1, scratch: 1.6, run: 285, hop: 640, up: 1900, dn: 2500, lo: 20, hi: 420, hearts: 5, safe: 1.4, tum: .7, hit: [60, 70], walk: [46, 70],
  step: [[50, 130, 86], [70, 164, 172], [132, 308, 258], [310, 390, 86], [276, 370, 172]], place: [[24, 62], [220, 326], [416, 62]], sets: [[0], [1, 2], [0, 1, 2]], ear: [352, 392] };
// (the plain stone in the middle: low, no face, he can walk up on it)
const stone = (a) => Math.max(0, Math.min(26, (a - 168) * 1.2, (272 - a) * 1.2));
function round3(easy = false) { return { easy, t: 0, x: 220, y: 26, vy: 0, air: false, f: 1, go: 0, punch: 0, tum: 0, kick: 0, safe: 0, hearts: Q.hearts, lost: 0, again: 0, set: 0, knocks: [], path: [], still: 0, mode: 'ear', say: null, lit: [false, false, false], hand: { x: Q.ear[0], y: Q.ear[1], f: -1, act: '', k: 0 }, bad: null, scratchT: -9, his: -9, hisAt: 0, won: 0, tries: [0, 0, 0], stat: { hit: 0, walked: 0, moved: 0, said: 0 }, ev: [] }; }
const breath3 = () => Q.breath; // 2.0 on both settings (the lead, 4:17 PM): a longer breath would only be longer waiting
const onStep = (s, tol) => { let g = stone(s.x); for (const [a, b, h] of Q.step) if (s.x > a - 10 && s.x < b + 10 && s.y >= h - tol && h > g) g = h; return g; };
const placeOf = (s) => (s.y < 40 && s.x < 98 ? 0 : s.y < 40 && s.x > 342 ? 2 : s.y > 240 && s.x > 140 && s.x < 300 ? 1 : -1);
function stops(s, why) { s.mode = 'back'; s.say = null; s.lit = s.lit.map(() => false); s.stat[why]++; s.ev.push(why); }
function moves(s) { s.still = 0; if (s.mode === 'say') stops(s, 'moved'); }
function hurt(s, from) { s.tum = Q.tum; s.vy = 260; s.y += 1; s.air = true; s.kick = s.x <= from ? -170 : 170; s.safe = Q.safe; }
/** the sentence: the road between the first knock and the last. The time goes to the knocks first, the rest by how long the road is */
function plan(s) { const n = s.knocks.length, a = s.path.slice(0, s.knocks[n - 1].i + 1), L = [0]; for (let i = 1; i < a.length; i++) L.push(L[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])); const walk = Q.say - n * Q.knock - .1, all = L[L.length - 1] || 1;
  return { a, L, all, walk, t: 0, done: 0, ev: s.knocks.map((k, i) => ({ k, at: .1 + walk * (n > 1 ? L[k.i] / all : 0) + i * Q.knock + Q.knock * .62 })) }; }
const where = (r) => { const s = r.t - .1; let i = 0; for (const e of r.ev) { const arrive = r.walk * (r.L[e.k.i] / r.all) + i * Q.knock; if (s < arrive) break; if (s < arrive + Q.knock) return [r.L[e.k.i], e, (s - arrive) / Q.knock]; i++; } return [Math.max(0, Math.min(r.all, ((s - i * Q.knock) / r.walk) * r.all)), null, 0]; };
const along = (r, v) => { if (r.L.length < 2) return r.a[0]; let i = 1; while (i < r.L.length - 1 && r.L[i] < v) i++; const q = (v - r.L[i - 1]) / (r.L[i] - r.L[i - 1] || 1); return [0, 1].map((j) => r.a[i - 1][j] + (r.a[i][j] - r.a[i - 1][j]) * q); };
function step(s, dt, dir, hop, punch) { s.t += dt; s.ev.length = 0; if (s.won) { s.won += dt; const go = s.won > 1.2 ? dir : 0; if (go) s.f = go; s.go = go; s.x = Math.max(Q.lo, Math.min(Q.hi, s.x + go * Q.run * dt)); fall(s, dt); if (s.won > .5 && s.his < s.t - 90) { s.his = s.t; s.ev.push('hisScratch'); } return s; }
  if (s.hearts <= 0) { Object.assign(s, { ...round3(s.easy), t: s.t, set: s.set, lost: s.lost, again: s.again + 1, tries: s.tries, stat: s.stat }); s.ev.push('again'); return s; } // (what he has said stays said)
  s.safe = Math.max(0, s.safe - dt); s.punch = Math.max(0, s.punch - dt); s.tum = Math.max(0, s.tum - dt); const go = s.tum > 0 ? 0 : dir, ox = s.x, oy = s.y; s.go = go; if (go) { s.f = go; moves(s); }
  s.x = Math.max(Q.lo, Math.min(Q.hi, s.x + (go * Q.run + (s.tum > 0 ? s.kick : 0)) * dt)); if (hop && !s.air && s.tum <= 0) { s.vy = Q.hop; s.y += 1; s.air = true; moves(s); } fall(s, dt);
  if (punch && s.tum <= 0 && s.punch <= 0) { s.punch = .3; if (s.mode === 'say') moves(s); else { const q = s.air ? -1 : placeOf(s); s.still = 0; if (q === 0) s.f = -1; if (q === 2) s.f = 1; if (q >= 0 && Q.sets[s.set].includes(q)) knock(s, q); else s.ev.push(q >= 0 ? 'dark' : 'air'); } }
  if (s.knocks.length && (s.x !== ox || s.y !== oy) && s.tum <= 0) { const q = s.path[s.path.length - 1]; if (!q || Math.hypot(s.x - q[0], s.y - q[1]) > 7) { s.path.push([s.x, s.y]); detour(s); } }
  const h = s.hand, calm = !s.air && !go && s.tum <= 0 && s.punch <= 0;
  if (s.mode === 'say') { const r = s.say; r.t += dt; s.still += dt; const [v, e, k] = where(r), [a, b] = along(r, v), f = a - h.x, q = Math.min(1, dt * 30); h.x += f * q; h.y += (b - h.y) * q; if (Math.abs(f) > 1) h.f = Math.sign(f); h.act = e ? 'punch' : 'walk'; h.k = e ? Math.min(1, k / .62) : 0; if (e) h.f = e.k.q === 0 ? -1 : 1;
    const n = r.ev[r.done]; if (n && r.t >= n.at) { r.done++; s.lit[n.k.q] = true; s.ev.push('knocks'); if (Math.abs(n.k.x - s.x) < Q.hit[0] && Math.abs(n.k.y - s.y) < Q.hit[1]) { if (!s.easy) { s.hearts--; s.lost++; } s.bad = { x: s.x, y: s.y, knock: true }; stops(s, 'hit'); hurt(s, n.k.x); return s; } }
    if (!e && r.t > .3 && Math.abs(h.x - s.x) < Q.walk[0] && Math.abs(b - s.y) < Q.walk[1]) { s.bad = { x: s.x, y: s.y }; s.tum = .35; s.kick = (h.f || 1) * 150; stops(s, 'walked'); return s; }
    if (r.t >= Q.say + .05 || (r.done === r.ev.length && r.t > r.ev[r.ev.length - 1].at + .15)) { // (it is over with its last knock: he may move as soon as that has fallen)
      s.stat.said++; s.mode = 'back'; s.say = null; if (Q.sets[s.set].every((q) => s.lit[q])) { s.knocks = []; s.path = []; s.bad = null; s.set++; s.ev.push('sentence'); if (s.set >= Q.sets.length) { s.won = .01; s.his = -99; return s; } s.lit = [false, false, false]; } else { s.lit = [false, false, false]; s.ev.push('and'); } s.his = s.t; s.ev.push('hisScratch'); s.still = 0; } }
  else { const d = Math.min(1, dt * (s.mode === 'back' ? 5 : 8)); h.x += (Q.ear[0] - h.x) * d; h.y += (Q.ear[1] - h.y) * d; h.act = 'ear'; h.f = -1; if (s.mode === 'back' && Math.hypot(h.x - Q.ear[0], h.y - Q.ear[1]) < 12) s.mode = 'ear';
    if (calm && s.mode === 'ear') s.still += dt; else s.still = calm ? s.still : 0;
    if (s.still >= Q.breath && s.knocks.length && s.mode === 'ear' && s.t - s.his > Q.scratch) { s.say = plan(s); s.mode = 'say'; s.bad = null; s.lit = [false, false, false]; s.tries[s.set]++; s.ev.push('speaks'); }
    else if (!s.knocks.length && s.scratchT > 0 && s.t - s.scratchT >= Q.breath && s.t - s.scratchT < Q.breath + .1 && s.t - s.his > Q.scratch) { s.his = s.t; s.ev.push('hisScratch'); } }
  if (s.still >= Q.scratchAfter && s.scratchT < s.t - s.still) { s.scratchT = s.t; s.ev.push('scratch'); } else if (s.still >= Q.scratchAfter && s.t - s.scratchT > 6) { s.scratchT = s.t; s.ev.push('scratch'); }
  return s; }
function fall(s, dt) { if (s.air || s.y > onStep(s, 7) + 9) { s.air = true; const was = s.y; s.vy -= (s.vy > 0 ? Q.up : Q.dn) * dt; s.y += s.vy * dt; if (s.vy <= 0) { let g = stone(s.x); for (const [a, b, h] of Q.step) if (s.x > a - 10 && s.x < b + 10 && was >= h - 1 && s.y <= h && h > g) g = h; if (s.y <= g) { s.y = g; s.vy = 0; s.air = false; } } } else s.y = onStep(s, 7); }
/** A STUMBLE IS NOT PART OF THE ROAD: since his last knock, if he comes back to where he has been, what lay between goes (he slid off the stairs once, and the giant's way led past the safe stone) */
function detour(s) { const P = s.path, n = P.length - 1, from = s.knocks[s.knocks.length - 1].i; let L = 0; for (let j = n - 1, cut = -1; j >= from; j--) { L += Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]); if (L > 30 && Math.hypot(P[j][0] - P[n][0], P[j][1] - P[n][1]) < 12) cut = j; if (j === from && cut >= 0) P.splice(cut + 1, n - cut - 1); } }
/** each place counts once: knock on it again, and the old knock goes, with all that came before it */
function knock(s, q) { const l = s.knocks[s.knocks.length - 1]; if (l && l.q === q) { s.path = s.path.slice(0, l.i + 1); s.bad = null; s.ev.push('knock'); return; } // (twice on the last one, as a finger does: it is laid already, and only the way since goes)
  const old = s.knocks.findIndex((k) => k.q === q); if (old >= 0) s.knocks = s.knocks.slice(old + 1); s.knocks.push({ q, i: s.path.length, x: s.x, y: s.y }); s.path.push([s.x, s.y]); const d = s.knocks[0].i; s.path = s.path.slice(d); for (const k of s.knocks) k.i -= d; s.bad = null; s.ev.push('knock'); }
// lays SCOUT-W7's drawing (films.js, brow.js, hand.js, hand3.js) behind the rule. Decides nothing.
const v={};ROOM3.steps=Q.step.filter(q=>q[2]<200); // the stairs turned round: they rise toward the middle
const fresh=()=>Object.assign(v,{ear:1,wide:0,smile:.2,shake:0,dust:[],was:0,said:0,line:-99,lost:-99,walk:0,sc:0,road:null});
const puff=(a,b,n=9,w=20)=>{for(let i=0;i<n;i++)v.dust.push({x:a+(Math.random()-.5)*w*2,y:b,vx:(Math.random()-.5)*170,vy:-50-Math.random()*130,t:.8,r:2.5+Math.random()*4})};
const TXT='I have had that itch for a thousand years.',SAYS=4.6,ENDS=SAYS+6; // the words are SCOUT-W7's draft; spoken without a single dot in between
const itches=s=>s.won?s.won>.6&&s.won<3.6:s.t-s.his<Q.scratch;
function tick(s,dt){v.wide=Math.max(0,v.wide-dt*.7);v.shake=Math.max(0,v.shake-dt*14);const say=s.mode==='say';
  for(const e of s.ev){if(e==='knock'){v.wide=1;const p=Q.place[s.knocks.at(-1).q];puff(p[0],-p[1],6,10)}if(e==='speaks')v.wide=1;if(e==='knocks'){v.shake=6;const p=Q.place[s.lit.findLastIndex((q,i)=>q&&s.say===null?false:q)]??[220,60];const h=s.hand;puff(h.x,-h.y-50,10,16)}
    if(e==='walked'&&!v.said){v.said=1;v.line=s.t}if(e==='walked'||e==='moved')v.lost=s.t;if(e==='sentence'){v.shake=9;v.smile=Math.min(1,v.smile+.3)}if(e==='hisScratch')v.sc=s.t}
  v.ear+=((say||itches(s)||s.won?0:1)-v.ear)*Math.min(1,dt*7);v.walk+=dt*16;
  if(s.won>1&&s.won<3.6&&Math.random()<dt*34)v.dust.push({x:255+Math.random()*70,y:-60-Math.random()*30,vx:(Math.random()-.5)*60,vy:20+Math.random()*40,t:1.4,r:3+Math.random()*7}); // the dust of a thousand years
  for(const d of v.dust){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=420*dt;if(d.y>-3){d.y=-3;d.vy=0;d.vx*=.8}}v.dust=v.dust.filter(d=>d.t>0)}
let Z=1;const words=(t,a,b,f,sz)=>{sz=Math.max(sz,17/Z);x.font=`700 ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineJoin='round';x.strokeStyle='#0f1218';x.lineWidth=7;upright(a,()=>{x.strokeText(t,a,b);x.fillStyle=f;x.fillText(t,a,b)});x.textAlign='left'};
// HIS EYES TELL IT (the lead): while Pokey stands for his breath they run along the road, as the hand will. Is Pokey on it, they stop at him and go wide, and he blinks at him; else they come to its end, content
function eyes(s){if(s.mode!=='ear'||s.still<.25||!s.knocks.length)return null;const e=s.knocks.at(-1).i+1,P=s.path.slice(0,e),n=P.length;let k=P.findIndex((q,i)=>i>=(n>1?1:0)&&Math.abs(q[0]-s.x)<Q.walk[0]&&Math.abs(q[1]-s.y)<Q.walk[1]);const hit=s.knocks.find(q=>Math.abs(q.x-s.x)<Q.hit[0]&&Math.abs(q.y-s.y)<Q.hit[1]);if(hit&&(k<0||hit.i<k))k=hit.i;const u=cl((s.still-.25)/1.1)*(n-1),on=k>=0&&u>=k;return{x:P[Math.round(on?k:u)][0],on,since:on?s.still:0}}
function draw(s,W,H){T0=s.t;const land=W>H,z=Math.min(W/HW,H/(560+(land?64:110))),oy=land?H-64*z:Math.min(H-110*z,(H-670*z)*.45+560*z);Z=z;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2-220*z+(v.shake?Math.sin(s.t*90)*v.shake*.5:0),oy);x.scale(z,z);for(let i=-9;i<15;i++)rr(i*110-30,-1400,34,1400,4,'#171b24');
  const say=s.mode==='say',it=itches(s),h=s.hand,ey=eyes(s),lk=say?h.x:s.bad&&s.t-v.lost<1.3?s.bad.x:ey?ey.x:s.x;v.on=ey&&ey.on?(v.on??0)+1/60:0;drawBack({look:cl((lk-220)/(ey||say?120:170),-1,1),wide:it?0:ey&&ey.on?1:v.wide,smile:it||s.won?1:v.smile,lids:it||s.won>0&&s.won<SAYS?1:v.on>.12&&v.on%.5<.13?1:0,up:ROOM3.up,rings:s.won>.05?0:1,crack:s.set});
  if(!say&&!it&&v.ear>.03)drawEar(v.ear);if(it)drawScratch(s.won?s.won-.6:s.t-s.his);drawRoom3();
  // ring three goes all round the hall; at the end it falls
  const set=Q.sets[Math.min(s.set,2)],n=q=>s.knocks.findIndex(k=>k.q===q)+1;Q.place.forEach(([a,b],i)=>{if(s.won>.35)return;drawSpot(a,-b,s.lit[i]?'done':!set.includes(i)?'dark':n(i)?'laid':'lit',n(i),s.mode==='ear'&&!s.go?spotBeat(s.still,n(i)):0)});
  if(s.won>.05)drawRingFalls(s.won-.05);
  if(s.knocks.length&&!s.won){const e=s.knocks.at(-1).i+1,P=s.path.map(q=>[q[0],-q[1]]);if(P.length>e)drawRoad(P.slice(e-1),{pale:1});let run;if(say){const w=where(s.say);run=w[0]/s.say.all}drawRoad(P.slice(0,e),{run,hit:s.bad?[s.bad.x,-s.bad.y]:undefined})}
  if(say){const o={x:h.x,y:-h.y,act:h.act==='punch'?'fist':'stand',k:h.k,f:h.f,walk:v.walk};drawHand(o)}
  // one breath of standing still, over his head
  const sc=s.t-s.scratchT<1.5&&s.still>0&&!s.go;x.save();if(s.tum>0){x.translate(s.x,-s.y-40);x.rotate((Q.tum-s.tum)*9*(s.kick<0?-1:1));x.translate(-s.x,s.y+40)}if(s.safe>0&&s.tum<=0&&Math.floor(s.t*12)%2)x.globalAlpha=.45;const p={x:s.x,y:-s.y,f:s.f||1,go:s.go&&!s.air,air:s.air};if(sc)pokeyScratch(p,s.t-s.scratchT);else pokey(p,{knock:s.punch>0});x.restore();
  if(s.mode==='ear'&&s.knocks.length&&s.still>.15){const a=s.x,b=-s.y-108;x.lineWidth=5;x.strokeStyle='rgba(255,217,138,.3)';x.beginPath();x.arc(a,b,12,0,7);x.stroke();x.strokeStyle=GOLD;x.beginPath();x.arc(a,b,12,-1.57,-1.57+6.283*cl(s.still/Q.breath));x.stroke()}
  for(const d of v.dust)el(d.x,d.y,d.r,d.r,`rgba(180,186,198,${Math.min(1,d.t*1.6)})`);
  const top=land?-1:Math.max(-540-24,-(oy/z)+64);if(s.t-v.lost<1.6&&!s.won)words('Where... was I...',220,land?46:top,'#fff1b8',30);if(s.t-v.line<3&&!s.won)words('I was standing on his road.',land?cl(s.x,150,290):cl(s.x,160,280),-s.y-128,'#fff',22);
  if(s.won>SAYS)al(ez(u(s.won,SAYS,SAYS+.4)),()=>{if(land)words(TXT,220,46,'#fff1b8',32);else{words('I have had that itch',220,top-6,'#fff1b8',34);words('for a thousand years.',220,top+34,'#fff1b8',34)}});x.restore()}

return{name:'Round 3',make:e=>{fresh();return round3(e)},step:(s,dt,I)=>{const g=s.again;step(s,dt,I.dir,I.hop,I.punch);if(s.again!==g)fresh();tick(s,dt)},draw,won:s=>s.won>ENDS,hearts:s=>s.won?null:s.hearts,line:()=>''}})();
