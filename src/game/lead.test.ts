// lead.ts (ENG-39B B3; 3-9's blind cave salamander): a little one he LEADS home at its own pace, one per row. It waits until it hears him,
// follows his trail at its pace, turns back when he gets a leash ahead (Easy farther), comes again when he comes back, dozes in an
// active spore cloud, and slips into its crack at home for good. Then the real engine on the walk toy (direct/salamanderHarness.ts, 3-78).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEAD, leadFaults, leashOf, newLed, paceOf, setBackLed, stepLed, type LeadHero, type LeadRow } from './lead.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SALAMANDER_ROW, SALAMANDER_TOY, salamanderToyLayout } from './direct/salamanderHarness.ts';
import { layDirect } from './direct/lay.ts';

const DT = 1 / 30;
const row: LeadRow = { id: 'sal', x: 500, floor: 300, home: 1500 };
const at = (x: number): LeadHero => ({ x, y: 300, grounded: true, held: false });

test('it waits until it hears him, then follows his trail at its pace, never closer than its gap', () => {
  const l = newLed(row);
  for (let i = 0; i < 30; i++) stepLed(l, row, at(200), DT, false, false);
  assert.equal(l.phase, 'wait', 'out of hearing it waits');
  let x = 300;
  let maxV = 0, followed = false;
  for (let i = 0; i < 30 * 6; i++) {
    x = Math.min(x + 100 * DT, 1000);
    const x0 = l.x;
    stepLed(l, row, at(x), DT, false, false);
    if ((l.phase as string) === 'follow') {
      maxV = Math.max(maxV, Math.abs(l.x - x0) / DT);
      assert.ok(l.x >= x0, 'it never walks back to meet him');
      // (it begins where he passed it; once it has fallen its gap behind, it never comes closer)
      if (x - l.x >= LEAD.gap) followed = true;
      if (followed) assert.ok(x - l.x >= LEAD.gap - 1, `never closer than its gap (${(x - l.x).toFixed(1)})`);
    }
  }
  assert.equal(l.phase, 'follow');
  assert.ok(maxV <= paceOf(row, false) + 1e-6, `at its pace at most (${maxV.toFixed(1)})`);
});

for (const easy of [false, true]) {
  test(`he gets a leash ahead (${easy ? 'Easy 450' : 'Normal 300'}): it turns back toward where it began; he comes back and it follows again`, () => {
    const l = newLed(row);
    let x = 650;
    stepLed(l, row, at(x), DT, easy, false);
    assert.equal(l.phase, 'follow');
    let lostAt = -1;
    for (let i = 0; i < 30 * 8 && lostAt < 0; i++) {
      x += 280 * DT;
      if (stepLed(l, row, at(x), DT, easy, false).lost) lostAt = x - l.x;
    }
    assert.ok(Math.abs(lostAt - leashOf(row, easy)) < 12, `turned back ${lostAt.toFixed(0)} px behind`);
    assert.equal(l.phase, 'back');
    const x1 = l.x;
    for (let i = 0; i < 30; i++) stepLed(l, row, at(x), DT, easy, false);
    assert.ok(l.x < x1, 'it walks back the way they came');
    // (he comes back to it)
    let found = false;
    for (let i = 0; i < 30 * 10 && !found; i++) {
      x -= 250 * DT;
      found = !!stepLed(l, row, at(x), DT, easy, false).found;
    }
    assert.ok(found && l.phase === 'follow', 'it follows again');
  });
}

test('in an active spore cloud it dozes where it is, and goes on when the cloud is gone', () => {
  const l = newLed(row);
  stepLed(l, row, at(650), DT, false, false);
  const ev = stepLed(l, row, at(700), DT, false, true);
  assert.ok(ev.dozed && l.phase === 'doze');
  const x = l.x;
  for (let i = 0; i < 60; i++) stepLed(l, row, at(700), DT, false, true);
  assert.equal(l.x, x, 'it does not move dozing');
  assert.ok(stepLed(l, row, at(700), DT, false, false).woke);
  assert.equal(l.phase, 'follow');
});

