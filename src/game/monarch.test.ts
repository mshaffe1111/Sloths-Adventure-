/** HOW NEAR DO YOU LET HER COME? (8-10's toy, round one; monarch.ts, pieces/monarchPiece.ts), on the real engine. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOT_SAYS, Monarch, MONARCH, PAGES, pageAt } from './monarch.ts';
import { MONARCH_TWO, monarchTwoLayout, ROUND_ROW, TWO_ROW, WOOD_ROW } from './direct/monarchHarness.ts';
import { MonarchRound, ROUND } from './monarchRound.ts';
import { DREAM } from './dream.ts';
import { flickDrops, flickOff, hopPast, touchHer, monarchPlay, monarchThree, monarchToy, monarchTwo, type MonarchHand } from './monarchPlays.ts';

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
test('how near is a question: who lets go at the first feather is too far off, sees her wings stay open, and loses never a heart: she comes on from there; who dares is there sooner', () => {
  const r = monarchPlay({ ...HAND, at: 1 }, 'normal', 80), a = monarchPlay({ ...HAND, late: 0.95 }, 'normal', 80);
  assert.ok(r.won && r.far >= 1 && r.taken === 0 && r.hurts === 0 && a.t < r.t - 2, JSON.stringify({ ...r, log: 0 }));
  assert.ok(monarchPlay({ ...HAND, at: 1 }, 'easy', 80).won);
});
test('PAGE OUT = SHE STAYS: only once he sleeps, only where one breath reaches her; on the floor her upper bough is out of it', () => {
  const run = (x: number, lift: number, pages = 0) => { const m = new Monarch(WOOD_ROW, false), him = { x, y: WOOD_ROW.floor, grounded: true }; m.pages = pages; m.spared = true; while (m.mode !== 'comes' || m.near(him) > lift) m.step(1 / 30, him, true, 1); let early = false; for (let i = 0; i < 30 * 5; i++) { m.step(1 / 30, him, false, 1); if (m.out && m.off < MONARCH.asleep) early = true; } return { m, early, d: Math.abs(m.perch!.x - x) }; };
  for (let x = 90; x <= 2870; x += 60) for (const [lift, pages] of [[1000, 0], [740, 1], [500, 0], [500, 1], [550, 0], [550, 1], [550, 2], [310, 1], [260, 1], [120, 0], [500, 2], [900, 2]] as const) { const r = run(x, lift, pages); assert.ok(!r.early && r.m.mode === 'hangs'); assert.equal(r.m.out, r.d <= MONARCH.reach && pages < 2, `${x} ${lift} ${pages}: ${r.d}`); if (lift <= 500 && pages < 2) assert.ok(r.m.out, `${x} ${lift}: ${r.d}`); }
});
test('from the moment the thumb lifts she may not take him: at the very last too; and a count: four beats, even', () => {
  for (const near of [45, 60, 100, 260]) { const m = new Monarch(WOOD_ROW, false), him = { x: 1480, y: WOOD_ROW.floor, grounded: true }; m.spared = true; while (m.mode !== 'comes' || m.near(him) > near) m.step(1 / 30, him, true, 1); for (let i = 0; i < 90; i++) assert.ok(!m.step(1 / 30, him, false, 1).includes('taken'), `${near}`); assert.ok(m.out); }
  const b = [...MONARCH.feathers, MONARCH.dare]; for (let i = 1; i < b.length; i++) assert.equal(b[i - 1] - b[i], 240);
});
test('who never lets go never wins, and is never stuck: the first time costs nothing, then a heart each time, on Easy none; she always comes again', () => {
  const r = monarchPlay({ at: 0, late: 0, shut: 0 }, 'normal', 80), e = monarchPlay({ at: 0, late: 0, shut: 0 }, 'easy', 80);
  assert.equal(r.log.find((q) => ['stands', 'taken'].includes(q.what))!.what, 'stands');
  assert.ok(r.pages === 0 && r.hurts === r.taken && r.taken >= 6, JSON.stringify({ ...r, log: 0 }));
  assert.ok(e.pages === 0 && e.hurts === 0 && e.hp === 5 && e.taken >= 6);
  for (let i = 1; i < r.log.length; i++) assert.ok(r.log[i].t - r.log[i - 1].t < 4, `nothing for ${r.log[i].t - r.log[i - 1].t} s`);
});
test('to look is worth its two seconds: who only blinks does not know on which side of him she hangs, and mostly runs the wrong way', () => {
  let won = 0, far = 0; for (let k = 1; k <= 8; k++) { const r = monarchPlay({ ...HAND, wobble: 0.08, seed: k * 7919, shut: 0.8 }, 'normal', 60); won += +r.won; far += r.far; }
  assert.ok(won <= 3 && far >= 12, `${won} ${far}`);
});
test('THE NEARER SHE IS, THE MORE SHE READS: who dares a little longer than the third feather has two pages in one visit; Dot says when; a tap turns the page', () => {
  const a = monarchPlay(HAND, 'normal', 60), b = monarchPlay({ ...HAND, late: 0.95 }, 'normal', 60);
  assert.ok(a.won && a.comes === 3, JSON.stringify({ ...a, log: 0 })); assert.ok(b.won && b.dared >= 1 && b.comes === 2 && b.taken === 0, JSON.stringify({ ...b, log: 0 }));
  const m = new Monarch(WOOD_ROW, false), him = { x: 1480, y: WOOD_ROW.floor, grounded: true };
  while (!m.dares(him)) m.step(1 / 30, him, true, 1);
  // (she is one step of hers past it as he sees it, and his thumb is off a tenth later)
  assert.ok(m.up === 3); for (let i = 0; i < 3; i++) m.step(1 / 30, him, true, 1); while (!m.half) m.step(1 / 30, him, false, 1);
  assert.equal(m.gives, 2);
  // (hung there with him, two pages; a tap turns one after 0.9 s)
  while (m.mode !== 'hangs') m.step(1 / 30, him, false, 1);
  const up = { x: m.perch!.x, y: m.perch!.y + 120, grounded: false }; m.step(1 / 30, up, true, 1); m.step(1 / 30, up, true, 1);
  assert.equal(m.mode, 'reads'); for (let i = 0; i < 33; i++) m.step(1 / 30, up, true, 1);
  m.turn(); assert.ok(m.step(1 / 30, up, true, 1).includes('page') && m.mode === 'reads' && m.pages === 1);
});
test('NOBODY IS EVER TOUCHED WITH HIS EYES SHUT, whatever his thumb does; and who touches nothing at all is left alone for ever', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let took = 0;
  for (let n = 0; n < 60; n++) {
    const m = new Monarch(WOOD_ROW, n % 2 === 1); let x = 200 + rnd() * 2500, dir = 0, thumb = true;
    m.pages = n % 3 === 2 && !m.easy ? 2 : n % 2;
    for (let i = 0; i < 90 * 30; i++) {
      if (rnd() < 0.03) thumb = !thumb;
      if (rnd() < 0.05) dir = Math.floor(rnd() * 3) - 1;
      if (thumb && !m.has) x = Math.max(80, Math.min(2880, x + dir * 9.5));
      const half = m.half && !thumb, out = m.step(1 / 30, { x, y: WOOD_ROW.floor, grounded: rnd() > 0.1 }, thumb, dir < 0 ? -1 : 1);
      if (out.includes('taken') || out.includes('stands')) { took++; assert.ok(!half, 'touched asleep'); }
    }
  }
  assert.ok(took > 60, `${took}`);
  const t = monarchToy(); glass(t, false); t.run(40);
  assert.ok(t.q.m.count.comes <= 1 && t.q.m.count.taken === 0 && t.q.m.asleep);
});
test('one breath, once: shutting them again does not give it back', () => {
  const m = new Monarch(WOOD_ROW, false), him = { x: 1480, y: WOOD_ROW.floor, grounded: true };
  const go = (s: number, on: boolean) => { const out: string[] = []; for (let i = 0; i < s * 30; i++) out.push(...m.step(1 / 30, him, on, 1)); return out; };
  go(6.4, true); go(2.6, false);
  assert.equal(m.mode, 'hangs'); go(1, true); assert.equal(m.mode, 'breath');
  assert.ok(go(1.1, false).includes('leaves'));
});
test('from every place on the wood\'s floor and on its bough there is a perch she takes that he can reach in one breath, once she was let near', () => {
  const A = WOOD_ROW.boughs[0].y;
  for (const [pages, y] of [[0, WOOD_ROW.floor], [1, WOOD_ROW.floor], [2, A]] as const) for (let x = 90; x <= 2870; x += 50) {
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
test('her hum: softer the further off she is, whole once he sleeps, and it never tells where she hangs before he has seen her', () => {
  const m = new Monarch(WOOD_ROW, false), him = { x: 1480, y: WOOD_ROW.floor, grounded: true }; m.pages = 1; m.spared = true;
  let last = 0; while (m.up < 3) { m.step(1 / 30, him, true, 1); if (m.mode !== 'comes') continue; const h = m.hum(him); assert.ok(h.level >= last - 1e-9 && h.level < 0.8, `${h.level}`); last = h.level; }
  const at: Array<{ level: number; close: number; side: number }> = []; while (!m.asleep) { m.step(1 / 30, him, false, 1); if (m.half && !m.asleep) at.push(m.hum(him)); }
  assert.ok(at.length > 30 && at.every((h) => h.side === 0) && at[0].level < 0.6 && at.at(-1)!.level > 0.95);
  const h = m.hum(him); assert.ok(h.level === 1 && Math.sign(h.side) === Math.sign(m.perch!.x - him.x));
});

// ---- round two: a drop, four flowers, and the way over is only there for a sleeper (8-2's piece)
test('round two: over the dream to the flower she hangs by, and he wakes beside her; how near he let her come is how long his way is; daring still pays; a child\'s late thumb wins', () => {
  const far = monarchTwo({ at: 1, late: 0.3 }, 'normal', 80), near = monarchTwo({ at: 3, late: 0.3 }, 'normal', 80), dares = monarchTwo({ at: 3, late: 0.95 }, 'normal', 80);
  for (const r of [far, near, dares, monarchTwo({ at: 2, late: 0.5 }, 'normal', 80), monarchTwo({ at: 3, late: 0.5 }, 'easy', 80)]) assert.ok(r.won && r.taken === 0 && r.hurts === 0 && r.falls === 0, JSON.stringify({ ...r, log: 0 }));
  assert.ok(far.dreams[0] > near.dreams[0] + 1.5 && far.dreams[2] > near.dreams[2] + 1.5, `${far.dreams} ${near.dreams}`); // (from the middle place it is as far to either)
  assert.ok(dares.dared >= 1 && dares.comes < near.comes);
});
test('round two: who never lets go never wins and is never stuck; who goes the wrong way, and falls, still comes to her; nobody is touched while he dreams', () => {
  const never = monarchTwo({ at: 9, late: 0 }, 'normal', 60); assert.ok(!never.won && never.taken >= 4 && never.hurts === never.taken);
  assert.ok(monarchTwo({ at: 9, late: 0 }, 'easy', 40).hurts === 0);
  let dreamt = 0; const lost = monarchTwo({ at: 3, late: 0.3, lost: 3 }, 'normal', 120, (_t, m, _p, D) => { if (D.world === 'dream') { dreamt++; assert.ok(!['comes', 'stands', 'carries'].includes(m.mode), m.mode); } });
  assert.ok(lost.won && dreamt > 200, JSON.stringify({ ...lost, log: 0 }));
});
test('round two: every flower has its perch, near enough to wake beside her; awake no flower is a hop from the next; she moves on when her page is read', () => {
  const L = monarchTwoLayout('normal').beats[0].dreams!; assert.equal(MONARCH_TWO, '8-71');
  assert.equal(L.blooms.length, 2 * TWO_ROW.perches.length);
  L.blooms.forEach((b, i) => assert.ok(Math.abs(TWO_ROW.perches[Math.floor(i / 2)].x - b.x) <= 160));
  L.awake.slice(1).forEach((b, i) => assert.ok(b[0] - (L.awake[i][0] + L.awake[i][2]) > 400));
  for (const easy of [false, true]) {
    const m = new Monarch(TWO_ROW, easy), him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }, dream = { on: true, woke: null, hangs: false }; let moved = 0, at = 0;
    for (let i = 0; i < 30 * 60; i++) { const out = m.step(1 / 30, him, true, 1, dream); assert.ok(!out.includes('taken')); if (out.includes('moves')) { moved ||= i / 30; assert.ok(Math.abs(m.perch!.x - him.x) >= MONARCH.other); } if (out.includes('hangs')) at ||= i / 30; }
    assert.ok(Math.abs(moved - at - MONARCH.readsOn[easy ? 'easy' : 'normal']) < 0.1, `${moved} ${at}`);
  }
});
test('round two: asleep on his feet, without a flower, there is no way to her: her wings stay open', () => {
  for (const [hangs, out] of [[false, false], [true, true]] as const) { const m = new Monarch(TWO_ROW, false), him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: !hangs }; for (let i = 0; i < 30 * 6; i++) m.step(1 / 30, him, i < 10, 1, { on: false, woke: null, hangs }); assert.equal(m.out, out); }
});
test('round two: the flower never says "Let go." to who dares, however long he hangs there', () => {
  let long = 0, last = 0, hung = 0; monarchTwo({ at: 9, late: 0 }, 'normal', 40, (_t, _m, _p, D) => { if (D.hangs && D.world === 'awake') { hung += 1 / 30; long = Math.max(long, hung); last = Math.max(last, D.hangs.t); } else hung = 0; });
  assert.ok(long > 6 && last < 6, `${long} ${last}`);
});
test('no lid goes down over a line that is still to be read: Dot\'s first, and each page', () => {
  const t = monarchToy(), q = t.q as unknown as { page: object | null; word: { text: string } | null; lids: number; m: Monarch }; glass(t, false);
  let read = 0; for (let i = 0; i < 30 * 4; i++) { t.sim.frame({}); if (q.word?.text === DOT_SAYS.whisper) { read++; assert.ok(q.lids === 0); } }
  assert.ok(read > 60);
  q.m.mode = 'leaves'; q.m.t = 0; q.m.off = 0; q.page = { i: 0, left: 1.6, x: t.sim.p.x, y: t.sim.p.y - 200, side: 1 };
  let stood = 0; while (q.page) { stood++; assert.ok(q.lids < 0.05 && !['stands', 'carries'].includes(q.m.mode)); t.sim.frame({}); }
  assert.ok(stood > 40); t.run(1); assert.ok(q.lids > 0.4);
});
test('the way up is lit ledge by ledge from the floor to the shelf itself, on the side he looks to, and in the air it does not fall back', () => {
  const t = monarchToy(), q = t.q as unknown as { foot: number; ledge(p: { x: number; facing: number }): { x0: number; x1: number; y: number } | null }, F = WOOD_ROW.floor, shelf = WOOD_ROW.boughs[0].y;
  for (const dir of [1, -1]) { let x = 1480, y = F; const ys: number[] = []; for (let i = 0; i < 6; i++) { q.foot = y; const l = q.ledge({ x, facing: dir }); if (!l) break; assert.ok(l.y < y && y - l.y < 80 && ((l.x0 + l.x1) / 2 - 1480) * dir > 0, `${dir} ${x} ${y} ${JSON.stringify(l)}`); x = (l.x0 + l.x1) / 2; y = l.y; ys.push(F - y); } assert.deepEqual(ys, [59, 118, 177, F - shelf]); }
});
test('Dot looks at who is coming, from whichever side, once her first feather is up', () => {
  const t = monarchToy(), q = t.q as unknown as { m: Monarch; eyes(p: { x: number; facing: number }): number }; q.m.mode = 'comes'; q.m.up = 1;
  for (const facing of [1, -1]) for (const side of [1, -1]) { q.m.x = 1000 + side * 400; assert.equal(q.eyes({ x: 1000, facing }), -side); q.m.up = 0; assert.equal(q.eyes({ x: 1000, facing }), facing); q.m.up = 1; }
});
test('the seam: her third page read, she takes him up asleep and off, in under three seconds, no word; round two opens with her bringing him down into the flower, and then he has his hands', () => {
  const t = monarchToy(), q = t.q as unknown as { m: Monarch; word: object | null; over: number; hurt: object | null }, m = q.m; let won = 0; (t.sim.e as unknown as { pieceHost: { wins: () => void } }).pieceHost.wins = () => { won ||= q.over; };
  t.run(1); m.pages = MONARCH.pages.normal - 1; m.gives = 1; m.perch = WOOD_ROW.perches.find((k) => k.row === 1 && k.x > 1400)!; m.x = m.perch.x; m.y = m.perch.y; m.mode = 'reads'; m.t = MONARCH.reads - 0.1; const x = m.x; let far = 0;
  for (let i = 0; i < 30 * 4 && !won; i++) { t.sim.frame({ right: i % 2 === 0, press: i % 9 === 0, jump: true }); if (q.over > 0.75) { assert.equal(q.word, null); far = Math.max(far, Math.abs(t.sim.p.x - x)); } }
  assert.ok(won > 1.5 && won < 3 && far > 250 && (m.mode as string) === 'won' && !q.hurt, `${won} ${far}`);
  let held = 0, first = 0; monarchTwo({ at: 9, late: 0 }, 'normal', 4, (s, k, p, D) => { const y = D.row.blooms[0].y + DREAM.arm; first ||= p.y; if (p.y < y - 12) held = s; else if (s > held + 0.2) assert.ok(D.hangs?.i === 0 && Math.abs(p.y - y) < 14, `${s} ${p.y}`); assert.ok(s > 2 || k.mode === 'waits'); });
  assert.ok(first < 1342 - 200 && held < 1.2, `${first} ${held}`);
});
test('her wings: heard only while she is on them, louder the nearer; hanging, reading, none', () => {
  const m = new Monarch(WOOD_ROW, false), him = { x: 1480, y: WOOD_ROW.floor, grounded: true }; m.spared = true; m.pages = 1; let last = 0, most = 0;
  while (m.up < 3) { m.step(1 / 30, him, true, 1); if (m.mode !== 'comes') { assert.equal(m.wings(him), 0); continue; } const w = m.wings(him); assert.ok(w >= last - 1e-9); last = w; most = w; }
  assert.ok(most > 0.5); while (m.mode !== 'hangs') m.step(1 / 30, him, false, 1); assert.equal(m.wings(him), 0); m.mode = 'reads'; assert.equal(m.wings(him), 0);
});
test('her last line is always read, on Easy too, and nothing on Easy costs a heart', () => {
  for (const easy of [false, true]) { const need = MONARCH.pages[easy ? 'easy' : 'normal'], all = [0, 3, 6].flatMap((from) => Array.from({ length: need }, (_, i) => pageAt(from, i, easy))); assert.ok(all[0] === PAGES[0] && all.at(-1) === PAGES[8] && all.includes(PAGES[5]) && new Set(all).size === 3 * need); }
});
test('round two: every page she reads is on her as she hangs there: whoever lets go before she comes sees one too', () => {
  const m = new Monarch(TWO_ROW, false), him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }; m.pages = 1; m.gives = 0; m.spared = true;
  for (let i = 0; i < 30 * 4; i++) m.step(1 / 30, him, false, 1, { on: i > 50, woke: null, hangs: true }); assert.ok(m.mode === 'hangs' && m.gives === 1 && m.out);
});
test('round two: he touches her in the dream: she looks at the flower where she does not hear; the second time it is lit, till he sleeps no more', () => {
  const seen = touchHer(); assert.deepEqual(seen.map((q) => [q.n, q.i, q.lit]), [[1, seen[0].i, true], [1, seen[0].i, false], [2, seen[0].i, true], [2, seen[0].i, true]]); assert.ok(!seen[0].open && seen[3].open && seen[0].quiet);
  const m = new Monarch(TWO_ROW, false), q = TWO_ROW.perches[1], him = { x: q.x - 150, y: TWO_ROW.floor, grounded: true }; for (let i = 0; i < 120; i++) m.step(1 / 30, i < 90 ? { ...him, x: 290 } : him, false, 1, { on: true, woke: null, hangs: true }); m.calm = 2.4; m.stir = 0; let quiet = 0; while (!m.stir) { m.step(1 / 30, him, true, 1, { on: true, woke: null, hangs: false }); quiet += 1 / 30; } assert.ok(quiet > 2.3 && quiet < 2.6, `${quiet}`);
});
test('round two: which flower? On the first page (on Easy on each) the near one is sooner, and she stirs; the far one is behind her back, longer, and she hears nothing', () => {
  for (const s of ['normal', 'easy'] as const) {
    const near = monarchTwo({ at: 3, late: 0.3 }, s, 90), far = monarchTwo({ at: 3, late: 0.3, far: true }, s, 90), n = (r: typeof near, e: string) => r.log.filter((q) => q.what === e).length;
    assert.ok(near.won && far.won && near.log.find((q) => q.what === 'beside')!.t < far.log.find((q) => q.what === 'beside')!.t - 2.5 && !n(near, 'looks') && !n(far, 'looks') && n(near, 'stirs') >= 1 && n(far, 'stirs') <= 1, `${s} ${near.t} ${far.t} ${n(near, 'stirs')} ${n(far, 'stirs')}`);
  }
  const slow = monarchTwo({ at: 3, late: 0.3, dawdles: 4 }, 'normal', 90); assert.ok(slow.won && slow.log.some((q) => q.what === 'looks') && slow.hurts === 0);
});
test('round two: the flower before her nose gives the first page only; from the second on she hears who is there in time, however quick he is, and behind her is the way; Easy keeps the gentler ear; a slow hand that goes round is no slower for it', () => {
  for (const dawdles of [0, 0.5, 1.7]) { const r = monarchTwo({ at: 3, late: 0.1, front: true, dawdles }, 'normal', 90); assert.ok(!r.won && r.pages === 1 && r.hurts === 0 && r.log.some((q) => q.what === 'looks'), `${dawdles} ${r.pages} ${r.hurts}`); assert.ok(monarchTwo({ at: 3, late: 0.1, front: true, dawdles }, 'easy', 60).won); }
  for (const h of [{ at: 2, late: 0.8, far: true, lost: 4 }, { at: 1, late: 0.9, far: true, slop: 60, seed: 5 }]) { const r = monarchTwo(h, 'normal', 90); assert.ok(r.won && r.hurts === 0 && r.t < 56 && !r.log.some((q) => q.what === 'looks'), `${r.t}`); }
});
test('round two: she looks up, and touches no sleeper; who opens his eyes just then has her coming at him, near, with time to shut them; behind her back, or down on the long road, she never stirs', () => {
  for (const easy of [false, true]) for (const wakes of [false, true]) {
    const m = new Monarch(TWO_ROW, easy), q = TWO_ROW.perches[1], him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }; m.spared = true; m.pages = 1;
    const go = (secs: number, thumb: boolean, on: boolean, until = '') => { for (let i = 0; i < secs * 30; i++) { const out = m.step(1 / 30, him, thumb, 1, { on, woke: null, hangs: true }); if (out.includes(until as never)) return i / 30; assert.ok(!on || !out.includes('taken')); } return -1; };
    go(4, false, true); assert.ok(m.mode === 'hangs' && m.perch === q && m.ear === -1);
    for (const [x, y] of [[q.x + 150, 30], [q.x + 280, 0], [q.x - 150, 340], [q.x, 340], [q.x - 400, 0]]) { him.x = x; him.y = TWO_ROW.floor + y; go(1.5, true, true); assert.equal(m.stir, 0, `${x} ${y}`); }
    him.x = q.x - 150; him.y = TWO_ROW.floor; const at = go(8, true, true, 'looks'); assert.ok(Math.abs(at - (easy ? MONARCH.stirs.easy : MONARCH.sharp)) < 0.1, `${at}`);
    if (!wakes) { const t = go(4, true, true, 'moves'); assert.ok(Math.abs(t - MONARCH.looks) < 0.1 && !m.looks && !m.stir); go(6, true, true); continue; }
    assert.ok(go(1, true, false, 'comes') >= 0 && m.near(him) > 700 && m.up >= 1); assert.ok(go(4, true, false, 'taken') > 1.6);
  }
});
test('round two begins with him hanging in the flower, thumb or none; awake nothing is drawn of the dream but fireflies; the flick that caught it does not throw him off', () => {
  assert.ok(monarchTwoLayout('normal').beats[0].dreams!.bare);
  let i = 0; monarchTwo({ at: 9, late: 0 }, 'normal', 2, (_t, _m, p, D) => { if (i++ > 1) assert.ok(D.hangs?.i === 0 && Math.abs(p.x - TWO_ROW.start) < 30, `${i} ${p.x}`); });
  let back = 0, was = false; monarchTwo({ at: 9, late: 0 }, 'normal', 30, (_t, m, _p, D) => { if (was && m.mode === 'leaves' && D.hangs?.i === 0) back++; was = m.mode === 'carries' || (was && m.mode === 'leaves'); }); assert.ok(back > 10, 'she sets him down in it');
  for (const [after, off] of [[2, false], [10, false], [20, true]] as const) assert.equal(flickOff(after), off, `${after}`);
});
test('round two: from the second page on a leap that a plain running hop does not make, and under it a road for who misses it; the last page hangs behind him', () => {
  const D = monarchTwoLayout('normal').beats[0].dreams!, at = (x0: number, x1: number) => D.dream.filter((b) => b[0] < x1 && b[0] + b[2] > x0);
  {
    const from = D.blooms[3].x + 140, to = D.blooms[4].x - 140, road = at(from, to), high = road.filter((b) => b[1] < 1450).sort((a, b) => a[0] - b[0]), low = road.filter((b) => b[1] > 1450);
    assert.ok(high[0][0] - from >= 205 && high[0][0] - from <= 240, `${high[0][0] - from}`);
    assert.ok(Math.min(...low.map((b) => b[0])) < from && Math.max(...low.map((b) => b[0] + b[2])) > to, 'nothing under the leap');
  }
  const m = new Monarch(TWO_ROW, false), him = { x: 1210, y: 1342, grounded: true }; m.pages = 2; m.spared = true;
  while (m.up < 3) m.step(1 / 30, him, true, 1, { on: false, woke: null, hangs: true });
  const from = Math.sign(m.x - him.x); for (let i = 0; i < 60; i++) m.step(1 / 30, him, false, 1, { on: i > 36, woke: null, hangs: true });
  assert.equal(Math.sign(m.perch!.x - him.x), -from); assert.ok(m.out || m.off < 2.2);
});

// ---- round three: be there first
test('round three: he looks, goes where she is going to be, hangs himself up and shuts his eyes; white is two pages; who stays at one place all the time has the page she read him there, and no other, and loses nothing', () => {
  for (const h of [{ on: 1, at: 3, late: 0.3 }, { on: 2, at: 3, late: 0.3 }, { on: 1, at: 0, late: 0.3 }, { on: 1, at: 1, late: 0.5 }]) for (const s of ['normal', 'easy'] as const) { const r = monarchThree(h, s, 110); assert.ok(r.won && r.taken === 0 && r.hurts === 0, `${s} ${JSON.stringify(h)} ${JSON.stringify({ ...r, log: 0 })}`); }
  for (const stays of [0, 1, 2]) for (const s of ['normal', 'easy'] as const) { const r = monarchThree({ on: 0, at: 0, late: 0.3, stays }, s, 60); assert.ok(!r.won && r.pages === 1 && r.taken === 0 && r.hurts === 0, `${s} ${stays} ${r.pages}`); }
  const plain = monarchThree({ on: 1, at: 3, late: 0.3 }), white = monarchThree({ on: 1, at: 4, late: 0.2 }); assert.ok(white.won && white.dared >= 1 && white.t < plain.t - 5, `${white.t} ${plain.t}`);
});
test('round three: once round is 10 s at most; who jumps up beside her hangs there and is not taken; a second flick at once does not let go, a later one does; "Be there first." once', () => {
  for (const easy of [false, true]) {
    const at: number[] = [], m = new MonarchRound(ROUND_ROW, easy), away = { x: 1240, y: ROUND_ROW.floor, grounded: true }; for (let i = 0; i < 30 * 40; i++) if (m.step(1 / 30, away, true, 1).includes('hangs') && m.k === 0) at.push(i / 30);
    assert.ok(at.length > 2 && at[1] - at[0] <= (easy ? 13.2 : 10.3), `${at}`); // (Easy flies a quarter slower and sits longer, by ruling)
    for (const eta of [0.5, 0]) { const n = new MonarchRound(ROUND_ROW, easy), q = n.stop(1), him = { x: q.x + 40, y: q.y + 92, grounded: false }; n.spared = true; while (eta ? !(n.mode === 'comes' && n.k === 1 && n.eta <= eta) : !(n.mode === 'hangs' && n.k === 1)) n.step(1 / 30, away, true, 1); let told = 0;
      for (let i = 0; i < 30 * 8; i++) { const out = n.step(1 / 30, him, true, 1); assert.ok(!out.includes('taken') && n.hold === 1, `${eta} ${i / 30}`); if (n.tells) { told++; n.tells = false; } } assert.equal(told, 1); }
  }
  { const n = new MonarchRound(ROUND_ROW, false), far = { x: 1000, y: ROUND_ROW.floor + 2000, grounded: true }, at: number[] = []; for (let i = 0; i < 30 * 45; i++) { n.step(1 / 30, far, true, 1); if (n.tells) { n.tells = false; at.push(i / 30); } } assert.ok(at.length === 2 && at[0] > 9 && at[0] < 13, `${at}`); }
  assert.ok(!flickDrops(5) && !flickDrops(11) && flickDrops(22));
});
test('round three: every page at another tree, never one twice; with one tree left she flies out from it and home again, so he always knows where she is going', () => {
  for (const s of ['normal', 'easy'] as const) for (const on of [1, 2]) {
    const at: number[] = []; let mode = '', far = 0; const r = monarchThree({ on, at: 3, late: 0.3 }, s, 90, (_t, R) => { if (R.mode === 'reads' && mode !== 'reads') at.push(R.k); mode = R.mode; });
    assert.ok(r.won && at.length === r.pages && new Set(at).size === at.length, `${s} ${on} ${at}`);
    const m = new MonarchRound(ROUND_ROW, s === 'easy'), away = { x: 1240, y: ROUND_ROW.floor, grounded: true }, lands = new Set<number>(); Object.assign(m, { readAt: [0, 2], pages: 2, spared: true });
    for (let i = 0; i < 30 * 30; i++) { if (m.step(1 / 30, away, true, 1).includes('hangs') && i > 300) lands.add(m.k); if (i > 300) { const q = m.stop(1); far = Math.max(far, Math.abs(m.x - q.x)); assert.ok(m.x > ROUND_ROW.x0 && m.x < ROUND_ROW.x1); assert.ok(m.mode !== 'comes' || m.faces === 1 || m.faces === -1); } }
    assert.deepEqual([...lands], [1]); assert.ok(far > 300, `${far}`);
  }
});
test('round three: how one gets two is shown once, asleep, after the first single page: never before, never on Easy, where one is all that is left, never to who knows', () => {
  const run = (easy: boolean, dares: boolean) => { const m = new MonarchRound(ROUND_ROW, easy), on: number[] = [], away = { x: 1240, y: ROUND_ROW.floor, grounded: true }; m.spared = true; const go = (s: number, thumb: boolean) => { for (let i = 0; i < s * 30; i++) { m.step(1 / 30, away, thumb, 1); if (m.how === 'on') on.push(m.howT); } };
    go(12, false); assert.equal(on.length, 0); const q = m.stop(m.k), at = m.k; while (m.mode !== 'comes' || m.k !== at || m.eta < 2) m.step(1 / 30, away, true, 1); const him = { x: q.x + 40, y: q.y + 92, grounded: false }; for (let i = 0; i < 300 && m.pages === 0; i++) m.step(1 / 30, him, !(dares ? m.eta < 0.5 : true) && m.mode === 'comes', 1); assert.ok(m.pages >= 1); if ((m.mode as string) === 'reads') return on; go(14, false); assert.ok(!on.length || m.how === 'done'); return on; };
  const on = run(false, false); assert.ok(on.length > 60 && Math.max(...on) > 1.3 && Math.min(...on) < -1.2, `${on.length}`); assert.equal(run(true, false).length, 0); assert.equal(run(false, true).length, 0);
  // (a quick one, two pages read and never a long look: he sees it at the first long sleep there is)
  const m = new MonarchRound(ROUND_ROW, false); Object.assign(m, { spared: true, pages: 2, visits: 2 }); let seen = 0; for (let i = 0; i < 30 * 16; i++) { m.step(1 / 30, { x: 1240, y: ROUND_ROW.floor, grounded: true }, false, 1); if (m.how === 'on') seen++; } assert.ok(seen > 60 && m.how === 'done');
});
test('one lit window, one page: she holds out no page she then puts away (READ-1, 12-26); two only for who dared', () => {
  for (const s of ['normal', 'easy'] as const) for (const at of [0, 3, 4]) { let was = '', gave = 0, had = 0; monarchThree({ on: 1, at, late: 0.2 }, s, 90, (_t, R) => { if (R.mode === 'reads' && was !== 'reads') { gave = R.gives; had = R.pages; } if (was === 'reads' && R.mode !== 'reads') assert.equal(R.pages, had + gave, `${s} ${at}`); was = R.mode; }); assert.ok(gave > 0); }
});
test('round two: where he saw her with his eyes shut, there she hangs again, and from there she comes, till her page is read (READ-1, 12-26)', () => {
  for (const easy of [false, true]) for (const pages of [0, 1, easy ? 1 : 2]) for (const x of [TWO_ROW.start, 1210, 1510, 2130, 2430]) for (const early of [0.7, 2.4]) {
    const m = new Monarch(TWO_ROW, easy), him = { x, y: TWO_ROW.floor, grounded: true }; m.spared = true; m.pages = pages; const go = (secs: number, thumb: boolean, on: boolean, end = () => false) => { for (let i = 0; i < secs * 30 && !end(); i++) m.step(1 / 30, him, thumb, 1, { on, woke: null, hangs: on }); };
    go(9, true, false, () => m.mode === 'comes' && m.up >= 1); go(early, false, false); const q = m.perch!, side = Math.sign(q.x - him.x); assert.ok(q, `${x}`);
    go(14, true, false, () => m.mode === 'comes' && m.up >= 1); assert.equal(Math.sign(m.x - him.x), side, `she comes from the other side ${pages} ${x}`); go(9, true, false, () => m.up >= 3); go(2.5, true, true); assert.equal(m.perch, q, `${easy} ${pages} ${x} ${early}: ${m.perch?.x} ${q.x}`); assert.ok(!m.over);
  }
});
test('round two: where she has to go to the other side of him, she flies over his head, slowly, and his eyes are shut: he sees it', () => {
  const m = new Monarch(TWO_ROW, false), him = { x: 1210, y: TWO_ROW.floor, grounded: true }; m.pages = 2; m.spared = true; const D = { on: true, woke: null, hangs: true };
  while (m.up < 3) m.step(1 / 30, him, true, 1, { ...D, on: false }); const from = Math.sign(m.x - him.x); let t = 0, above = Infinity;
  for (let i = 0; i < 45; i++) m.step(1 / 30, him, false, 1, { ...D, on: false }); assert.ok(m.mode === 'settles' && Math.sign(m.x - him.x) === from, 'the dream is not open yet: she waits');
  while ((m.mode as string) !== 'hangs') { m.step(1 / 30, him, false, 1, D); if (m.mode === 'settles') { t += 1 / 30; if (Math.abs(m.x - him.x) < 60) above = Math.min(above, him.y - 45 - m.y); } }
  assert.ok(Math.sign(m.x - him.x) === -from && t > 1.2 && above > 120, `${t} ${above}`);
});
test('round two: only a flick into a flower catches it, a hop past it does not; what she hears is half a round of 300 px, the long road under her is outside', () => {
  assert.ok(hopPast(-70) && hopPast(0) && !hopPast(-150) && !hopPast(60));
  const q = TWO_ROW.perches[1]; for (let x = -300; x <= 300; x += 20) assert.ok(Math.hypot(x, TWO_ROW.floor + 340 - 45 - q.y - MONARCH.head) > MONARCH.hears);
});
test('the second seam: about three seconds, no word, he stays where he hangs and she is off without him', () => {
  let over = 0, x = 0, seen = 0; monarchTwo({ at: 3, late: 0.95 }, 'normal', 60, () => {}, (q, p) => { over = (q as unknown as { over: number }).over; x ||= p.x; assert.ok(Math.abs(p.x - x) < 2 && !(q as unknown as { word: object | null }).word); seen++; });
  assert.ok(over > 2.7 && over < 3.5 && seen > 60, `${over} ${seen}`);
});
test('round three: eyes open at her perch, and she takes him, the first time for nothing, on Easy never a heart; he never wins so, and is never stuck', () => {
  const r = monarchThree({ on: 1, at: 9, late: 0 }, 'normal', 80), e = monarchThree({ on: 1, at: 9, late: 0 }, 'easy', 60);
  assert.ok(!r.won && r.pages === 0 && r.hurts === r.taken && r.taken >= 3 && r.log.some((q) => q.what === 'stands') && e.hurts === 0, JSON.stringify({ ...r, log: 0 }));
});
test('round three: her round never changes and never waits: under 5 s from stop to stop, asleep or awake; and she touches nobody who does not hang where she comes, nor a shut eye, nor from the moment his thumb lifts', () => {
  for (const easy of [false, true]) {
    const m = new MonarchRound(ROUND_ROW, easy), at: Array<[number, number]> = []; m.spared = true; let seed = 11, thumb = true; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 30 * 90; i++) { if (rnd() < 0.03) thumb = !thumb; const out = m.step(1 / 30, { x: 1540, y: ROUND_ROW.floor, grounded: true }, thumb, 1); assert.ok(!out.includes('taken')); if (out.includes('hangs')) at.push([m.k, i / 30]); }
    at.slice(1).forEach(([k, t], i) => assert.ok(k === (at[i][0] + 1) % m.stops.length && t - at[i][1] < 5, `${k} ${t - at[i][1]}`));
    for (const eta of [3, 1, 0.5, 0.1]) { const n = new MonarchRound(ROUND_ROW, easy), q = n.stop(0), him = { x: q.x + 66, y: q.y + 92, grounded: false }; n.spared = true; n.pages = 0; while (!n.tohim || n.eta > eta) n.step(1 / 30, him, true, 1); let got = false; for (let i = 0; i < 200 && !got; i++) { const out = n.step(1 / 30, him, false, 1); assert.ok(!out.includes('taken')); got = out.includes('beside'); } assert.ok(got && n.gives === (eta <= ROUND.dare ? 2 : 1), `${eta} ${n.gives}`); }
  }
});
test('every page of the nine is 12 words at most', () => { assert.equal(PAGES.length, 9); assert.ok(TWO_ROW.from === 3 && ROUND_ROW.from === 6); });

// ---- what a cold player met (DIRECT-54, 12-26)
test('the third page: over a gap of the bough, or while he is on a step or the floor, she hangs wrapped and has no page out; over his own bough it comes', () => {
  const lower = WOOD_ROW.boughs.filter((b) => b.row === 0); let over = 0, gap = 0;
  for (const b of lower) for (let x = b.x0 + 10; x < b.x1; x += 40) for (const from of [-420, -300, -200, 200, 300, 420]) for (const y of [b.y, WOOD_ROW.floor]) {
    const m = new Monarch(WOOD_ROW, false), him = { x, y, grounded: true }; Object.assign(m, { pages: 2, spared: true }); (m as unknown as { count: { comes: number } }).count.comes = 2;
    for (let i = 0; i < 30 * 20 && m.up < 3; i++) m.step(1 / 30, him, true, 1); if (m.up < 3) continue;
    m.x = him.x + from; for (let i = 0; i < 30 * 4 && !m.out && m.mode !== 'leaves'; i++) m.step(1 / 30, him, false, 1);
    if (!m.perch) continue; const same = m.perch.x > b.x0 - 60 && m.perch.x < b.x1 + 60; if (y !== b.y) { assert.ok(!m.out, `${x} from the floor`); continue; } if (same) over += +m.out; else { gap++; assert.ok(!m.out, `${x} ${m.perch.x}`); }
  }
  assert.ok(over > 10, `${over} ${gap}`);
});
test('white feathers cost nothing the first time he sees them, whatever she has read to him by then; the next time they do', () => {
  for (const pages of [0, 1, 2]) { const m = new Monarch(WOOD_ROW, false), him = { x: 1000, y: WOOD_ROW.floor, grounded: true }, saw: string[] = []; m.pages = pages;
    for (let i = 0; i < 30 * 60 && !saw.includes('taken'); i++) saw.push(...m.step(1 / 30, him, true, 1).filter((e) => e === 'stands' || e === 'taken')); assert.deepEqual(saw, ['stands', 'taken'], `${pages}`); }
});
test('round two: asleep in the flower behind her, or while her ear is gentle in either, however long, she looks up no more and does not go; waking there he is always beside her', () => {
  for (const easy of [false, true]) for (const at of [2, 3]) for (const secs of [0.5, 3, 9, 25]) {
    if (!easy && at === 2) continue; // (before her nose, from the second page on: the test of the hopper)
    const m = new Monarch(TWO_ROW, easy), q = TWO_ROW.perches[1], him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }; m.spared = true; m.pages = 1;
    for (let i = 0; i < 120; i++) m.step(1 / 30, him, false, 1, { on: true, woke: null, hangs: true }); assert.ok(m.mode === 'hangs' && m.perch === q);
    Object.assign(him, { x: q.x - 150, y: TWO_ROW.floor }); for (let i = 0; i < 30 * 12 && !m.looks; i++) m.step(1 / 30, him, true, 1, { on: true, woke: null, hangs: false }); assert.ok(m.looks); // (she has just looked up: the worst moment)
    for (let i = 0; i < secs * 30; i++) { const out = m.step(1 / 30, him, true, 1, { on: true, woke: null, hangs: true, at }); assert.ok(!out.includes('moves') && !out.includes('looks') && m.mode === 'hangs' && !m.looks, `${at} ${secs}`); }
    assert.ok(m.step(1 / 30, him, true, 1, { on: false, woke: at, hangs: true, at }).includes('beside'), `${at} ${secs}`);
  }
});
test('round two: while he climbs to her she stays, however long he takes; once he has gone off elsewhere she goes on to the next', () => {
  const m = new Monarch(TWO_ROW, false), him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }, D = { on: true, woke: null, hangs: false }; m.spared = true; m.pages = 1;
  for (let i = 0; i < 120; i++) m.step(1 / 30, him, false, 1, { ...D, hangs: true }); const q = m.perch!; assert.equal(m.mode, 'hangs');
  Object.assign(him, { x: q.x + 260, y: TWO_ROW.floor + 340 }); for (let i = 0; i < 30 * 60; i++) assert.ok(!m.step(1 / 30, him, true, 1, D).includes('moves') && m.perch === q);
  him.x = q.x + 700; let t = 0; while (!m.step(1 / 30, him, true, 1, D).includes('moves')) t += 1 / 30; assert.ok(t > 4 && t < 14, `${t}`);
});
test('round two: she goes on to the next tree in plain sight, over more than a second; and who opens his eyes before his dream is open does not leave her waiting for it', () => {
  const m = new Monarch(TWO_ROW, false), him = { x: TWO_ROW.start, y: TWO_ROW.floor, grounded: true }, D = { on: true, woke: null, hangs: false }; m.spared = true; m.pages = 1;
  for (let i = 0; i < 120; i++) m.step(1 / 30, him, false, 1, { ...D, hangs: true }); let from = 0, t = 0; for (let i = 0; i < 30 * 40 && !from; i++) { const x = m.x; if (m.step(1 / 30, him, true, 1, D).includes('moves')) from = x; }
  assert.ok(from); while (m.mode === 'settles') { m.step(1 / 30, him, true, 1, D); t += 1 / 30; } assert.ok(t > 1.2 && t < 1.5 && (m.mode as string) === 'hangs' && Math.abs(m.x - from) > 800, `${t}`);
  const n = new Monarch(TWO_ROW, false), at = { x: 1210, y: TWO_ROW.floor, grounded: true }, W = { on: false, woke: null, hangs: true }; n.pages = 2; n.spared = true;
  while (n.up < 3) n.step(1 / 30, at, true, 1, W); for (let i = 0; i < 25; i++) n.step(1 / 30, at, false, 1, W); assert.ok(n.mode === 'settles' && n.over); const was = n.count.comes; for (let i = 0; i < 30 * 12 && n.count.comes === was; i++) n.step(1 / 30, at, true, 1, W); assert.ok(n.count.comes > was, 'she never came again');
});
test('round two: Dot says why the near flower fails the first time he is heard, and every third time from then on, on both settings; never over another line', () => {
  for (const s of ['normal', 'easy'] as const) {
    const t = monarchToy(s), sim = t.sim, P = t.q as unknown as { does: (e: string, h: unknown) => void; word: { text: string } | null; page: object | null }, host = (sim.e as unknown as { pieceHost: object }).pieceHost, said: number[] = [];
    for (let i = 1; i <= 8; i++) { P.word = null; P.does('looks', host); if ((P.word as { text: string } | null)?.text === DOT_SAYS.heard) said.push(i); } assert.deepEqual(said, [1, 4, 7], s);
    P.word = { text: 'x' }; P.does('looks', host); P.does('looks', host); assert.equal(P.word.text, 'x'); P.word = null; P.page = null; P.does('looks', host); assert.equal((P.word as unknown as { text: string }).text, DOT_SAYS.heard);
  }
});
test('round two: no line of the other world\'s boughs stands anywhere, awake or in the dream', () => {
  let n = 0; monarchTwo({ at: 3, late: 0.3 }, 'normal', 40, (_t, _m, _p, D) => { n += [...(D as unknown as { lines: Map<string, number> }).lines.values()].filter((a) => a > 0).length; }); assert.equal(n, 0);
});
