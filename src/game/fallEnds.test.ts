/**
 * A FALL MUST END, by water, by a floor or by a price (the lead's ruling, 12-22 1:16 PM; DIRECT-55). levels.test.ts asks every level for water
 * below its spawn; a level whose drops have a price (`fall`: 'heart' | 'rest', fallPrice.ts) and that has no water is proved here instead, in
 * the real engine: dropped into every hole it has, he is back on a flag.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';

const PRICED = generateAllLevels().filter((l) => { const s = generateStage(l); return !!s.fallPrice && s.waterY === undefined; }).map((l) => l.id);

/** a stage whose drops have a price and that has no water PROVES in the real engine that a fall ends: at every hole of it (120 px or more with no
 *  floor at all under them) he has touched the plain flag before it (or stands at the start), is let go low down in the hole, and within
 *  10 s stands on that rest's floor again, no life lost. Both settings. `broken`: the put-back taken out of the engine (the planted case) */
function pricedFallFaults(id: string, broken = false): string[] {
  const out: string[] = [];
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    try {
      const sim = new RealPlay(id, 1), st = sim.stage as GeneratedStage;
      sim.safe = false;
      if (broken) (sim.e as unknown as { pricedFall: () => boolean }).pricedFall = () => true;
      const floors = sim.platforms.filter((p) => !p.broken).map((p) => [p.x, p.x + p.width] as const).sort((a, b) => a[0] - b[0]);
      const holes: Array<[number, number]> = [];
      let end = floors[0][1];
      for (const [a, b] of floors) { if (a - end >= 120) holes.push([end, a]); end = Math.max(end, b); }
      if (!holes.length) out.push(`${setting}: no hole found, so nothing is proved: its falls end on floors, give it water or its own proof`);
      const rests = [{ x: st.spawnX, y: st.spawnY }, ...(st.checkpoints ?? []).filter((c) => !(c as { post?: unknown }).post)];
      for (const [a, b] of holes) {
        const rest = rests.filter((r) => r.x < a).sort((p, q) => q.x - p.x)[0], x = (a + b) / 2, lives = sim.e.lives;
        sim.p.hp = sim.p.maxHp;
        sim.stand(rest.x, rest.y);
        for (let k = 0; k < 20; k++) sim.frame({});
        sim.fly(x, st.config.levelHeight - 60, 0, 300, 0);
        let back = false;
        for (let k = 0; k < 300 && !back; k++) { sim.frame({}); back = sim.p.grounded && Math.abs(sim.p.x - rest.x) < 400 && Math.abs(sim.p.y - rest.y) < 60; }
        if (!back) out.push(`${setting}: let go at x ${Math.round(x)}, he is at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}, not back at ${rest.x},${rest.y}`);
        else if (sim.e.lives !== lives) out.push(`${setting}: let go at x ${Math.round(x)}: a life, though its drops have a price`);
        if (broken) break;
      }
    } finally {
      setDifficulty('normal');
    }
  }
  return out;
}
test('every level whose drops have a price and that has no water: let go in any hole of it, he is back on a flag, no life lost, both settings', () => {
  assert.ok(PRICED.length > 0, 'a level to ask (5-5 at least)');
  for (const id of PRICED) assert.deepEqual(pricedFallFaults(id), [], id);
});

test('planted: the put-back taken out of the engine, a fall that never ends is caught on both settings', () => {
  assert.equal(pricedFallFaults(PRICED[0], true).filter((f) => /not back at/.test(f)).length, 2);
});
