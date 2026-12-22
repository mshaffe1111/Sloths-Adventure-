// ENG-SPIRE3 job 1, the lead's condition (2), targeted: 3-1 Easy layout 4, the REAL ENGINE (RealPlay). From the floor at y 1782 (p9's
// stretch, x 940..1200) he runs right off p9's end (walk off or jump: tap, held, double), then after t1 s turns back left, Jump held
// (the leaf glide), steering left; where he next stands is read. Does any reach p77 (x 465..645, y 2069, under the floor)?
import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
setDifficulty('easy');
const probe = new RealPlay('3-1', 4);
const p9 = probe.stage.platforms.find((p) => p.id === 9)!, p77 = probe.stage.platforms.find((p) => p.id === 77)!;
console.log(`p9 x ${p9.x}..${p9.x + p9.width} y ${p9.y}; p77 x ${p77.x}..${p77.x + p77.width} y ${p77.y}; glide skill ${probe.e.skills?.has?.('glide')}`);
const on = new Map<string, number>(); let hit = 0, n = 0;
for (let x = p9.x + p9.width - 160; x <= p9.x + p9.width - 10; x += 30) for (const how of ['walk', 'tap', 'hold', 'double'] as const) for (let t1 = 0; t1 <= 0.9; t1 += 0.1) {
  const r = new RealPlay('3-1', 4);
  r.fly(x, p9.y - 1, 0, 0, 2);
  let t = 0; while (t < 1 && !r.p.grounded) { r.frame({}); t += 1 / 30; }
  let left = false, jumpAt = -1; t = 0;
  while (t < 6) {
    if (!r.p.grounded) left = true;
    if (left && r.p.grounded) break;
    const back = left && t >= t1;
    if (how !== 'walk' && jumpAt < 0 && r.p.x > p9.x + p9.width - 30) jumpAt = t;
    const f = jumpAt >= 0 ? Math.round((t - jumpAt) * 30) : -1;
    const jump = back || (how === 'tap' ? f >= 0 && f < 3 : how === 'hold' ? f >= 0 : how === 'double' ? (f >= 0 && f < 12) || (f >= 16 && f < 30) : false);
    const press = (f === 0) || (how === 'double' && f === 16);
    r.frame({ right: !back, left: back, jump, press });
    t += 1 / 30;
  }
  n++;
  const k = r.p.grounded ? `p${r.standingOn}` : 'in the air'; on.set(k, (on.get(k) ?? 0) + 1);
  if (r.standingOn === 77) { hit++; console.log(`  REACHED p77 from x ${x} ${how} back at ${t1.toFixed(1)} s`); }
}
console.log(`glide31: ${n} flights off p9's end; next stood on ${[...on].map(([k, v]) => `${k} x${v}`).join(', ')}; p77 reached ${hit} times`);
