/** HOME BY THE FLOWERS, on the real engine (pieces/homeFlowersPiece.ts; DIRECT-68): what a rule alone cannot show, the old thumb after a loss */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOME_TOY, homeFlowersLayout } from './direct/homeFlowersHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { dirOf, headOf, HOME, homeFaults } from './homeFlowers.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { waterOf, type HomeFlowersPiece } from './pieces/homeFlowersPiece.ts';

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
test('A FALL ENDS IN THE WATER, WHICH LIES UNDER EVERY BOUGH: one splash, one loss, and within half a second he stands on the last bough again', () => {
  DIRECT_LEVELS[HOME_TOY] = { id: HOME_TOY, layouts: [{ normal: homeFlowersLayout('level'), easy: homeFlowersLayout('level') }] };
  const rp = withFixtureConfig(threadFixtureLevel(HOME_TOY), () => new RealPlay(HOME_TOY, 1)); rp.safe = false; rp.useRealInput(); rp.frame({});
  const e = rp.e as unknown as { pieces: Array<{ kind: string }>; platforms: Array<{ type: string; x: number; y: number; width: number }> }, pc = e.pieces.find((q) => q.kind === 'homeFlowers') as unknown as Pick<HomeFlowersPiece, 'rows' | 'runs' | 'log'> & { at: number };
  for (const r of pc.rows) { const x = [...r.flowers, r.door, r.bed].map((q) => q.x), a = Math.min(...x) - 200, b = Math.max(...x) + 200; for (const q of e.platforms) if (q.x + q.width > a && q.x < b) assert.ok(q.y < waterOf(r) - 40, `a bough at ${q.x}, ${q.y}, the water at ${waterOf(r)}`); }
  const s = pc.runs[0], r = pc.rows[0], sorted = e.platforms.filter((q) => Math.abs(q.y - r.door.floor) < 200).sort((a, b) => a.x - b.x), i = sorted.findIndex((q, n) => n + 1 < sorted.length && sorted[n + 1].x - q.x - q.width > 60), gap = sorted[i].x + sorted[i].width + 30;
  s.phase = 'out'; s.awake = 5; rp.p.x = gap; rp.p.y = waterOf(r) - 60; rp.p.vy = 600;
  let under = 0; for (let n = 0; n < 60; n++) { rp.frame({}); if (rp.p.y > waterOf(r)) under++; }
  assert.equal(pc.log.filter((q) => q.what === 'fell').length, 1); assert.equal(s.lost[0], 1); assert.ok(under > 6 && under < 15, `${under} frames under`); assert.ok(rp.p.grounded && rp.p.y < waterOf(r) - 100, `stands at ${rp.p.y}`);
});
test('EVERY FLOWER THAT GIVES LIGHT IS TAKEN FROM ITS OWN BOUGH, standing right under it (READ-2, 12-25: one hung 5 px too high, and only a leap from the bough before it had it)', () => {
  DIRECT_LEVELS[HOME_TOY] = { id: HOME_TOY, layouts: [{ normal: homeFlowersLayout('level'), easy: homeFlowersLayout('level') }] };
  const fresh = () => {
    const rp = withFixtureConfig(threadFixtureLevel(HOME_TOY), () => new RealPlay(HOME_TOY, 1)); rp.safe = false; rp.useRealInput(); rp.frame({});
    return { rp, pc: (rp.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'homeFlowers') as unknown as Pick<HomeFlowersPiece, 'rows' | 'runs'> & { at: number } };
  }, rows = fresh().pc.rows;
  let lift = 0;
  rows.forEach((r, k) => {
    assert.deepEqual(homeFaults(r), []);
    r.flowers.forEach((f, i) => {
      if (f.kind === 'old') return;
      // (a second flick late, or early: one of them is the leap a child makes)
      const has = [9, 7, 11, 5, 13].some((second) => {
        const { rp, pc } = fresh(), s = pc.runs[k]; pc.at = k; pc.runs.forEach((q, n) => { if (n < k) q.phase = 'done'; }); s.phase = 'out'; s.awake = 5;
        rp.p.x = f.x; rp.p.y = f.floor; rp.p.vx = rp.p.vy = 0; for (let n = 0; n < 6; n++) rp.frame({});
        assert.ok(rp.p.grounded && Math.abs(rp.p.y - f.floor) < 3, `under ${f.x} he stands at ${rp.p.y}`);
        for (let n = 0; n < 45; n++) { rp.frame(n === 0 || n === second ? { jump: true, press: true } : n < second - 1 || (n > second && n < second + 9) ? { jump: true } : {}); lift = Math.max(lift, f.floor - rp.p.y); if (f.cold ? !s.taken[i] : s.taken[i]) return true; }
        return false;
      });
      assert.ok(has, `the flower at ${f.x}, ${f.kind}, ${headOf(f).floor - f.floor}`);
    });
  });
  // (and one just out of reach is refused: the check itself)
  const r = rows[1]; assert.equal(homeFaults({ ...r, flowers: r.flowers.map((q) => (q.up === 230 ? { ...q, up: 260 } : q)) }).length, 1);
  assert.ok(lift <= HOME.leaps + 1, `he leaps ${lift}`);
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
  const { s, secs } = homeAll(true); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]); assert.equal(s.lifts, 5, 'every ride of the long road; by the cold one in the dark he went without a stop');
});
test('and so does he who never finds the beat: each head lets him down, and the next takes him up', () => {
  const { s, secs } = homeAll(false); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]);
});
test('and so does he who stands and looks round, two and a half seconds on every long bough (the tester`s own loss)', () => {
  const { s, secs } = homeAll(true, 2.5); assert.equal(s.phase, 'done', `${secs} s`); assert.deepEqual(s.lost, [0, 0]);
});
