/**
 * ONE BACKDROP IS HELD, TWO ONLY AROUND A TURN (w5LightRow.ts HOLD). Each of World 5's sets is about 52 MB of strips and up to 50 of fitted
 * copies; the set behind him stayed to the end of the level. The rule, walked in every view a phone has, both ways:
 *   a. no set is ever missing while any of its trees or its sky can be seen, and three are never held
 *   b. away from a turn one set is held; after the last turn, only the last
 *   c. a set is asked for a good walk before it can be seen, going on and coming back; to and fro at an edge changes nothing
 *   d. the flag he would come back at keeps what it shows, and asks for nothing let go
 *   e. the camera zooming out and in at an edge lets nothing go and asks for nothing twice
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HE_STANDS, LIGHT, newLight, passOver, seamAt, stepLight, type LightPlace, type LightState, type LightStop } from './w5LightRow.ts';
import { lightBackdrop } from './w5LightLook.ts';

const DT = 1 / 30, RUN = 285;
/** the views (world px): the widest the row's numbers allow, two phones sideways, two upright */
const VIEWS = [1200, 1100, 918, 490, 440];
const FAR: LightStop[] = [{ x: 0, mood: 'gold' }, { x: 14000, mood: 'dusk' }];
/** three stops as near each other as lightFaults lets them be */
const NEAR: LightStop[] = [{ x: 0, mood: 'gold' }, { x: 5000, mood: 'dusk' }, { x: 5000 + LIGHT.turn + LIGHT.load + LIGHT.before, mood: 'evening' }];

interface Seen { x: number; st: LightState; at: LightPlace }
/** he runs from x0 to x1; the camera keeps him at HE_STANDS of the view, or as far from its other side running back, and eases between */
function run(row: LightStop[], vw: number, x0: number, x1: number, from?: LightState, flag?: number): Seen[] {
  const dir = Math.sign(x1 - x0), out: Seen[] = [];
  let share = HE_STANDS, st = from;
  for (let x = x0; dir * (x1 - x) >= 0; x += dir * RUN * DT) {
    share += ((dir > 0 ? HE_STANDS : 1 - HE_STANDS) - share) * 0.05;
    const at = { camX: x - vw * share, vw, flag };
    st = st ? stepLight(row, st, x, DT, at) : newLight(row, x, at);
    out.push({ x, st, at });
  }
  // (and he stands there a while: what is not needed goes)
  const { at } = out[out.length - 1];
  for (let t = 0; t < 4; t += DT) out.push({ x: x1, st: (st = stepLight(row, st!, x1, DT, at)), at });
  return out;
}
const held = (st: LightState) => (st.two ? [st.pair, st.pair + 1] : [st.pair]);
/** the stops whose trees show in this view, or whose sky is part of the light shown */
function showing(row: LightStop[], { st, at }: Seen): number[] {
  const out = new Set<number>([Math.floor(st.s), Math.ceil(st.s)]);
  for (const par of [0.2, 0.42]) row.forEach((q, i) => {
    const from = i ? seamAt(q.x, at.camX, at.vw, par) : -Infinity, to = i + 1 < row.length ? seamAt(row[i + 1].x, at.camX, at.vw, par) : Infinity;
    if (from < at.vw && to > 0) out.add(i);
  });
  return [...out];
}

test('a. nothing that can be seen is ever missing, on and back, in every view', () => {
  for (const vw of VIEWS) for (const row of [FAR, NEAR]) {
    const end = row[row.length - 1].x + 7000, on = run(row, vw, 0, end), back = run(row, vw, end, 0, on[on.length - 1].st);
    for (const q of [...on, ...back]) for (const n of showing(row, q)) assert.ok(held(q.st).includes(n), `view ${vw}, x ${Math.round(q.x)}: stop ${n} shows, held ${held(q.st)}`);
    assert.deepEqual([held(on[0].st), held(on[on.length - 1].st), held(back[back.length - 1].st)], [[0], [row.length - 1], [0]]);
  }
});

