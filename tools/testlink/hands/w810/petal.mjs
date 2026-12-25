// 8-10 round two: hangs on the flower over him (thumb stays on: hold=1), then lifts or flicks after MS; films closely; argv: port name hold ms film
import { mk } from '../me.mjs'; const [,, port, name, hold, ms, film = 0.12] = process.argv, h = mk(+port);
const Q = `((q,d)=>[d?d.world:'none',d&&d.hangs?1:0,q.m.mode,+(q.lids||0).toFixed(2)])(e.pieces.find(z=>z.kind=='monarch'),e.pieces.find(z=>z.kind=='monarch').dreams)`;
let s = await h.walk(+(process.argv[7] ?? 290), 8); await h.do('wait 300'); let q = await h.read(Q); console.log('from', q.join(','), s.x, s.y); const w0 = q[0];
await h.do('down b .6 .75; move b 0 -56 34' + (hold === '1' ? '' : '; wait 100; up b')); let H = 0, done = 0, lp = -9, was = '';
for (let i = 0; i < 330; i++) { s = await h.do('wait 34'); q = await h.read(Q); if (q[1] && !H) H = s.t; if (H && s.t - lp > +film) { lp = s.t; await h.pic(name); } const k = q.slice(0, 3).join() + await h.read("e.pieces.find(z=>z.kind=='monarch').feather??0"); if (k !== was) { was = k; console.log(H ? (s.t - H).toFixed(2) : '-', k, s.y, s.hp); } if (H && !done && s.t - H >= +ms / 1000) { done = 1; if (hold === '1') await h.do('up b'); else await h.do('down b .6 .75; move b 0 -56 34; up b'); console.log((s.t - H).toFixed(2), hold === '1' ? 'LIFTS' : 'FLICKS OFF', q.join(',')); } if (H && !q[1] && s.ground) break; }
console.log('ends', (await h.read(Q)).join(','), s.x, s.y);
