/** HOW NEAR DO YOU LET HER COME? (8-10's toy, round one; monarch.ts, pieces/monarchPiece.ts), on the real engine. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOT_SAYS, Monarch, MONARCH, PAGES } from './monarch.ts';
import { WOOD_ROW } from './direct/monarchHarness.ts';
import { monarchPlay, monarchToy, type MonarchHand } from './monarchPlays.ts';

const HAND: MonarchHand = { at: 3, late: 0.3, shut: 2.2, climbs: true };
const glass = (t: ReturnType<typeof monarchToy>, on: boolean) => { (t.sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = on ? 1 : 0; };

test('the plan\'s own numbers: half shut 0.6 s, asleep 2.0, her one breath 2.0, Easy 2.5; three feathers; no line over 12 words', () => {
  assert.deepEqual([MONARCH.half, MONARCH.asleep, MONARCH.breath.normal, MONARCH.breath.easy, MONARCH.feathers.length], [0.6, 2, 2, 2.5, 3]);
  for (const s of [...PAGES, ...Object.values(DOT_SAYS)]) assert.ok(s.split(' ').length <= 12, s);
});
test('who lets go at the third feather gets there every time, a child\'s thumb too, and nothing is lost', () => {
  for (const set of ['normal', 'easy'] as const) for (const late of [0.2, 0.3, 0.5]) {
    const r = monarchPlay({ ...HAND, late }, set, 60);
    assert.ok(r.won && r.taken === 0 && r.hurts === 0, `${set} ${late}: ${JSON.stringify({ ...r, log: 0 })}`);
  }
});
test('how near is a question: at the first feather, on Normal, he is hardly ever there in one breath, and loses nothing by it; on Easy he gets there in the end', () => {
  const r = monarchPlay({ ...HAND, at: 1 }, 'normal', 80);
  assert.ok(r.far >= 5 && r.taken === 0 && r.hurts === 0 && !r.won, JSON.stringify({ ...r, log: 0 }));
  assert.ok(monarchPlay({ ...HAND, at: 1 }, 'easy', 110).won);
});
test('who never lets go never wins, and is never stuck: the first time costs nothing, then a heart each time, on Easy none; she always comes again', () => {
  const r = monarchPlay({ at: 0, late: 0, shut: 0 }, 'normal', 80), e = monarchPlay({ at: 0, late: 0, shut: 0 }, 'easy', 80);
  assert.equal(r.log.find((q) => ['stands', 'taken'].includes(q.what))!.what, 'stands');
  assert.ok(r.pages === 0 && r.hurts === r.taken && r.taken >= 6, JSON.stringify({ ...r, log: 0 }));
  assert.ok(e.pages === 0 && e.hurts === 0 && e.hp === 5 && e.taken >= 6);
  for (let i = 1; i < r.log.length; i++) assert.ok(r.log[i].t - r.log[i - 1].t < 4, `nothing for ${r.log[i].t - r.log[i - 1].t} s`);
});
test('to look is worth its two seconds: who only blinks has to guess where she hangs, and takes longer', () => {
  const a = monarchPlay(HAND, 'normal', 120), b = monarchPlay({ ...HAND, shut: 0.8 }, 'normal', 120);
  assert.ok(a.won && b.t > a.t * 1.3, `${a.t} ${b.t}`);
});
test('NOBODY IS EVER TOUCHED WITH HIS EYES SHUT, whatever his thumb does; and who touches nothing at all is left alone for ever', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let took = 0;
  for (let n = 0; n < 60; n++) {
    const m = new Monarch(WOOD_ROW, n % 2 === 1); let x = 200 + rnd() * 2200, dir = 0, thumb = true;
    m.pages = n % 3 === 2 && !m.easy ? 2 : n % 2;
    for (let i = 0; i < 90 * 30; i++) {
      if (rnd() < 0.03) thumb = !thumb;
      if (rnd() < 0.05) dir = Math.floor(rnd() * 3) - 1;
      if (thumb && !m.has) x = Math.max(80, Math.min(2600, x + dir * 9.5));
      const half = m.half && !thumb, out = m.step(1 / 30, { x, y: WOOD_ROW.floor, grounded: rnd() > 0.1 }, thumb, dir < 0 ? -1 : 1);
      if (out.includes('taken') || out.includes('stands')) { took++; assert.ok(!half, 'touched asleep'); }
    }
  }
  assert.ok(took > 60, `${took}`);
  const t = monarchToy(); glass(t, false); t.run(40);
  assert.ok(t.q.m.count.comes <= 1 && t.q.m.count.taken === 0 && t.q.m.asleep);
});
test('one breath, once: shutting them again does not give it back', () => {
  const m = new Monarch(WOOD_ROW, false), him = { x: 1340, y: WOOD_ROW.floor, grounded: true };
  const go = (s: number, on: boolean) => { const out: string[] = []; for (let i = 0; i < s * 30; i++) out.push(...m.step(1 / 30, him, on, 1)); return out; };
  go(6.4, true); go(2.2, false);
  assert.equal(m.mode, 'hangs'); go(1, true); assert.equal(m.mode, 'breath');
  assert.ok(go(1.1, false).includes('leaves'));
});
test('from every place on the wood\'s floor and on its bough there is a perch she takes that he can reach in one breath, once she was let near', () => {
  const A = WOOD_ROW.boughs[0].y;
  for (const [pages, y] of [[0, WOOD_ROW.floor], [1, WOOD_ROW.floor], [2, A]] as const) for (let x = 90; x <= 2590; x += 50) {
    if (y === A && !WOOD_ROW.boughs.some((b) => b.row === 0 && x > b.x0 && x < b.x1)) continue;
    for (const f of [1, -1] as const) {
      const m = new Monarch(WOOD_ROW, false), him = { x, y, grounded: true }; m.pages = pages; m.spared = true;
      for (let i = 0; i < 30 * 20 && m.up < 3; i++) m.step(1 / 30, him, true, f);
      for (let i = 0; i < 9; i++) m.step(1 / 30, him, true, f);
      for (let i = 0; i < 66; i++) m.step(1 / 30, him, false, f);
      assert.equal(m.mode, 'hangs', `${pages} ${x}`);
      const d = Math.abs(m.perch!.x - x), rise = y - m.perch!.y;
      assert.ok(d >= MONARCH.room && d <= 84 + 285 * 1.5 && rise > 180 && rise < 230, `page ${pages}, at ${x}, facing ${f}: ${d} across, ${rise} up`);
    }
  }
});
test('the last heart is a life: it goes first and nobody carries him (or the engine takes nothing, and puts nobody back); back again, what was read stays read', () => {
  const t = monarchToy(), p = t.sim.p; t.sim.safe = false; p.invincibleTimer = 0;
  t.q.m.pages = 1; t.q.m.spared = true; glass(t, true); t.run(2); p.hp = 1; p.x = 700;
  let died = false; const e = t.sim.e as unknown as { loseLife: (r: string) => void; heroCarried: boolean }, was = e.loseLife;
  e.loseLife = (r) => { died = true; assert.ok(!e.heroCarried, 'carried as his last heart goes'); was(r); };
  for (let i = 0; i < 30 * 20 && !died; i++) { glass(t, true); t.sim.frame({}); }
  assert.ok(died && p.hp === 0 && !t.q.places((t.sim.e as unknown as { pieceHost: Parameters<typeof t.q.places>[0] }).pieceHost), `${died} ${p.hp}`);
  t.q.respawn();
  assert.ok(t.q.m.pages === 1 && t.q.m.mode === 'waits');
});
test('nobody strikes anybody: a tap is nothing, a thumb that rests charges nothing', () => {
  const t = monarchToy(); t.run(1);
  for (let i = 0; i < 60; i++) { t.sim.frame({ punch: i % 10 === 0 }); assert.ok(!t.sim.p.punching && !t.sim.p.kicking); }
});