test('led to its crack it slips in, home for good; a set-back leaves one not home waiting where it is', () => {
  const l = newLed(row);
  let x = 650, home = false;
  for (let i = 0; i < 30 * 30 && !home; i++) {
    x = Math.min(x + 100 * DT, 1700);
    home = !!stepLed(l, row, at(x), DT, false, false).home;
  }
  assert.ok(home && l.phase === 'home' && l.x === row.home);
  for (let i = 0; i < 30; i++) stepLed(l, row, at(3000), DT, false, false);
  assert.equal(l.phase, 'home', 'home for good');
  setBackLed(l);
  assert.equal(l.phase, 'home');
  const m = newLed(row);
  stepLed(m, row, at(650), DT, false, false);
  for (let i = 0; i < 30; i++) stepLed(m, row, at(650 + i * 3), DT, false, false);
  const mx = m.x;
  setBackLed(m);
  assert.equal(m.phase, 'wait');
  assert.equal(m.x, mx, 'waits where it is, never sent back to its start');
});

test('per row: two led ones are data, each its own pace, leash and home', () => {
  const a: LeadRow = { id: 'a', x: 500, floor: 300, home: 1500 };
  const b: LeadRow = { id: 'b', x: 520, floor: 300, home: 2000, pace: { normal: 60, easy: 60 }, leash: { normal: 200, easy: 300 } };
  const la = newLed(a), lb = newLed(b);
  let x = 650;
  for (let i = 0; i < 30 * 3; i++) {
    x += 90 * DT;
    stepLed(la, a, at(x), DT, false, false);
    stepLed(lb, b, at(x), DT, false, false);
  }
  assert.ok(la.x > lb.x + 50, 'the slower one is behind');
  assert.equal(leashOf(b, false), 200);
});

test('the builder\'s check: it waits on a floor, its home is a walk away, and the walk never climbs or drops more than a step', () => {
  const flat = (x: number) => (x >= 0 && x <= 3000 ? 300 : null);
  assert.deepEqual(leadFaults(row, flat), []);
  const cliff = (x: number) => (x < 1000 ? 300 : 200);
  assert.ok(leadFaults(row, cliff).some((l) => l.includes('100 px step')));
  const pit = (x: number) => (x > 900 && x < 1100 ? null : 300);
  assert.ok(leadFaults(row, pit).some((l) => l.includes('no floor')));
  assert.ok(leadFaults({ ...row, home: 600 }, flat).some((l) => l.includes('under 200')));
  assert.ok(leadFaults({ ...row, floor: 250 }, flat).some((l) => l.includes('no floor')));
  // (and the lay throws on a bad row)
  const L = salamanderToyLayout('normal');
  const bad = { ...L, beats: L.beats.map((b) => (b.leads ? { ...b, leads: [{ ...b.leads[0], home: SALAMANDER_ROW.waits + 100 }] } : b)) };
  assert.throws(() => layDirect(threadFixtureLevel(SALAMANDER_TOY), bad, 'normal'), /led little one 'salamander'.*under 200/);
  const st = layDirect(threadFixtureLevel(SALAMANDER_TOY), L, 'normal');
  assert.ok(st.zones?.some((z) => z.kind === 'spore'), 'its spore puff is laid as a spore zone');
});

for (const setting of ['normal', 'easy'] as const) {
  test(`the walk toy in the real engine (${setting}): run ahead and it turns back; lead it patiently and it is home, its crack lit`, () => {
    setDifficulty(setting);
    DIRECT_LEVELS[SALAMANDER_TOY] = { id: SALAMANDER_TOY, layouts: [{ normal: salamanderToyLayout('normal'), easy: salamanderToyLayout('easy') }] };
    for (const patient of [false, true]) {
      const r = withFixtureConfig(threadFixtureLevel(SALAMANDER_TOY), () => new RealPlay(SALAMANDER_TOY, 1));
      const e = r.e as unknown as { player: { x: number; y: number }; leads: Array<{ l: { x: number; y: number; phase: string } }>; ledHome(id: string): boolean };
      const q = e.leads[0];
      let turned = false, dozed = false;
      for (let i = 0; i < 70 * 30; i++) {
        const near = Math.hypot(q.l.x - e.player.x, q.l.y - e.player.y) < 150 || q.l.phase === 'wait';
        r.frame(!patient || (near && q.l.phase !== 'doze') ? { right: true } : {});
        turned ||= q.l.phase === 'back';
        dozed ||= q.l.phase === 'doze';
        if (q.l.phase === 'home') break;
      }
      if (patient) {
        assert.ok(e.ledHome('salamander'), 'led patiently, it is home');
        assert.ok(!turned, 'it never turned back');
      } else {
        assert.ok(turned, 'run ahead, it turned back');
        assert.equal(e.ledHome('salamander'), false);
      }
      void dozed;
    }
  });
}
