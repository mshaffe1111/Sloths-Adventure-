// THE WANT KIT's step (ENG-39A; wants/core.ts): the tell loop, each calm test over his state, the cheap not-that (one bump a try),
// Dot's point after the setting's count, and the calm that stays. RED on db2b3351a (the module was not there), GREEN after.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkWant, newWant, stepWant, type WantScene } from './wants/core.ts';
import { FRUIT_BAT, JAGUAR_CUB, WANT_KINDS } from './wants/kinds.ts';
import type { WantDef, WantHero, WantRow, WantState } from './wants/types.ts';

const DT = 1 / 30;
const hero = (o: Partial<WantHero> = {}): WantHero => ({ x: 0, y: 700, vx: 0, vy: 0, grounded: true, still: false, hanging: false, ...o });
const BAT: WantRow = { id: 'bat', kind: 'fruitBat', x: 1000, floor: 700, hook: { x0: 860, x1: 940, up: 160 } };
const CUB: WantRow = { id: 'cub', kind: 'jaguarCub', x: 2000, floor: 500, seat: { x0: 2090, x1: 2180, y: 500 } };
/** run `secs` of steps with the same scene; every event seen */
function run(def: WantDef, row: WantRow, s: WantState, secs: number, sc: Omit<WantScene, 'dt'>) {
  const seen = { tell: 0, notThat: 0, point: 0, progress: 0, calmed: 0 };
  for (let i = 0; i < Math.round(secs / DT); i++) {
    const ev = stepWant(def, row, s, { dt: DT, ...sc });
    for (const k of Object.keys(seen) as Array<keyof typeof seen>) if (ev[k]) seen[k]++;
  }
  return seen;
}
const hanging = hero({ x: 900, y: 700 - 160 + 86, grounded: false, hanging: true, still: true });

test('every want kind is fair (checkWant), and a planted bad kind is caught', () => {
  for (const d of Object.values(WANT_KINDS)) assert.deepEqual(checkWant(d), [], d.kind);
  const bad: WantDef = { ...JAGUAR_CUB, body: undefined, test: { kind: 'endured', rounds: { normal: 2, easy: 3 }, sit: { r: 0, seconds: 1 } }, dotAfter: { normal: 1, easy: 2 } };
  const got = checkWant(bad);
  // (five: no body for an endure, its walk after the calm with no body, rounds more on Easy, no sit reach, Dot later on Easy)
  assert.equal(got.length, 5, got.join('; '));
});

test('the tell loop: it shows its want every `every` s for `seconds` s, again and again', () => {
  const s = newWant(BAT);
  const seen = run(FRUIT_BAT, BAT, s, FRUIT_BAT.tell.every * 3 + 0.5, { easy: false, hero: hero() });
  assert.ok(seen.tell >= 2, `tells: ${seen.tell}`);
  assert.equal(seen.calmed, 0);
});

test('hangNear: hung still on its hook for 2 s calms it; letting go starts the count again; hanging off the hook does nothing', () => {
  const s = newWant(BAT);
  run(FRUIT_BAT, BAT, s, 1.5, { easy: false, hero: hanging });
  assert.equal(s.phase === 'calm', false);
  run(FRUIT_BAT, BAT, s, DT, { easy: false, hero: hero({ x: 900 }) });
  assert.equal(s.held, 0, 'letting go resets the count');
  run(FRUIT_BAT, BAT, s, 1.9, { easy: false, hero: hanging });
  assert.notEqual(s.phase, 'calm');
  const seen = run(FRUIT_BAT, BAT, s, 0.2, { easy: false, hero: hanging });
  assert.equal(s.phase, 'calm');
  assert.equal(seen.calmed, 1);
  // (creeping along it is not still: no count)
  const t = newWant(BAT);
  run(FRUIT_BAT, BAT, t, 3, { easy: false, hero: { ...hanging, still: false } });
  assert.notEqual(t.phase, 'calm');
  const u = newWant(BAT);
  run(FRUIT_BAT, BAT, u, 3, { easy: false, hero: { ...hanging, x: 1100 } });
  assert.notEqual(u.phase, 'calm', 'hanging somewhere else is not company');
});

test('the not-that: a wrong try held for a while is ONE try; Dot points after 2 on Normal, after 1 on Easy, once', () => {
  for (const easy of [false, true]) {
    const s = newWant(BAT);
    let seen = run(FRUIT_BAT, BAT, s, 0.5, { easy, hero: hero(), wrong: 'touch' });
    assert.equal(seen.notThat, 1, 'one bump a try');
    assert.equal(seen.point, easy ? 1 : 0);
    run(FRUIT_BAT, BAT, s, 1, { easy, hero: hero() });
    seen = run(FRUIT_BAT, BAT, s, 2, { easy, hero: hero(), wrong: 'punch' });
    assert.equal(s.wrong, 1 + seen.notThat);
    assert.equal(s.pointed, true);
    assert.equal(seen.point, easy ? 0 : 1, 'Dot points once');
  }
  // (a wrong try the kind does not list is no try: the cub minds only a punch)
  const c = newWant(CUB);
  assert.equal(run(JAGUAR_CUB, CUB, c, 1, { easy: false, hero: hero(), wrong: 'touch' }).notThat, 0);
});

