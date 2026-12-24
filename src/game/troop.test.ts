/** 8-3's monkeys in gray (ENG-W5E; troop.ts, babies.ts, direct/troopHarness.ts): every throw on the way has its moment, no later than the lead's 1.5 s, and his turn can be won from every mother */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { beatOf, chainThrow, nearHer } from './chain.ts';
import { TROOP, flown, moments, onward, whirlAt, type MonkeyRow } from './troop.ts';
import { MOTHERS, babyThrow, comesTo } from './babies.ts';
import { TROOP_TOY, troopPartLayout, troopWholeLayout } from './direct/troopHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { TroopPiece } from './pieces/troopPiece.ts';

const rows = troopWholeLayout('normal').beats[0].troop!.monkeys, awake: MonkeyRow[] = rows.map((m) => ({ ...m, dozes: undefined }));
const holds = awake.map((m, i) => ({ m, i })).filter(({ m }) => !m.sits && !m.asleep && !m.back && !m.chain);

test('from every pair of hands there is a moment to let go, long enough for a thumb, and it comes round in time', () => {
  assert.ok(TROOP.T <= 1.5, 'a longer wait is a fault (w8-picks.md)');
  for (const { i } of holds) {
    const on = onward(awake, i).filter((k) => !awake[k].back), best = Math.max(...[0, 1].flatMap((lean) => moments(awake, i, lean).filter(([w]) => on.includes(w)).map(([, a, b]) => b - a)));
    // (under the other troop's hands it is short, and a flick before it is kept: TROOP.keeps)
    assert.ok(best >= (onward(awake, i).some((k) => awake[k].back) ? 0.14 : 0.27), `monkey ${i + 1}: ${best.toFixed(2)} s`);
  }
});

test('where one is asleep, a plain swing reaches nobody he may go to: he has to lean', () => {
  const asks = holds.filter(({ i }) => awake[i + 1]?.asleep);
  assert.equal(asks.length, 1);
  for (const { i } of asks) {
    assert.ok(!moments(awake, i, 0).some(([w]) => onward(awake, i).includes(w)), `monkey ${i + 1} plain`);
    assert.ok(moments(awake, i, 1).some(([w, a, b]) => onward(awake, i).includes(w) && b - a > 0.25), `monkey ${i + 1} leaned`);
  }
});

test('the wave: thrown on the way he came in, he goes once round over the bough, and his moment is there within the second and a half', () => {
  const wave = holds.filter(({ m, i }) => !m.first && i > 0 && onward(awake, i).some((k) => !awake[k].sits && awake[k].x - m.x > 300));
  assert.equal(wave.length, 3);
  for (const { i } of wave) assert.ok(TROOP.whirl + moments(awake, i, 0).find(([w]) => w === i + 1)![1] <= 1, `monkey ${i + 1}`);
  // (it goes in as fast as it comes out, and once round)
  const w = (Math.PI * 2) / TROOP.T, e = 1e-4;
  assert.ok(Math.abs(whirlAt(1, w) - Math.PI * 2) < 1e-9);
  assert.ok(Math.abs(whirlAt(e, w) / (e * TROOP.whirl) - TROOP.wide[0] * w) < 0.05);
});

test('the pale ones get everybody once, however low and early he goes, and throw him back; the next low one goes under', () => {
  const r = chairToy(TROOP_TOY, (s) => troopPartLayout(s, 3), 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece;
  // (a tenth of a second after the hands go up, every time)
  let asked = NaN;
  for (let f = 0; f < 900 && !t.log.some((q) => q.what === 'down'); f++) {
    if (t.by < 0 || t.next < 0) asked = NaN; else if (Number.isNaN(asked)) asked = r.t;
    r.frame(t.by < 0 && !t.fly ? { right: true } : { press: Math.abs(r.t - asked - 0.1) < 0.02 });
  }
  assert.deepEqual(t.log.filter((q) => q.what !== 'asks').map((q) => `${q.what} ${q.who + 1}`), ['catch 12', 'throw 12', 'catch 13', 'throw 13', 'catch 14', 'back 14', 'catch 13', 'throw 13', 'down 13']);
});

test('his turn: the low mothers by a plain throw, the high ones only by a leaned one', () => {
  const row = { x: 0, y: 0, floor: 300, count: 12, home: 900 }, to = (lean: number) => new Set(Array.from({ length: 150 }, (_, k) => comesTo(row, babyThrow(row, (k / 150) * Math.PI * 2, lean)).by).filter((q) => q >= 0));
  assert.equal(MOTHERS.length, 4);
  assert.deepEqual([...to(0)].sort(), [0, 1]);
  assert.ok(to(1).has(2) && to(1).has(3));
});

test('in the engine: he is scooped up, a flick a little too soon is kept for the moment, and one too late is not', () => {
  const play = (when: (t: TroopPiece, held: number) => boolean) => {
    const r = chairToy(TROOP_TOY, troopWholeLayout, 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece;
    let at = -1, done = false;
    for (let f = 0; f < 300 && t.log.filter((q) => q.what === 'catch' || q.what === 'down' || q.what === 'miss').length < 2; f++) {
      if (t.by === 0 && at < 0) at = r.t;
      const press = t.by === 0 && !done && when(t, r.t - at);
      if (press) done = true;
      r.frame(t.by < 0 && !t.fly ? { right: true } : { press });
    }
    return t.log.filter((q) => q.what !== 'asks').map((q) => `${q.what} ${q.who + 1}`).join(', ');
  };
  // (it asks TROOP.sees before the moment: flicked a tenth of a second after, as fast as anybody can, it still waits for the moment)
  let asked = NaN;
  assert.equal(play((t, held) => { if (t.next === 1 && Number.isNaN(asked)) asked = held; return held > asked + 0.1; }), 'catch 1, throw 1, catch 2');
  // (long after the swing has turned: he goes where he goes)
  assert.match(play((_t, held) => held > 1.45), /^catch 1, throw 1, (down|miss) 1$/);
});

test('the chain: from each who is on, there is time to grab the next as he comes past her, and the whole of it, let go at once, comes down on the far bough', () => {
  for (const m of rows) if (m.chain) {
    m.chain.joins.forEach((_, k) => { let n = 0; for (let s = 0; s < 1; s += 0.01) if (nearHer(m.chain!, k, s * Math.PI * 2)) n++; assert.ok((n / 100) * beatOf(k + 1) > 0.42, `number ${k + 2}: ${((n / 100) * beatOf(k + 1)).toFixed(2)} s`); });
    const i = rows.indexOf(m), T = beatOf(m.chain.joins.length + 1); let n = 0;
    for (let s = 0; s < 1; s += 0.01) if (onward(rows, i).includes(flown(rows, i, chainThrow(m, m.chain, s * Math.PI * 2), 0, 4.5).by)) n++;
    assert.ok((n / 100) * T > 0.3, `${m.chain.all ? 'all of it' : 'him'}: ${((n / 100) * T).toFixed(2)} s`);
  }
  assert.equal(rows.filter((m) => m.chain).length, 2);
});
