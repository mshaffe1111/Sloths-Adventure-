import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HERD_TOY } from '../../src/game/direct/herdHarness.ts';
const [G] = [+(process.env.GAP ?? 66)], V = process.env.V === '1';
for (const s of ['normal', 'easy'] as const) for (const H of (process.env.HS ?? '190,200,206,210,214,218,222,226,230,236,242').split(',').map(Number)) {
  const { WHO } = await import('../../src/game/neighbours.ts'), W = WHO.manatee.w, x0 = 760 + 70 + W / 2, x = x0 + W + 70;
  const mk = (w: number) => ({ width: 3400, height: 1400, spawn: { x: 170, floor: 770 }, exit: { x: 3100, floor: 770 }, beats: [{ name: 'A', x0: 0, x1: 3400,
    floors: [{ x0: 0, x1: 760, y: 770 }, { x0: 760, x1: x + w / 2 + G, y: 1044 }, { x0: x + w / 2 + G, x1: 1900, y: 784 - H }, { x0: 1900, x1: 3400, y: 770 }], flags: [{ x: 400, floor: 770 }],
    water: [{ kind: 'gray', x0: 760, x1: x + w / 2 + G, y: 784, bed: 1044 }], neighbours: [{ who: 'manatee', x: x0 }, { who: 'manatee', x, breath: 315 }] }] }) as any;
  setDifficulty(s);
  const L = mk(WHO.manatee.w), bank = x + WHO.manatee.w / 2 + G;
  DIRECT_LEVELS[HERD_TOY] = { id: HERD_TOY, layouts: [{ normal: L, easy: L }] } as never;
  let ok = 0, n = 0; const ks: number[] = [];
  withFixtureConfig(threadFixtureLevel(HERD_TOY), () => {
    const r = new RealPlay(HERD_TOY, 1); r.safe = false; const p = r.p, w = (r.e as any).pieces.find((q: any) => q.kind === 'neighbours');
    for (let i = 0; i < 6; i++) r.frame({});
    const b = w.rows[1].b;
    for (let k = 6; k < 28; k++) for (const lipOff of [40, 24, 10, 0]) {
      p.x = b.x - b.w / 2 + 16; p.y = b.y - b.up - 2; p.vx = p.vy = 0; p.grounded = false; p.swim = undefined; p.hp = p.maxHp;
      let j = -1, done = false;
      for (let i = 0; i < 75; i++) {
        const pad: any = { right: true };
        if (j < 0 && p.grounded && p.x > b.x + b.w / 2 - 12 - lipOff) { j = 0; pad.press = true; pad.jump = true; }
        else if (j >= 0) { j++; pad.jump = j !== k - 1; if (j === k) pad.press = true; }
        r.frame(pad); if (V && k === 14 && lipOff === 10) console.log(i, Math.round(p.x - b.x), Math.round(p.y), Math.round(p.vy), p.grounded, p.jumpsLeft, b.phase, b.on);
        if (p.grounded && p.x > bank - 20 && p.y < 784 - H + 6) { done = true; break; }
      }
      n++; if (done) { ok++; if (!ks.includes(k)) ks.push(k); }
    }
  });
  console.log(s, 'gap', G, 'bank', H, 'over her back', H - WHO.manatee.up, 'made', ok, 'of', n, 'second press', ks.join(','));
}