test('endured: a sit with no drop since is no round; a drop then a still sit beside it 1 s is; 4 rounds on Normal, 3 on Easy; the ring by quarters', () => {
  const sit = hero({ x: 2120, y: 500, still: true });
  for (const easy of [false, true]) {
    const s = newWant(CUB);
    run(JAGUAR_CUB, CUB, s, 3, { easy, hero: sit, acts: 0 });
    assert.equal(s.rounds, 0, 'no drop yet: sitting is not enduring');
    let progress = 0;
    const need = easy ? 3 : 4;
    for (let n = 1; n <= need; n++) {
      // (sitting moving about is no sit; off the seat is no sit)
      run(JAGUAR_CUB, CUB, s, 2, { easy, hero: { ...sit, still: false }, acts: n });
      run(JAGUAR_CUB, CUB, s, 2, { easy, hero: { ...sit, x: 2300 }, acts: n });
      assert.equal(s.rounds, n - 1);
      const seen = run(JAGUAR_CUB, CUB, s, 1.1, { easy, hero: sit, acts: n });
      progress += seen.progress;
      assert.equal(s.rounds, n, `round ${n}`);
      if (n < need) assert.notEqual(s.phase, 'calm');
    }
    assert.equal(s.phase, 'calm');
    // (Normal's four quarters: three shown as progress, the fourth is the calm itself)
    assert.equal(progress, easy ? 2 : 3);
  }
});

test('delivered and ledHome: calmed the step the thing it wants has happened; calm is for good', () => {
  const pang: WantDef = { kind: 'p', test: { kind: 'delivered', item: 'mango' }, tell: { every: 2, seconds: 1 }, notThat: { push: 40, on: ['touch'] }, dotAfter: { normal: 2, easy: 1 } };
  const sal: WantDef = { ...pang, test: { kind: 'ledHome' } };
  const none = { traded: () => false, home: () => false, carrying: () => false };
  for (const d of [pang, sal]) {
    const row: WantRow = { id: 'x', kind: d.kind, x: 0, floor: 700 };
    const s = newWant(row);
    // (another want's trade or homecoming is not this one's: each reads by its own id)
    const other = { traded: (id: string) => id !== 'x', home: (id: string) => id !== 'x', carrying: () => false };
    run(d, row, s, 1, { easy: false, hero: hero(), facts: other });
    assert.equal(s.phase === 'calm', false);
    const yes = { traded: (id: string) => id === 'x', home: (id: string) => id === 'x', carrying: () => false };
    const seen = run(d, row, s, 1, { easy: false, hero: hero(), facts: yes });
    assert.equal(seen.calmed, 1);
    const after = run(d, row, s, 5, { easy: false, hero: hero(), facts: none, wrong: 'touch' });
    assert.equal(s.phase, 'calm');
    assert.equal(after.notThat + after.tell + after.calmed, 0, 'calmed, it asks for nothing more');
  }
});

test("delivered's hold: carrying its item inside its lane holds its body (tells, never acts); off the lane, or empty-handed, it is not held", () => {
  const pang: WantDef = { kind: 'p', test: { kind: 'delivered', item: 'mango' }, tell: { every: 2, seconds: 1 }, notThat: { push: 40, on: ['touch'] }, dotAfter: { normal: 2, easy: 1 } };
  const row: WantRow = { id: 'mum', kind: 'p', x: 500, floor: 700, lane: { x0: 300, x1: 900 } };
  const s = newWant(row);
  const carry = (item: string) => ({ traded: () => false, home: () => false, carrying: (i: string) => i === item });
  stepWant(pang, row, s, { dt: DT, easy: false, hero: hero({ x: 600 }), facts: carry('mango') });
  assert.equal(s.hold, true);
  stepWant(pang, row, s, { dt: DT, easy: false, hero: hero({ x: 950 }), facts: carry('mango') });
  assert.equal(s.hold, false, 'off its lane');
  stepWant(pang, row, s, { dt: DT, easy: false, hero: hero({ x: 600 }), facts: carry('stone') });
  assert.equal(s.hold, false, 'carrying something else');
  stepWant(pang, { ...row, lane: undefined }, s, { dt: DT, easy: false, hero: hero({ x: 600 }), facts: carry('mango') });
  assert.equal(s.hold, false, 'no lane, no hold');
});
