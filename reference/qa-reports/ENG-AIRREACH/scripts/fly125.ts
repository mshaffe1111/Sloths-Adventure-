// the 125 links yesterday's flights did not make (and the 3 real ones), flown on the real 1-1 by every take-off the new bound counts: off
// each end of the ledge at a run, the press at the end or on each frame after it, the second jump at every moment, and a plain walk off
import '../../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
const [file, k, n, out] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4]), process.argv[5]];
const L = (JSON.parse(fs.readFileSync(file, 'utf8')) as any[]).filter((q) => q.was !== 'buried').filter((_, i) => i % n === k).sort((a, b) => (a.s + a.v < b.s + b.v ? -1 : 1));
let r: any, at = ''; const res: any[] = []; let flights = 0; const SIDE = 0.36 * 44; // (1-1: the full help on both settings)
const order = Array.from({ length: 41 }, (_, i) => i).sort((a, b) => Math.abs(a - 17) - Math.abs(b - 17));
for (const q of L) { const id = `${q.s}${q.v}`; if (id !== at) { setDifficulty(q.s); r = new RealPlay('1-1', q.v); at = id; for (let i = 0; i < 45; i++) r.frame({}); }
  const e = r.e, p = r.p, A = e.platforms.find((o: any) => o.id === q.a.id), B = e.platforms.find((o: any) => o.id === q.b.id); let ok: any = null, mine = 0, ends = 0;
  const whole = () => { for (const o of e.platforms) if (o.type === 'fragile') { o.broken = false; o.fragileTimer = undefined; } };
  const dirs = B.x + B.width / 2 >= A.x + A.width / 2 ? [1, -1] : [-1, 1];
  for (const d of dirs) { const lip = d > 0 ? A.x + A.width : A.x;
    // his last footing on that end: as far out as he stands, or up against what stands beside it
    // (never inside stone: his body clear of every wall block beside him, as the engine's side wall keeps him)
    const inStone = (x: number) => e.platforms.some((o: any) => o.type === 'solid' && !o.broken && o.height >= 50 && o.id !== A.id && x + 19 > o.x && x - 19 < o.x + o.width && A.y > o.y + 6 && A.y - 48 < o.y + o.height);
    let x0 = NaN; for (let off = SIDE - 0.01; off > -A.width; off -= off > 0 ? 1 : 2) { if (inStone(lip + d * off)) continue; whole(); r.stand(lip + d * off, A.y); r.frame({}); if (p.grounded && r.standingOn === A.id && Math.abs(p.x - lip - d * off) < 0.5 && Math.abs(p.y - A.y) < 1) { x0 = lip + d * off; break; } }
    if (!(x0 === x0)) continue; ends++;
    for (const late of [6, 7, 5, 4, 3, 2, 1, 0, 99]) { if (ok) break; for (const sec of late === 99 ? [0] : order) { whole(); r.stand(x0, A.y); Object.assign(p, { vx: d * (285 - 520 / 30), vy: 0, facing: d, jumpsLeft: 2, invincibleTimer: 1e9 }); e.hitstopTimer = 0; let first = -1, bad = false, left = false; mine++;
        for (let f = 0; f < 120; f++) { const press = first < 0 ? f === late : sec > 0 && f === first + sec; const steer = f === 0 || late === 99; r.frame({ right: steer && d > 0, left: steer && d < 0, ...(press ? { press: true, jump: true } : first >= 0 ? { jump: true } : {}) }); if (press && first < 0) { first = f; if (p.jumpsLeft !== 1) { bad = true; break; } }
          if (!p.grounded) left = true; else if (left || r.standingOn !== A.id) { if (r.standingOn === B.id) ok = { d, late, sec, from: Math.round((x0 - lip) * d * 10) / 10 }; break; } if (p.y > Math.max(A.y, B.y) + 140) break; }
        if (bad || ok) break; } } if (ok) break; }
  flights += mine; res.push({ ...q, ok, flights: mine, ends }); }
fs.writeFileSync(out, JSON.stringify(res)); console.log('links', res.length, 'flights', flights);
