import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts'; import { setDifficulty } from '../../src/game/difficulty.ts'; import { floorUnder, BASKET } from '../../src/game/basketRow.ts';
setDifficulty('normal'); const sim = new RealPlay('6-5', 1); sim.safe = false; const w = (sim.e as any).pieces.find((q: any) => q.kind === 'basket'), r = w.rows.find((q: any) => q.row.drift);
const b = r.raft.basket; sim.stand(b.x, b.y); for (let i = 0; i < 170; i++) sim.frame({});
const f = r.raft.plat, x1 = r.row.drift.x1, bank = (sim.platforms as any[]).find((q) => Math.abs(q.x - x1) < 14 && q.y === f.y && q !== f);
console.log('raft ends at', f.x + f.width, 'y', f.y, '; bank begins at', bank?.x, 'y', bank?.y, '; x1', x1);
let bad = 0, n = 0; for (let x = x1 - 20; x < x1 + 20; x += 0.01) { n++; if (!floorUnder(sim.platforms as any, x, f.y, BASKET.bump)) bad++; } console.log('holes', bad, 'of', n);
// start at many fractions of a px, thumb right
let stuck = 0, tries = 0; for (let k = 0; k < 40; k++) { sim.stand(x1 - 60 - k * 0.37, f.y); w.worn = b; b.x = sim.p.x; r.clock = 5; let i = 0; for (; i < 60 && sim.p.x < x1 + 40; i++) { r.clock = 5; sim.frame({ right: true }); } tries++; if (sim.p.x < x1 + 40) { stuck++; if (stuck < 4) console.log('held at', sim.p.x, 'vx', sim.p.vx); } } console.log('held', stuck, 'of', tries);
