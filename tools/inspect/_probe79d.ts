import '../../src/game/headlessDom.ts';
import { withFixtureConfig, RealPlay } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal', { mum: false }), easy: pangolinToyLayout('easy', { mum: false }) }] };
const orig = RealPlay.prototype.frame; let n = 0;
(RealPlay.prototype as any).frame = function (pad: any = {}) {
  const e = (this as any).e; const p = e.player; const rm = e.kit?.rooms?.find((r: any) => r.traders.some((t: any) => t.spec.keep));
  const it = rm?.items[0]; const tr = rm?.traders[0];
  if ((process.argv[7] || n % 15 === 0 || pad.punch || pad.press) && n > 30 * Number(process.argv[5] ?? 0) && n < 30 * Number(process.argv[6] ?? 999)) console.log((n / 30).toFixed(2), 'gt', e.gameTime?.toFixed(3), this === (globalThis as any).__r0 ? 'R0' : 'other', 'vx', Math.round(p.vx), 'vy', Math.round(p.vy), 'sid', e.standingOnId, 'cam', Math.round(e.camera.x), e.camera.viewportWidth, 'minX', e.minHeroX ?? e.leftWall ?? '', p.climbing, p.hanging, p.ducking, e.carryLeft, Math.round(p.x), Math.round(p.y), p.grounded ? 'G' : 'A', 'pup', it?.mode, Math.round(it?.x), Math.round(it?.y), 'done', tr?.done, JSON.stringify(pad));
  if (!(globalThis as any).__r0) (globalThis as any).__r0 = this; n++; return orig.call(this, pad);
};
withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => {
  const r: any = firstTimer(PANGOLIN_TOY, Number(process.argv[4] ?? 1), CAST_BOTS[process.argv[2] ?? 'kid'][(process.argv[3] ?? 'normal') as 'normal'], { cap: 400, dotSetting: true });
  console.log(r.end, r.time, JSON.stringify(r.stuck));
});
