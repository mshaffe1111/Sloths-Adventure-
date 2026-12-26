/** 8-7's toy in its own paint (sleepArt.ts; direct/sleepwalkHarness.ts sleepPainted; ENG-W6HERD): the paint moves nothing, and nobody sees it who does not ask for it */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import './headlessDom.ts';
import AT from '../assets/w8/sleepers.json' with { type: 'json' };
import { layDirect } from './direct/lay.ts';
import { sleepFrom, SLEEP_TOY, sleepFixture, sleepLayout, sleepPainted, type SleepWay } from './direct/sleepwalkHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SleepwalkPiece } from './pieces/sleepwalkPiece.ts';
import { drawBough, stepsOf } from './sleepArt.ts';
import { GROUND, type GroundWalk } from './sleepGround.ts';

const WAYS: SleepWay[] = ['level', 'tree', 'five', 'six', 'ground', 'meet', 'door', 'bridge'];
for (const way of WAYS) test(`${way}: in paint every floor is where it is in gray, and the rule is the same row`, () => {
  const lay = (L: ReturnType<typeof sleepLayout>) => layDirect(threadFixtureLevel(SLEEP_TOY), L, 'normal').platforms.map((p) => [p.x, p.y, p.width, p.height].join(' ')), gray = lay(sleepLayout(way)), own = lay(sleepPainted(way)), more = own.filter((p) => !gray.includes(p));
  assert.deepEqual(gray.filter((p) => !own.includes(p)), []); const row = sleepLayout(way).sleepwalk!, end = Math.max(...row.boxes.map((b) => b.x1));
  // (over the ground one bank more, behind the last tree: nobody comes there)
  assert.equal(more.length, row.ground ? 1 : 0); for (const p of more) assert.ok(+p.split(' ')[0] >= end - 40);
  const bare = (q: object): unknown => JSON.parse(JSON.stringify(q, (k, v) => (k === 'painted' ? undefined : v))); assert.deepEqual(bare(sleepPainted(way).sleepwalk!), bare(row));
});
test('gray as ever for whoever does not ask: the page, the fixture, the world it borrows', () => {
  assert.equal(sleepFrom(), '7-1'); assert.equal(sleepFixture('normal').gray, true); assert.equal(sleepFixture('normal').sleepwalk!.painted, undefined);
  for (const way of WAYS) { assert.equal(sleepLayout(way).gray, true); assert.equal(sleepLayout(way).sleepwalk!.painted, undefined); assert.equal(sleepPainted(way).gray, undefined); }
  assert.ok(!readFileSync(new URL('../toy/SleepwalkToyApp.tsx', import.meta.url), 'utf8').includes('ainted'));
});
test('every part the painter asks for is in the picture, inside it, and as big as it should be beside him', () => {
  const at = AT as unknown as Record<string, number[]>, need = ['dot', 'tree', 'bark', 'trunk', 'riml0', 'riml1', 'rimr0', 'rimr1', 'nest', 'knot', 'stump', 'post', 'float', 'bush', ...[0, 1, 2, 3, 4].map((n) => `leaf${n}`), ...[0, 1, 2].map((n) => `step${n}`), '2a', '2c', ...[0, 1, 3, 4, 5, 6].flatMap((n) => ['a', 'b', 'c', 's'].map((p) => `${n}${p}`)), 'ham', 'hama', ...['look', 'soft', 'oh', 'gasp', 'smile'].map((f) => `ham${f}`), 'curl', ...[0, 1, 2, 3, 4].map((n) => `yawn${n}`)];
  for (const n of need) { const p = at[n]; assert.ok(p, n); assert.ok(p[0] >= 0 && p[1] >= 0 && p[2] > 0 && p[3] > 0 && p[0] + p[2] <= 1536 && p[1] + p[3] <= 1900, n); } assert.deepEqual(Object.keys(at).sort(), [...need].sort());
  for (const n of [0, 1, 3, 4, 5, 6]) for (const f of ['a', 'b']) { const p = at[`${n}${f}`], foot = p[5] + p[7]; assert.ok(p[7] > 40 && p[7] < 62, `${n}${f} ${p[7]}`); assert.ok(foot > -1 && foot < 4, `${n}${f}: its foot ${foot}`); }
});
test('the hammock is Pokey, and at his size: his head as wide on every face, his yawn as tall as he stands (89), and no strand hangs before the picture where his creeper does', () => {
  const at = AT as unknown as Record<string, number[]>;
  for (const f of ['look', 'soft', 'oh', 'gasp', 'smile']) assert.ok(Math.abs(at[`ham${f}`][6] - 42) < 2 && at[`ham${f}`][7] > 38 && at[`ham${f}`][7] < 43, f);
  for (const n of [0, 1, 2, 3, 4]) { const p = at[`yawn${n}`]; assert.ok(p[7] > 80 && p[7] < 98 && Math.abs(p[5] + p[7]) < 3, `yawn${n} ${p[7]} ${p[5] + p[7]}`); }
  assert.equal(new SleepwalkPiece(sleepPainted('level').sleepwalk!, false).noStrands, true); assert.equal(new SleepwalkPiece(sleepLayout('level').sleepwalk!, false).noStrands, undefined);
});
test('where Dot says what to do there is nobody under her board: not the seven, not him, not the pale picture, not their bed; upright and sideways, on every floor', () => {
  type Spot = { x: number; y: number }; type Free = (say: string, z: { w: number; h: number }, host: unknown) => Spot;
  for (const [vw, vh] of [[390 / 0.6, 844 / 0.6], [844 / 0.62, 390 / 0.62]]) for (const say of [180, 330]) {
    const q = new SleepwalkPiece(sleepPainted('tree').sleepwalk!, false), run = q.run, N = run.row.nest; let n = 0;
    for (const [k, g] of run.row.gaps.entries()) {
      const x = (g.x0 + g.x1) / 2, up = run.row.gaps.filter((z) => z.y < g.y).sort((a, b) => b.y - a.y)[0] ?? g; run.hangs = { gap: k, t: 1, s: 9, v: 0, from: { x, y: g.y } };
      run.walkers.forEach((w, i) => Object.assign(w, { how: 'walks', slot: undefined, x: up.x0 - 20 - i * 24, y: up.y })); const pale = [up.x0 - 12, up.y - 14, up.x1 + 12, up.y + 48] as const; (q as unknown as { busy: unknown[] }).busy = [pale];
      const view = { x: x - vw / 2, y: g.y - vh * 0.6, w: vw, h: vh, zoom: 0.6 }, z = { w: say, h: 70 }, at = (q as unknown as { free: Free }).free.call(q, `say ${k}`, z, { view, player: { x, y: g.y + 6 }, t: k * 10 });
      const B = [at.x - z.w / 2, at.y - 20 - z.h, at.x + z.w / 2, at.y + 12], hit = (r: readonly number[]) => Math.min(B[2], r[2]) > Math.max(B[0], r[0]) && Math.min(B[3], r[3]) > Math.max(B[1], r[1]);
      for (const w of run.walkers) assert.ok(!hit([w.x - 20, w.y - 50, w.x + 20, w.y]), `gap ${k}: over ${w.x}`); assert.ok(!hit(pale), `gap ${k}: over the pale picture`); assert.ok(!hit([g.x0, g.y, g.x1, g.y + 40]), `gap ${k}: over him`); assert.ok(!hit([N.x - 60, N.y - 70, N.x + 60, N.y]), `gap ${k}: over the bed`);
      assert.ok(B[0] >= view.x && B[2] <= view.x + view.w && B[1] >= view.y && B[3] <= view.y + view.h, `gap ${k}: off the picture`); n++;
    }
    assert.ok(n > 4);
  }
});
test('a foot of theirs finds a step all the way up, on every stair', () => {
  for (const l of [...sleepPainted('tree').sleepwalk!.ladders!, ...sleepPainted('level').sleepwalk!.ground!.up!.ladders!]) { const s = stepsOf(l); assert.ok(s.length >= 8); assert.ok(l.y0 - s[0].y < 20 && s.at(-1)!.y - l.y1 < 22); s.slice(1).forEach((q, i) => assert.ok(s[i].y - q.y === 16 && Math.abs(q.x - s[i].x) < 30)); }
  assert.equal(typeof drawBough, 'function');
});
test('in the game itself the guide does not send him about while he goes to and fro for them: there are never two of Dot', () => {
  for (const L of [sleepLayout('tree'), sleepPainted('tree')]) assert.equal(new SleepwalkPiece(L.sleepwalk!, false).helps, true);
});
/** what a paintbrush is dipped in while the piece paints itself, all its layers (the pictures themselves are not loaded here) */
const dips = (q: SleepwalkPiece, host: unknown): Set<string> => {
  const seen = new Set<string>(), c: unknown = new Proxy(function () {}, { get: (_t, k) => (k === 'measureText' ? () => ({ width: 10 }) : c), apply: () => c, set: (_t, k, v) => { if ((k === 'fillStyle' || k === 'strokeStyle') && typeof v === 'string') seen.add(v.toLowerCase()); return true; } });
  for (const layer of ['under', 'world', 'front', 'glow'] as const) q.draw(c as CanvasRenderingContext2D, layer, host as Parameters<SleepwalkPiece['draw']>[2]); return seen;
};
const { chairToy } = await import('./direct/chairsToy.ts');
test('in paint nothing of the gray figures is left on the seven: no gray mouth, no gray fur, while one asleep at a gap is told of (its open mouth lay on the painted duckling\'s chest)', () => {
  const at = (L: typeof sleepLayout) => {
    const t = chairToy(SLEEP_TOY, (s) => L('level', s), 'normal'), e = t.e as unknown as { pieces: Array<{ kind: string }>; pieceHost: unknown }, q = e.pieces.find((z) => z.kind === 'sleepwalk') as unknown as SleepwalkPiece; if (L !== sleepLayout) Object.defineProperty(q, 'painted', { get: () => true }); /* (as when its picture has loaded: till then it is gray) */ const land = (q as unknown as { land_: GroundWalk }).land_, h = land.row.ground!.home, g = land.row.gaps[0]; t.frame({});
    Object.assign(t.p, { x: g.x0 - 45, y: h.y, vx: 0, vy: 0, climbing: false }); for (const i of [0, 1, 2, 3, 4]) { land.of[i].found = land.of[i].fooled = true; Object.assign(land.walkers[i], i ? { how: 'home', t: 0, x: h.x + GROUND.heap * i, y: h.y } : { how: 'walks', dir: -1, x: g.x1 + 60, y: h.y }); }
    const all = new Set<string>(); let waits = 0; for (let k = 0; k < 300; k++) { t.frame({}); if (land.walkers[0].how === 'waits' && land.idle > 4) waits++; for (const s of dips(q, e.pieceHost)) all.add(s); } assert.ok(waits > 30, 'it is told of'); return all;
  };
  const GRAY = ['#7b3b34', '#5c5c66', '#7fa0d8', '#e08a72', '#7dbb68', '#e0b94c', '#a986d0', '#5cb8bd', '#dd7fae', '#a8794f', '#7b5537', '#e3c9a3'], gray = at(sleepLayout), own = at(sleepPainted as typeof sleepLayout);
  assert.ok(gray.has('#7b3b34'), 'the gray one has its mouth'); assert.deepEqual(GRAY.filter((k) => own.has(k)), []);
});
