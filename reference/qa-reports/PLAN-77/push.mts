import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay, DT } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
const F = 1000, base = { type: 'solid', style: 'ruin' };
function mk(plats: any[], set = 'normal') { const s: any = new RealPlay('7-7', 1); const e = s.e; e.easyMode = set === 'easy'; for (const k of ['enemies', 'vines', 'ropes', 'collectibles']) if (Array.isArray(e[k])) e[k] = [];
  e.platforms = plats.map((q, i) => ({ id: 9000 + i, ...base, ...q })); e.pushLogs = []; e.walls.minX = -5000; e.walls.maxX = 9000; s.P = e.platforms; return s; }
const floor = (x: number, w: number, y = F) => ({ x, y, width: w, height: 400 });
const stone = (x: number, w = 64, h = 60, min = -4000, max = 8000, y = F) => ({ x, y: y - h, width: w, height: h, push: { min, max } });
const at = (s: any) => `x ${Math.round(s.p.x)} y ${Math.round(s.p.y)}`;
// 1 pushing: from standing against it, how far in 1 s
{ const s = mk([floor(0, 3000), stone(1000)]); s.stand(1000 - 19, F); for (let i = 0; i < 30; i++) s.frame({ right: true }); console.log('1 pushed for 1 s: stone went', Math.round(s.P[1].x - 1000), 'px'); }
// 2 two stones in a row
{ const s = mk([floor(0, 3000), stone(1000), stone(1120)]); s.stand(960, F); for (let i = 0; i < 60; i++) s.frame({ right: true }); console.log('2 two in a row: first at', Math.round(s.P[1].x), 'second at', Math.round(s.P[2].x), '(the first ends inside or behind the second?)'); }
// 3 off a ledge
{ const s = mk([floor(0, 1200), floor(1200, 2000, F + 140), stone(1100)]); s.stand(1060, F); for (let i = 0; i < 75; i++) s.frame({ right: true }); for (let i = 0; i < 30; i++) s.frame({}); console.log('3 over a ledge of 140 at x 1200: stone at x', Math.round(s.P[2].x), 'its foot at', s.P[2].y + 60, '(floor there', F + 140 + ')', 'he:', at(s)); }
// 4 can he hop over a stone, from against it, one hop, and where does he come down
for (const [w, h] of [[56, 56], [64, 60], [80, 72], [96, 88]]) for (const dbl of [false, true]) { let over = 0, top = 0, n = 0, land: number[] = []; for (let back = 0; back <= 60; back += 6) { const s = mk([floor(0, 3000), stone(1000, w, h, 1000, 1000 + w)]); s.stand(1000 - 19 - back, F); s.frame({ press: true, jump: true, right: true }); for (let i = 1; i < 60; i++) { s.frame({ right: true, jump: true, press: dbl && i === 9 }); if (s.p.grounded && i > 4) break; } n++; if (s.p.y > F - 5 && s.p.x > 1000 + w) { over++; land.push(Math.round(s.p.x - 1000 - w)); } else if (Math.abs(s.p.y - (F - h)) < 4) top++; }
  console.log(`4 stone ${w}x${h} ${dbl ? 'two hops' : 'one hop '}: over ${over} of ${n}, on top ${top}, lands ${land.length ? Math.min(...land) + ' to ' + Math.max(...land) : '-'} past it`); }
// 5 how much room behind a stone against a wall: can he get in there and push it back
for (const gap of [30, 38, 44, 50, 60, 70, 90, 120]) { let ok = 0, n = 0; for (let back = 0; back <= 60; back += 10) for (const letgo of [6, 10, 14, 18, 30]) { const s = mk([floor(0, 3000), stone(1000), { x: 1064 + gap, y: F - 400, width: 200, height: 400 }]); s.stand(1000 - 19 - back, F); s.frame({ press: true, jump: true, right: true }); for (let i = 1; i < 60; i++) s.frame({ right: i < letgo || (s.p.y <= F - 58 && s.p.x < 1064 + gap / 2), jump: i < 8 }); for (let i = 0; i < 45; i++) s.frame({ left: true }); n++; if (s.P[1].x < 960) ok++; } console.log(`5 stone 64 wide, wall ${gap} px behind it: gets behind and pushes it back in ${ok} of ${n}`); }
// 6 standing on it, does it carry / can he hop up 60 on to it, walk off
{ const s = mk([floor(0, 3000), stone(1000)]); s.stand(1032, F - 60); for (let i = 0; i < 20; i++) s.frame({}); console.log('6 stands on a stone:', at(s), 'grounded', s.p.grounded); }
// 7 stone in a hole, flush: walk across. gap 90 wide, 60 deep
{ const s = mk([floor(0, 1000), floor(1090, 2000), floor(1000, 90, F + 60), { x: 1010, y: F, width: 70, height: 60 }]); s.stand(900, F); for (let i = 0; i < 60; i++) s.frame({ right: true }); console.log('7 across a filled hole (stone 70 in a hole of 90):', at(s)); }
{ let r: string[] = []; for (const g of [60, 90, 120, 150, 200, 260, 320, 360]) { let ok = 0; for (const dbl of [false, true]) { const s = mk([floor(0, 1000), floor(1000 + g, 2000), floor(1000, g, F + 200)]); s.stand(700, F); let j = false, k = 0; for (let i = 0; i < 90; i++) { const go = !j && s.p.x > 985; if (go) j = true; if (j) k++; s.frame({ right: true, jump: j, press: go || (dbl && k === 11) }); if (j && s.p.grounded && k > 5) break; } if (s.p.y < F + 5) ok |= dbl ? 2 : 1; } r.push(`${g}:${ok & 1 ? 'one' : ok & 2 ? 'two' : 'NO'}`); } console.log('8 gaps he hops at a run:', r.join(' ')); }
