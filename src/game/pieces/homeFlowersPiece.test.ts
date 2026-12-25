/** HOME BY THE FLOWERS, on the real engine (pieces/homeFlowersPiece.ts; DIRECT-68): what a rule alone cannot show, the old thumb after a loss */
import '../headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOME_TOY, homeFlowersLayout } from '../direct/homeFlowersHarness.ts';
import { DIRECT_LEVELS } from '../direct/registry.ts';
import { dirOf } from '../homeFlowers.ts';
import { RealPlay, withFixtureConfig } from '../realPlay.ts';
import { threadFixtureLevel } from '../threadFixtureStage.ts';
import type { HomeFlowersPiece } from './homeFlowersPiece.ts';

/** the whole level, he on its long road so far out, going out or home, and a thumb that pushes on and is never lifted */
function held(phase: 'out' | 'home', u: number, secs: number) {
  DIRECT_LEVELS[HOME_TOY] = { id: HOME_TOY, layouts: [{ normal: homeFlowersLayout('level'), easy: homeFlowersLayout('level') }] };
  const rp = withFixtureConfig(threadFixtureLevel(HOME_TOY), () => new RealPlay(HOME_TOY, 1));
  rp.safe = false; rp.useRealInput(); rp.frame({});
  const pc = (rp.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'homeFlowers') as unknown as Pick<HomeFlowersPiece, 'rows' | 'runs'> & { at: number }, r = pc.rows[1], s = pc.runs[1], d = dirOf(r);
  pc.runs[0].phase = 'done'; pc.at = 1; s.phase = phase; s.awake = phase === 'out' ? 3 : 0; s.last = 9; if (phase === 'home') s.deep = true;
  rp.p.x = r.door.x + d * u; rp.p.y = r.flowers[9].floor;
  const right = (phase === 'out' ? d : -d) > 0;
  for (let i = 0; i < secs * 30; i++) rp.frame(right ? { right: true } : { left: true });
  return { s, x: rp.p.x, frame: (n: number, pad: object) => { for (let i = 0; i < n; i++) rp.frame(pad); }, right, p: rp.p };
}
test('the thumb held on 20 s after a fall: he stands, nothing burns down, no second loss; let go and pushed anew, he goes on', () => {
  for (const phase of ['out', 'home'] as const) {
    const t = held(phase, 5810, 21), k = phase === 'out' ? 0 : 1;
    assert.equal(t.s.lost[k], 1, `${phase}: ${t.s.lost}`); assert.ok(t.s.breath > 0.98);
    t.frame(3, {}); t.frame(9, t.right ? { right: true } : { left: true }); assert.ok(Math.abs(t.p.x - t.x) > 20, `${phase}: ${t.x} to ${t.p.x}`);
  }
});