test('b. one set away from a turn: a level with one turn holds two for a short stretch only, shorter upright', () => {
  const two = (vw: number) => run(FAR, vw, 0, 21000).filter((q) => q.st.two).length * RUN * DT;
  assert.ok(two(440) < 5000 && two(490) < 5300, `upright ${Math.round(two(440))} and ${Math.round(two(490))} px of 21000`);
  assert.ok(two(918) < 7800 && two(918) > two(490), `sideways ${Math.round(two(918))}`);
  // (and what is held alone is drawn as one: no second set named, its trees from its own stop)
  const L = lightBackdrop(FAR, 1, false, 1);
  assert.deepEqual([L.a, L.b, L.k, L.xA, L.xB], ['w5dusk1', 'w5dusk1', 0, 14000, null]);
  assert.deepEqual([lightBackdrop(FAR, 0, false, 0).b, lightBackdrop(FAR, 0, true, 0.5).b, lightBackdrop(FAR, 0, true, 0.5).k], ['w5', 'w5dusk1', 0.5]);
});

test('c. a set is asked for a good walk before it can be seen, both ways, and a walk to and fro there asks for nothing', () => {
  for (const vw of VIEWS) {
    const on = run(FAR, vw, 0, 21000), back = run(FAR, vw, 21000, 0, on[on.length - 1].st);
    const lead = (l: Seen[], n: number, row = FAR) => {
      const asked = l.find((q) => held(q.st).includes(n))!.x, seen = l.find((q) => showing(row, q).includes(n))!.x;
      return Math.abs(seen - asked);
    };
    assert.ok(lead(on, 1) >= 950, `view ${vw}: the dusk is asked for ${Math.round(lead(on, 1))} px ahead`);
    assert.ok(lead(back, 0) >= 550, `view ${vw}: the gold is asked for again ${Math.round(lead(back, 0))} px ahead`);
    // (two turns as near as they may be: the third set still has the load the row's own rule gives it)
    assert.ok(lead(run(NEAR, vw, 0, 19000), 2, NEAR) >= LIGHT.load, `view ${vw}: the third set has time to come in`);
    for (let i = 1; i < on.length; i++) {
      const a = on[i - 1].st, b = on[i].st;
      if (a.pair === b.pair && a.two === b.two) continue;
      let st = b;
      for (const d of [-60, 0, -60, 0]) {
        st = stepLight(FAR, st, on[i].x + d, DT, { ...on[i].at, camX: on[i].at.camX + d });
        assert.deepEqual(held(st), held(b), `view ${vw}, x ${Math.round(on[i].x)}`);
      }
    }
  }
});

test('d. the flag he would come back at keeps the set it shows; once he has a later flag it goes', () => {
  for (const vw of VIEWS) {
    const flag = FAR[1].x - passOver(FAR, 1) - 300;
    const on = run(FAR, vw, flag, 21000, undefined, flag), last = on[on.length - 1];
    assert.deepEqual(held(last.st), [0, 1], `view ${vw}: the gold waits for him`);
    let later = last.st;
    for (let t = 0; t < 4; t += DT) later = stepLight(FAR, later, 21000, DT, { ...last.at, flag: 20000 });
    assert.deepEqual(held(later), [1]);
    // (and a flag never asks for a set let go: the camera zoomed out far past the turn did, with the last flag just behind it)
    for (const wide of [vw, vw * 1.56]) assert.deepEqual(held(stepLight(FAR, later, 21000, DT, { camX: 21000 - wide * HE_STANDS, vw: wide, flag })), [1]);
  }
});

test('e. the camera zooms out and in over a gap at any place of the road: no set is let go and asked for again', () => {
  for (const vw of [440, 918]) for (const [x0, x1] of [[0, 21000], [21000, 0]]) {
    let st = newLight(FAR, x0, { camX: x0 - vw * HE_STANDS, vw }), changes = 0;
    for (let x = x0, i = 0; Math.sign(x1 - x0) * (x1 - x) >= 0; x += Math.sign(x1 - x0) * RUN * DT, i++) {
      const wide = vw * (1 + 0.28 * (1 - Math.cos((i / 30 / 4) * Math.PI * 2)));
      const was = held(st).join();
      st = stepLight(FAR, st, x, DT, { camX: x - wide * HE_STANDS, vw: wide });
      if (held(st).join() !== was) changes++;
    }
    assert.equal(changes, 2, `view ${vw}, ${x0} to ${x1}: ${changes} changes of what is held (one in, one out)`);
  }
});
