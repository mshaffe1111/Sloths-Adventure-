/** HOME BY THE FLOWERS, on the real engine (pieces/homeFlowersPiece.ts; DIRECT-68): what a rule alone cannot show, the old thumb after a loss */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOME_TOY, homeFlowersLayout } from './direct/homeFlowersHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { dirOf } from './homeFlowers.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { HomeFlowersPiece } from './pieces/homeFlowersPiece.ts';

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
test('and after the dark, as after a fall: a loss is a loss, he stands till a fresh thumb moves him', () => {
  for (const phase of ['out', 'home'] as const) {
    const t = held(phase, 5810, 21), k = phase === 'out' ? 0 : 1, way = t.right ? { right: true } : { left: true };
    // (fresh, and on; and the dark shuts on him with the thumb still down)
    t.frame(3, {}); t.frame(4, way); t.s.shutT = 0; t.frame(30, way);
    const lost = t.s.lost[k], x = t.p.x; assert.equal(lost, 2, phase);
    t.frame(20 * 30, way); assert.equal(t.s.lost[k], 2, `${phase}: held on, ${t.s.lost}`); assert.ok(Math.abs(t.p.x - x) < 3, `${phase}: ${x} to ${t.p.x}`);
    t.frame(3, {}); t.frame(9, way); assert.ok(Math.abs(t.p.x - x) > 20, phase);
  }
});
/** he stands in the crown, every flower he could reach drunk from on the way out (and the cold one given its light), and goes home: `flicks`, on the beat, or never; `looks`: he stands so long on every long bough he comes to (s) */
function homeAll(flicks: boolean, looks = 0) {
  DIRECT_LEVELS[HOME_TOY] = { id: HOME_TOY, layouts: [{ normal: homeFlowersLayout('level'), easy: homeFlowersLayout('level') }] };
  const rp = withFixtureConfig(threadFixtureLevel(HOME_TOY), () => new RealPlay(HOME_TOY, 1)); rp.safe = false; rp.useRealInput(); rp.frame({});
  const pc = (rp.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'homeFlowers') as unknown as Pick<HomeFlowersPiece, 'rows' | 'runs'> & { at: number }, r = pc.rows[1], s = pc.runs[1], d = -dirOf(r);
  pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'out'; r.flowers.forEach((f, i) => { if (f.cold && f.floor > r.bed.floor + 100) { s.taken[i] = false; s.given.push(i); } else if (f.kind !== 'old') s.taken[i] = s.took[i] = true; }); rp.p.x = r.bed.x; rp.p.y = r.bed.floor;
  const solids = (rp.e as unknown as { platforms: Array<{ type: string; x: number; y: number; width: number }> }).platforms.filter((q) => q.type === 'solid'); let jump = 0, t = 0, still = 0; const stood = new Set<object>();
  for (; t < 150 * 30 && (s.phase as string) !== 'done'; t++) {
    const pad: { left?: true; right?: true; jump?: true; press?: true } = {};
    if (s.lift >= 0) { if (flicks && s.sits && s.liftT > 0.2 && s.liftT < 0.24) pad.jump = pad.press = true; }
    else if ((s.phase as string) === 'home') {
      pad[d > 0 ? 'right' : 'left'] = true;
      const on = solids.find((q) => Math.abs(q.y - rp.p.y) < 6 && rp.p.x > q.x - 20 && rp.p.x < q.x + q.width + 20);
      if (on && rp.p.grounded && on.width > 500 && !stood.has(on)) { stood.add(on); still = looks * 30; }
      if (still > 0) { still--; rp.frame({}); continue; }
      if (rp.p.grounded && on && jump <= 0 && (d > 0 ? on.x + on.width - rp.p.x : rp.p.x - on.x) < 30) jump = 9;
      if (jump > 0) { pad.jump = true; if (jump === 9) pad.press = true; jump--; }
    }
    rp.frame(pad);
  }
  return { s, secs: t / 30 };
}
test('WHO DRINKS FROM EVERY FLOWER ON THE WAY OUT GETS HOME WITHOUT A LOSS FOR IT (READ-2, 12-25), on the beat', () => {
  const { s, secs } = homeAll(true); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]); assert.equal(s.lifts, 6, 'every ride of the long road');
});
test('and so does he who never finds the beat: each head lets him down, and the next takes him up', () => {
  const { s, secs } = homeAll(false); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]);
});
test('and so does he who stands and looks round, two and a half seconds on every long bough (the tester`s own loss)', () => {
  const { s, secs } = homeAll(true, 2.5); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]);
});
