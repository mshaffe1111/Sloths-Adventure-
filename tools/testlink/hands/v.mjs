import { mk } from './me.mjs'; const h = mk(+process.argv[2]), vx = +process.argv[3], L = JSON.parse(process.argv[4]); let s = await h.do('until 3000 p.grounded; wait 60');
for (const [x, y] of L) { const on = s; if (Math.abs(x - s.x) > 100) s = await h.walk(x - 62); await h.do('wait 200'); s = await h.hop(x, y); console.log(s.t, 'leaf', s.x, s.y); if (Math.abs(s.y - y) > 6) process.exit(); }
await h.do('wait 200; shot vv; down a .22 .75; move a 38 0 17; down b .78 .75; move b 0 -56 34; until 300 !p.grounded; until 500 p.vy>-300; up b; down b .78 .75; move b 0 -56 34'); const f = 'p.climbing||p.vineId!=null'; let c = false;
for (let i = 0; i < 40; i++) { s = await h.do('wait 34'); if (await h.read('!!p.climbing')) { c = true; break; } if (s.ground || s.y > 4700) break; } await h.do('up a; up b'); console.log(s.t, c ? 'ON THE VINE' : 'no vine', s.x, s.y);
for (let i = 0; i < 5; i++) { s = await h.do('wait 400; shot vv'); } console.log(s.t, s.x, s.y);
