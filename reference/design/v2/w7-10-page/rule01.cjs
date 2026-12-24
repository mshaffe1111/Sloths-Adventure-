// 7-10, THE HARMLESS MINUTE AND ROUND 1 (SCOUT-W7, 12-23). State y UP, the floor 0; drawn y down with ../w7-boss2-page/hand.js. The rule is w7-boss.md's, from the first gray page (w7-boss-page).
// He does what Pokey did, in the same place, one breath later. Only a hop and a punch land. He never aims.
// THE MINUTE: nothing can hurt. The ring in the wall WAKES when two things he did have come back (the lead, 6:20 PM). Then he knocks on it and steps away, a breath later the hand finishes it: it cracks, and the game is over.
// That knock is not one of the three, and its wave only rolls him over. ROUND 1, DIRECT-65's order, so that each knock asks something new: 1. the slab saves him, and the wave takes it along. 2. he has to hop, and the hop
// comes back. 3. the ring falls, no wave. Easy: two knocks, a slower wave. The hand's hop sends no small waves. Hit twice in the same place, the third time costs nothing.
// The numbers are the engine's (DIRECT-65, toy 7-76, 7b381c2af): the slab is 28 high, because there a fall of 30 or more counts as a hop. The shell turns the picture round, the ring on the left, as in the engine.
const G1={breath:2,breathEasy:2.5,run:285,hop:640,up:1900,dn:2500,lo:20,hi:372,slab:[30,170,28],ring:318,near:46,beside:74,wave:{h:22,v:230,vEasy:190,from:350},hearts:5,safe:1.4,tum:.7,knocks:3,knocksEasy:2};
const RULE1=(()=>{
  const breathOf=s=>s.easy?G1.breathEasy:G1.breath,need=s=>s.easy?G1.knocksEasy:G1.knocks;
  const make=easy=>({easy,t:0,x:196,y:0,vy:0,air:false,f:1,go:0,punch:0,tum:0,kick:0,safe:0,play:true,crack:0,slab:true,hearts:G1.hearts,lost:0,rolls:0,copied:0,awake:false,where:[],again:0,todo:[],waves:[],log:[{t:0,x:196,f:1}],ev:[],woke:false,won:0});
  const ground=s=>s.slab?Math.max(0,Math.min(G1.slab[2],(s.x-G1.slab[0])*1.4,(G1.slab[1]-s.x)*1.4)):0;
  function hurt(s,from,free){if(s.safe>0||s.won)return;s.tum=G1.tum;s.safe=G1.safe;s.vy=260;s.y+=1;s.air=true;s.rolled=true;s.kick=s.x<from||from>300?-1:1;if(s.x<60)s.kick=1;if(s.x>350)s.kick=-1;s.ev.push('ow');const same=s.where.length>1&&s.where.every(q=>Math.abs(q-s.x)<60);if(free||same){s.rolls++;if(same&&!free)s.where=[];return}s.where=[...s.where,s.x].slice(-2);s.hearts--;s.lost++}
  function remember(s,k,x){s.todo.push({k,x,f:s.f,awake:s.awake,t:s.t+breathOf(s)});s.woke=true;s.ev.push(k)}
  const atRing=(x,f)=>x>G1.ring&&f>0;
  function lands(s,d){const ring=d.k==='punch'&&atRing(d.x,d.f)&&d.awake;s.copied++;s.ev.push('hand');s.at=d;if(!s.awake&&s.copied>=2){s.awake=true;s.ev.push('awake')}
    if(s.y<100&&Math.abs(s.x-d.x)<G1.near){hurt(s,d.x,s.play);return} // something soft in the way: he stops short, and it doesn't count
    if(!ring)return;s.crack++;s.ev.push('ring');if(s.crack>need(s)){s.won=.001;s.todo=[];return}
    s.waves.push({x:G1.wave.from,d:-1,v:s.easy?G1.wave.vEasy:G1.wave.v,h:G1.wave.h,left:345,free:s.play,takes:!s.play});s.play=false}
  function step(s,dt,I){s.t+=dt;s.ev.length=0;
    if(s.hearts<=0){const n={...make(s.easy),t:s.t,lost:s.lost,rolls:s.rolls,again:s.again+1,play:false,crack:1,awake:true,woke:true,copied:s.copied};n.log[0].t=s.t;Object.assign(s,n);s.ev.push('again');return s} // the round from its first crack on, the slab whole again
    if(s.won){s.won+=dt;if(s.won>.55&&!s.waves.length&&!s.swept)s.waves=[{x:G1.wave.from,d:-1,v:330,h:40,left:900,last:true}];const w=s.waves[0];if(w){w.x+=w.d*w.v*dt;if(w.x<s.x+6&&!s.swept){s.swept=true;s.ev.push('ow')}if(w.x<110)s.slab=false}
      if(s.swept){s.x=Math.max(-38,s.x-330*dt);s.f=1;const q=(s.x+38)/60;s.y=s.x>-38?Math.max(0,24+Math.abs(Math.sin(s.won*9))*34):0;s.tum=s.x>-38?.4:0;if(s.x<=-38&&!s.there){s.there=s.won}}return s}
    s.safe=Math.max(0,s.safe-dt);s.tum=Math.max(0,s.tum-dt);s.punch=Math.max(0,s.punch-dt);const go=s.tum>0?0:I.dir;if(go)s.f=go;s.go=go;
    s.x=Math.max(G1.lo,Math.min(G1.hi,s.x+(go*G1.run+(s.tum>0?s.kick*180:0))*dt));
    if(I.hop&&!s.air&&s.tum<=0){s.vy=G1.hop;s.air=true;s.rolled=false}
    const g=ground(s);if(s.air){s.vy-=(s.vy>0?G1.up:G1.dn)*dt;s.y+=s.vy*dt;if(s.y<=g&&s.vy<=0){s.y=g;s.vy=0;s.air=false;if(!s.rolled)remember(s,'hop',s.x);s.rolled=false}}else if(s.y>g+12){s.air=true;s.rolled=true;s.vy=0}else s.y=g;
    if(I.punch&&s.tum<=0&&s.punch<=0){s.punch=.28;const ring=s.x>G1.ring&&s.f>0;if(!(ring&&s.awake&&s.todo.some(d=>d.k==='punch'&&atRing(d.x,d.f))))remember(s,'punch',s.x)}
    s.log.push({t:s.t,x:s.x,f:s.f});while(s.log.length>1&&s.log[1].t<=s.t-breathOf(s))s.log.shift();
    while(s.todo.length&&s.todo[0].t<=s.t&&!s.won)lands(s,s.todo.shift());
    for(const w of s.waves){w.x+=w.d*w.v*dt;w.left-=w.v*dt;if(!w.takes&&!w.last&&s.slab&&w.x<G1.slab[1]+4){w.left=0;s.ev.push('breaks')} // the harmless wave of the minute breaks on the slab, in the picture: so he has seen what the slab is for
      if(w.takes&&s.slab&&w.x<36){s.slab=false;s.ev.push('slab')}
      if(!w.hit&&!w.last&&s.y<w.h&&Math.abs(s.x-w.x)<20&&s.safe<=0){w.hit=true;hurt(s,w.x,w.free);s.kick=w.d}}
    s.waves=s.waves.filter(w=>w.left>0&&w.x>0&&w.x<440);return s}
  return{make,step,breathOf,need,ground}})();
if(typeof module!=='undefined')module.exports={RULE1,G1};
