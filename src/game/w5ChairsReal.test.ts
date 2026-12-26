/**
 * THE POLITE CHAIRS IN THE REAL ENGINE (ENG-W5C; toys 5-60 to 5-64), both settings: each proof the lead asked for by name, with its plant.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chairToy, w5Of } from './direct/chairsToy.ts';
import * as H from './direct/chairsHarness.ts';
import { beatAt, chairGap, CHAIRS, chairParts, DINING, LADDER, ladderStop } from './w5Chairs.ts';
import { stdPick } from './heroStandard.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { REACH_CHAIR, RealReach } from './realReach.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { PlayerState } from './types.ts';
import type { RealPlay } from './realPlay.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const F = 900;
const SETTINGS = ['normal', 'easy'] as const;
const LAY: Record<string, (s: Setting) => DirectLayout> = { [H.CHAIR_TOY]: H.chairToyLayout, [H.CHAIRS_TOY]: H.chairsToyLayout, [H.DINING_TOY]: H.diningToyLayout, [H.CUSHION_TOY]: H.cushionToyLayout, [H.LADDER_TOY]: (s) => H.ladderToyLayout(s) };
const toy = (id: string, s: Setting) => chairToy(id, LAY[id], s);
const hearts = (sim: RealPlay) => ({ health: sim.p.hp, lives: (sim.e as unknown as { lives: number }).lives });
const chair = (sim: RealPlay, s = 0, i = 0) => w5Of(sim).chairs.view[s].st.chairs[i];
/** nothing at all for `secs`: how many times a seat took him */
function idle(sim: RealPlay, secs: number): number {
  let sits = 0, was = false;
  for (let i = 0; i < secs * 30; i++) {
    sim.frame();
    const h = w5Of(sim).held;
    if (h && !was) sits++;
    was = h;
  }
  return sits;
}
const until = (sim: RealPlay, f: () => boolean, secs: number, pad = {}) => { for (let i = 0; i < secs * 30; i++) { if (f()) return true; sim.frame(pad); } return f(); };

/** two chairs on the road put right up against him at x (tighter than the rule allows), then `way` held with hops: is he out past one, never sat?
 *  `tall`: planted backs this high */
function boxedOut(s: Setting, x: number, way: -1 | 1, tall = 0): boolean {
  const R = H.CHAIR_ROW.walk;
  const lay = (q: Setting): DirectLayout => { const L = H.chairToyLayout(q); L.beats[0].chairs = [{ x0: R.x0, x1: R.x1, floor: F, at: [1200, 1700], lane: 'right' }]; return L; };
  const sim = chairToy(H.CHAIR_TOY, lay, s), play = w5Of(sim).chairs;
  sim.stand(x, F);
  sim.frame();
  const cs = play.view[0].st.chairs as Array<{ x: number; face: number }>;
  Object.assign(cs[0], { x: x - 72, face: 1 });
  Object.assign(cs[1], { x: x + 72, face: -1 });
  if (tall) for (const q of play.view[0].row.ids!) { const pl = sim.platforms.find((k) => k.id === q.back)!; pl.y = F - tall; pl.height = tall + 400; }
  for (let i = 0; i < 90; i++) {
    sim.frame({ ...(way > 0 ? { right: true } : { left: true }), ...(i < 12 || (sim.p.grounded && i > 20) ? { jump: true, press: i === 0 || (sim.p.grounded && i > 20) } : {}) });
    if (w5Of(sim).held) return false;
    if ((sim.p.x - x - way * 130) * way > 0) return true;
  }
  return false;
}

for (const s of SETTINGS) {
  test(`5-60, 5-61, 5-63 (${s}): a child who walks right through, his thumb never off, is never caught, and no chair ever comes out`, () => {
    for (const [id, x0, x1] of [[H.CHAIR_TOY, 700, 2300], [H.CHAIRS_TOY, 300, 2700], [H.CHAIRS_TOY, 2850, 4500], [H.CUSHION_TOY, 2450, 3560]] as const) {
      const sim = toy(id, s);
      sim.stand(x0, F);
      for (let i = 0; i < 600 && sim.p.x < x1; i++) {
        sim.frame({ right: true });
        assert.equal(w5Of(sim).held, false);
      }
      assert.ok(sim.p.x >= x1, `${id}: through`);
      assert.ok(w5Of(sim).chairs.view.every((v) => v.row.lane || v.st.chairs.every((c) => c.phase === 'beside')), id);
    }
  });

  test(`every toy (${s}): standing still doing nothing, his back to them, a minute at each spot: sat at most once, never twice; no heart, no life`, (t) => {
    const spots: Record<string, number[]> = { [H.CHAIR_TOY]: [1250, 1500, 1900], [H.CHAIRS_TOY]: [1000, 1800, 2300, 3700], [H.DINING_TOY]: [700], [H.CUSHION_TOY]: [3150], [H.LADDER_TOY]: [1500, 1800, 1975] };
    const out: string[] = [];
    let most = 0;
    for (const id of Object.keys(LAY)) for (const x of spots[id]) {
      const sim = toy(id, s), y = id === H.LADDER_TOY ? 1100 : F;
      sim.safe = false;
      sim.stand(x, y);
      sim.frame({ right: true });
      const h0 = { h: hearts(sim).health, l: hearts(sim).lives };
      const sits = idle(sim, 60);
      out.push(`${id}@${x}: ${sits}`);
      most = Math.max(most, sits);
      assert.ok(sits <= 1, `${id} at ${x}: sat ${sits} times`);
      assert.deepEqual({ h: hearts(sim).health, l: hearts(sim).lives }, h0, 'no heart, no life');
    }
    t.diagnostic(`${s}: sits in 60 s: ${out.join(', ')}`);
    assert.equal(most, 1, 'and somewhere he was caught (the check sees a catch)');
  });

  test(`5-60 (${s}): walking into the front of the one on the road he sits, wiggles free off its front, and it goes back beside the path for good; its wooden back is safe for 20 s`, () => {
    const sim = toy(H.CHAIR_TOY, s);
    const road = H.CHAIR_ROW.road;
    sim.stand(road.at - 200, F);
    assert.ok(until(sim, () => w5Of(sim).held, 4, { right: true }), 'he sat');
    assert.equal(sim.p.y, F - CHAIRS.seatUp);
    for (let i = 0; i < 30 * 12 && w5Of(sim).held; i++) sim.frame(Math.floor(i / 5) % 2 ? { left: true } : { right: true });
    assert.equal(w5Of(sim).held, false, 'free');
    assert.ok(sim.p.x < road.at - CHAIRS.w / 2 && Math.abs(sim.p.y - F) < 2, `off its front (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
    for (let i = 0; i < 30; i++) sim.frame();
    assert.equal(chair(sim, 1).phase, 'beside');
    const b = toy(H.CHAIR_TOY, s);
    b.stand(road.at - 300, F);
    for (let i = 0; i < 5; i++) b.frame();
    const back = chairParts({ y: F }, chair(b, 1)).back;
    b.stand((back.x0 + back.x1) / 2, back.y);
    assert.equal(idle(b, 20), 0, 'never sat on the wood');
    assert.ok(b.p.grounded && Math.abs(b.p.y - back.y) < 1, 'still on it');
  });

  test(`5-61 (${s}): the stump fills only while he faces the chair behind him; planted: the rule out, it fills with his back turned (RED)`, () => {
    const R = H.CHAIRS_ROW.stump;
    const go = (look: boolean, plant = false) => {
      const sim = toy(H.CHAIRS_TOY, s), w5 = w5Of(sim);
      if (plant) w5.chairs.stumpOk = () => true;
      sim.stand(R.x - 60, F);
      for (let i = 0; i < 4; i++) sim.frame({ right: true });
      if (look) sim.frame({ left: true });
      for (let i = 0; i < 30 * 2.5; i++) sim.frame();
      return w5.stumpView.spotFull(0);
    };
    assert.equal(go(false), false, 'his back turned: nothing');
    assert.equal(go(true), true, 'facing it: the petal');
    assert.equal(go(false, true), true, 'planted');
  });

  test(`5-62 (${s}): a trap seat pops him onto the wooden back he came from; the second time onto the far one, on his way; the woods are safe`, () => {
    const sim = toy(H.DINING_TOY, s);
    const d = w5Of(sim).chairs as unknown as { rows: { dining: Array<{ kind: string; x0: number; x1: number; y: number; up: number }> } };
    const all = d.rows.dining, k = all.findIndex((q) => q.kind === 'seat'), seat = all[k];
    const sit = () => {
      // (put in it as he is, no fresh start: RealPlay.stand is one)
      Object.assign(sim.p, { x: (seat.x0 + seat.x1) / 2 - 12, y: seat.y - DINING.seatUp, vx: 0, vy: 0, grounded: true, facing: 1 });
      sim.frame({ right: true });
      assert.ok(until(sim, () => w5Of(sim).held, 2), 'sat');
      for (let i = 0; i < 30 * 12 && w5Of(sim).held; i++) sim.frame(Math.floor(i / 5) % 2 ? { left: true } : { right: true });
      return sim.p.x;
    };
    const wood = all.filter((q) => q.kind === 'back' && (Math.abs(q.x1 - seat.x0) < 1 || Math.abs(q.x0 - seat.x1) < 1)).map((q) => (q.x0 + q.x1) / 2);
    const x1 = sit();
    assert.ok(Math.abs(x1 - wood[0]) < 2, `the near back (${x1.toFixed(0)} of ${wood})`);
    const planted = (w5Of(sim).chairs as unknown as { dined: number[] }).dined, was = [...planted];
    planted.fill(0);
    assert.ok(Math.abs(sit() - wood[0]) < 2, 'planted: its count forgotten, the near back again (RED)');
    planted.splice(0, was.length, ...was);
    const x2 = sit();
    assert.ok(Math.abs(x2 - wood[1]) < 2, `the far back (${x2.toFixed(0)} of ${wood})`);
    for (const q of all.filter((r) => r.kind !== 'seat')) {
      sim.stand((q.x0 + q.x1) / 2, q.y - q.up);
      assert.equal(idle(sim, 3), 0, `${q.kind} at ${q.x0}`);
      assert.ok(Math.abs(sim.p.y - (q.y - q.up)) < 1);
    }
  });

  test(`5-60 (${s}): planted: chair backs over any jump, and he IS boxed in between two (RED for the next check)`, () => {
    assert.equal(boxedOut(s, 1450, 1, 400), false);
  });
  test(`5-60 (${s}): boxed as tight as two chairs can ever stand to him, from every spot between them one hop and a walk takes him out either way; and a wall never pins him`, () => {
    for (let x = 1262; x <= 1638; x += 47) for (const way of [-1, 1] as const) assert.ok(boxedOut(s, x, way), `from ${x}, ${way > 0 ? 'right' : 'left'}: out`);
  });

  test(`5-64 (${s}): bring a chair: from every start the chair ends under the ledge, latched, its back the step; he goes up by it`, (t) => {
    const T = H.LADDER_ROW, out: string[] = [];
    for (const at of [950, 1100, 1300, 1600, 1890]) for (const him of [T.face - 25, T.face - 120, T.face - 240]) {
      const sim = chairToy(H.LADDER_TOY, (q) => H.ladderToyLayout(q, undefined, at), s);
      sim.stand(him, 1100);
      sim.frame({ right: true });
      // (he stands with his back to it; if it cannot come past him he walks up to the ledge, as a child would)
      let secs = 0;
      for (; secs < 60 && !chair(sim).latched; secs += 1 / 30) sim.frame(secs > 14 && !w5Of(sim).held && sim.p.x < T.face - 30 ? { right: true } : w5Of(sim).held ? (Math.floor(secs * 6) % 2 ? { left: true } : { right: true }) : {});
      out.push(`${at}/${him}: ${secs.toFixed(1)} s`);
      const c = chair(sim), row = w5Of(sim).chairs.view[0].row;
      assert.ok(c.latched && ladderStop(row) - c.x <= LADDER.slack && c.x <= ladderStop(row), `from ${at}, him at ${him}: ${c.phase} at ${c.x}`);
      const { back } = chairParts(row, c);
      sim.stand((back.x0 + back.x1) / 2, back.y);
      for (let i = 0; i < 60 && !(sim.p.grounded && i > 5); i++) sim.frame({ right: true, ...(i !== 9 ? { jump: true, press: i === 0 || i === 10 } : {}) });
      assert.equal(sim.p.y, row.ladder!.y, 'up on the ledge');
    }
    t.diagnostic(`${s}: chair start / him: ${out.join(', ')}`);
  });

  test(`5-64 (${s}): he stands there and WATCHES it: after ${LADDER.anyway} s it comes anyway; Dot's hint is said at ${LADDER.hint} s; planted: no such rule, it never comes (RED)`, () => {
    const go = (plant: boolean) => {
      const sim = toy(H.LADDER_TOY, s), T = H.LADDER_ROW;
      if (plant) { const play = w5Of(sim).chairs as unknown as { st: Array<{ wait: number }> }; const step = play as unknown as { step: (...a: unknown[]) => void }; const was = step.step.bind(play); step.step = (...a) => { play.st[0].wait = 0; was(...a); }; }
      sim.stand(T.face - 40, 1100);
      sim.frame({ right: true });
      sim.frame({ left: true });
      const t0 = sim.t;
      let at = 0;
      for (let i = 0; i < 30 * 40 && !at; i++) { sim.frame(); assert.equal(sim.p.facing, -1); if (chair(sim).latched) at = sim.t - t0; }
      return { at, said: sim.said.find((q) => q.text === T.say)?.t ?? -1, t0 };
    };
    const r = go(false);
    assert.ok(r.at > LADDER.anyway && r.at < 30, `came at ${r.at.toFixed(1)} s`);
    assert.ok(r.said - r.t0 > LADDER.hint - 0.5 && r.said - r.t0 < LADDER.hint + 1.5, `hint at ${(r.said - r.t0).toFixed(1)} s`);
    assert.equal(go(true).at, 0, 'planted');
  });
}

test("5-64: the level's two lines REACH the card on Tips (Normal's default) and on Help: his hint by Dot, the thanks by Pokey, each once; planted: sent bare (as they were), Tips drops them (RED; DIRECT-52's find)", () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = toy(H.LADDER_TOY, s), T = H.LADDER_ROW, row = w5Of(sim).chairs.view[0].row;
    sim.stand(T.face - 40, 1100);
    sim.frame({ right: true });
    sim.frame({ left: true });
    for (let i = 0; i < 30 * 40 && !chair(sim).latched; i++) sim.frame();
    const { back } = chairParts(row, chair(sim) as never);
    // (put up there without stand(), which starts the stretch afresh)
    Object.assign(sim.p, { x: (back.x0 + back.x1) / 2, y: back.y, vx: 0, vy: 0, grounded: true });
    sim.frame();
    for (let i = 0; i < 90 && !(sim.p.grounded && i > 5 && sim.p.y === row.ladder!.y); i++) sim.frame({ right: true, ...(i !== 9 ? { jump: true, press: i === 0 || i === 10 } : {}) });
    for (let i = 0; i < 10; i++) sim.frame();
    for (const [text, who] of [[T.say, 'Dot'], [T.thanks, 'Pokey']] as const) {
      const lines = sim.said.filter((q) => q.text === text);
      assert.equal(lines.length, 1, `${s}: "${text}" said ${lines.length} times`);
      assert.equal(lines[0].o?.who, who);
      for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(lines[0], help), `${s}: "${text}" shown on ${help}`);
      assert.equal(sim.shows({ text, s: lines[0].s }, 'reminders'), false, 'planted: sent bare');
    }
  }
});

test('held in a seat he SITS (his low crouch, eyes shut), never stands in front of it; standing heavy-eyed on soft he still stands; and every chair in view is kept clear of Dot\'s card', () => {
  const p = { sleepy: { droop: 3, seat: 'held' }, vx: 0, grounded: true } as unknown as PlayerState;
  const ev = { isHurt: () => false, isLanding: () => false, hurtUntil: 0 };
  for (const seat of ['sink', 'held'] as const) assert.equal(stdPick({ ...p, sleepy: { droop: 3, seat } }, 1, ev)!.name, 'duck');
  assert.equal(stdPick({ ...p, sleepy: { droop: 3, seat: null } }, 1, ev)!.name, 'blink');
  const sim = toy(H.CHAIR_TOY, 'normal'), out: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  (w5Of(sim) as unknown as { keepOuts(v: { x0: number; x1: number }, o: typeof out): void }).keepOuts({ x0: 900, x1: 1500 }, out);
  const c = chair(sim);
  assert.ok(out.some((b) => b.x0 < c.x - 39 && b.x1 > c.x + 39 && b.y0 < F - 100 && b.y1 >= F), JSON.stringify(out));
  assert.equal(out.length, 1, 'only the one in view');
});

for (const s of SETTINGS) test(`a STILL chair (${s}), 5-9's empty room: the very same picture as one that creeps, drawing call for drawing call, facing it and with his back turned, till the other hops; it never moves or bows; it seats him, pops him off its front, the next time onto its wooden back; he hops over it`, () => {
  const lay = (still: boolean) => (q: Setting): DirectLayout => {
    const L = H.chairToyLayout(q);
    L.beats[0].chairs = [{ x0: 900, x1: 2100, floor: F, at: [1500], ...(still ? { still: true as const } : { lane: 'left' as const }) }];
    return L;
  };
  const make = (still: boolean) => chairToy(H.CHAIR_TOY, lay(still), s);
  const calls = (sim: RealPlay) => {
    const out: string[] = [];
    const ctx = new Proxy({} as Record<string, unknown>, { get: (_o, k) => (...a: unknown[]) => { out.push(`${String(k)}(${a.join(',')})`); }, set: (_o, k, v) => { out.push(`${String(k)}=${v}`); return true; } });
    w5Of(sim).chairs.drawBack(ctx as unknown as CanvasRenderingContext2D, () => true);
    return out;
  };
  // facing it for 6 s, then his back turned till the other one crouches to hop: the same drawing, frame by frame
  for (const turned of [false, true]) {
    const a = make(true), b = make(false);
    for (const sim of [a, b]) { sim.stand(turned ? 1700 : 1200, F); sim.frame({ right: true }); }
    let n = 0;
    for (; n < 180 && !(turned && beatAt(w5Of(b).chairs.view[0].st.t).u > 0.78); n++) { a.frame(); b.frame(); assert.deepEqual(calls(a), calls(b), `${turned ? 'turned' : 'facing'}, frame ${n}`); }
    assert.ok(n > (turned ? 5 : 170));
    // (planted: a minute on, the other has moved; this one not a pixel)
    for (let i = 0; i < 30 * 8; i++) { a.frame(); b.frame(); assert.equal(chair(a).x, 1500); assert.equal(chair(a).bow, 0); }
    if (turned) assert.notEqual(chair(b).x, 1500, 'the other one creeps');
  }
  const sim = make(true);
  const sit = () => {
    Object.assign(sim.p, { x: 1400, y: F, vx: 0, vy: 0, grounded: true });
    assert.ok(until(sim, () => w5Of(sim).held, 4, { right: true }), 'he sat');
    for (let i = 0; i < 30 * 12 && w5Of(sim).held; i++) sim.frame(Math.floor(i / 5) % 2 ? { left: true } : { right: true });
    return { x: sim.p.x, y: sim.p.y };
  };
  const first = sit(), second = sit(), back = chairParts({ y: F }, { x: 1500, face: -1 }).back;
  assert.ok(first.x < 1461 && Math.abs(first.y - F) < 2, `off its front (${first.x.toFixed(0)}, ${first.y.toFixed(0)})`);
  assert.ok(second.x > back.x0 && second.x < back.x1 && Math.abs(second.y - back.y) < 2, `onto its back (${second.x.toFixed(0)}, ${second.y.toFixed(0)})`);
  assert.equal(chair(sim).x, 1500);
  const hop = make(true);
  hop.stand(1300, F);
  for (let i = 0; i < 90 && hop.p.x < 1650; i++) { const j = hop.p.x > 1365; hop.frame({ right: true, ...(j ? { jump: true, press: hop.p.grounded } : {}) }); assert.equal(w5Of(hop).held, false); }
  assert.ok(hop.p.x >= 1650, 'over it');
});

for (const s of SETTINGS) test(`\`bow: false\` (${s}): he hops over a chair that moves and it draws just what a still one draws, call for call, till it creeps behind him; planted: with its bow it gives itself away (RED)`, () => {
  const make = (row: { still?: true; bow?: false }) => chairToy(H.CHAIR_TOY, (q) => { const L = H.chairToyLayout(q); L.beats[0].chairs = [{ x0: 900, x1: 2100, floor: F, at: [1500], lane: 'left', ...row }]; return L; }, s);
  const calls = (sim: RealPlay) => {
    const out: string[] = [];
    const ctx = new Proxy({} as Record<string, unknown>, { get: (_o, k) => (...a: unknown[]) => { out.push(`${String(k)}(${a.join(',')})`); }, set: () => true });
    w5Of(sim).chairs.drawBack(ctx as unknown as CanvasRenderingContext2D, () => true);
    return out.join(';');
  };
  /** he runs up, hops over it and stops 200 px on: how many frames the two draw differently before the moving one crouches to come */
  const differ = (row: { bow?: false }) => {
    const a = make({ still: true }), b = make(row);
    let n = 0, over = false;
    for (const sim of [a, b]) sim.stand(1200, F);
    for (let i = 0; i < 300; i++) {
      const pad = b.p.x < 1700 ? { right: true, ...(b.p.x > 1365 && b.p.x < 1600 ? { jump: true, press: b.p.grounded } : {}) } : {};
      a.frame(pad); b.frame(pad);
      over ||= b.p.x > 1600;
      const c = chair(b);
      if (c.phase === 'hop' || (c.away >= CHAIRS.after[s] && beatAt(w5Of(b).chairs.view[0].st.t).u > 0.78)) break;
      if (calls(a) !== calls(b)) n++;
    }
    assert.ok(over, 'he went over');
    return n;
  };
  assert.equal(differ({ bow: false }), 0);
  assert.ok(differ({}) > 0, 'planted');
  const c = make({ bow: false });
  c.stand(1700, F);
  assert.ok(until(c, () => chair(c).x !== 1500, 20), 'and it does move');
});

/** a double jump of every timing from the floor by the ledge, or off the wooden back: how many get up */
function tries(up: number, s: Setting, from: 'floor' | 'back', short = 0): { ok: number; n: number } {
  const was = LADDER.ledge;
  (LADDER as { ledge: unknown }).ledge = { normal: [0, 999], easy: [0, 999] };
  try {
    const sim = chairToy(H.LADDER_TOY, (q) => H.ladderToyLayout(q, up), s), T = H.LADDER_ROW, play = w5Of(sim).chairs;
    const put = () => { const c = play.view[0].st.chairs[0]; Object.assign(c, { x: ladderStop(play.view[0].row) - short, face: 1, phase: 'stand', latched: true }); };
    let ok = 0, n = 0;
    for (const x of from === 'floor' ? [25, 45, 70, 110, 160, 220].map((q) => T.face - q) : [ladderStop(play.view[0].row) - short - 24]) for (const second of [0, 6, 8, 9, 10, 11, 12, 13, 14, 16, 18]) for (const lead of [0, 3, 8]) {
      sim.stand(600, 1100);
      sim.frame();
      if (from === 'back') { put(); sim.stand(x, 1100 - CHAIRS.backUp); put(); } else sim.stand(x, 1100);
      n++;
      for (let i = 0; i < 55; i++) {
        const j = i - lead;
        sim.frame({ right: true, ...(j >= 0 && !(second > 0 && j === second - 1) ? { jump: true, press: j === 0 || (second > 0 && j === second) } : {}) });
        if (sim.p.grounded && Math.abs(sim.p.y - (1100 - up)) < 2) { ok++; break; }
      }
    }
    return { ok, n };
  } finally {
    (LADDER as { ledge: unknown }).ledge = was;
  }
}
test('the ledge heights, flown: Normal out of reach from the floor and up from the wooden back at both ends of its range; Easy makes it both ways', (t) => {
  const out: string[] = [];
  for (const up of LADDER.ledge.normal) {
    const floor = tries(up, 'normal', 'floor'), back = tries(up, 'normal', 'back'), short = tries(up, 'normal', 'back', LADDER.slack);
    out.push(`Normal ${up}: floor ${floor.ok}/${floor.n}, back ${back.ok}/${back.n}, back ${LADDER.slack} px short ${short.ok}/${short.n}`);
    assert.equal(floor.ok, 0);
    assert.ok(back.ok >= back.n / 2 && short.ok >= short.n / 2);
  }
  for (const up of LADDER.ledge.easy) {
    const floor = tries(up, 'easy', 'floor'), back = tries(up, 'easy', 'back');
    out.push(`Easy ${up}: floor ${floor.ok}/${floor.n}, back ${back.ok}/${back.n}`);
    assert.ok(floor.ok >= floor.n / 2 && back.ok >= back.n / 2);
  }
  t.diagnostic(out.join('; '));
  assert.ok(tries(176, 'normal', 'floor').ok > 0, 'planted: a lower Normal ledge is jumped from the floor');
});
void chairGap;

// ───────────── the search player (realReach.ts workLadders) ─────────────

/** the real-reach search over the ladder toy; `high`: the ledge raised that many px once laid (the maker would refuse it) */
const reachLadder = (s: Setting, high = 0) => {
  setDifficulty(s);
  DIRECT_LEVELS[H.LADDER_TOY] = { id: H.LADDER_TOY, layouts: [{ normal: H.ladderToyLayout('normal'), easy: H.ladderToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(H.LADDER_TOY), () => {
      const rr = new RealReach(H.LADDER_TOY, 1), L = w5Of(rr.sim).chairs.view.find((q) => q.row.ladder)!.row.ladder as { x: number; y: number }, y = L.y;
      if (high) for (const q of rr.sim.platforms) if (q.type === 'solid' && Math.abs(q.y - y) < 1 && q.x >= L.x - 1) { q.y -= high; q.height += high; }
      if (high) { L.y -= high; rr.sim.stage.exitTotemY -= high; }
      return rr.search();
    });
  } finally { delete DIRECT_LEVELS[H.LADDER_TOY]; setDifficulty('normal'); }
};

test('the search player waits for the chair and goes up by it, both settings; planted: it does not know the chair, or the ledge is a jump too high, RED', () => {
  for (const s of ['normal', 'easy'] as const) {
    const r = reachLadder(s);
    assert.ok(r.exitReached, `${s}: the shrine`);
    assert.deepEqual(r.traps.map((a) => a.key), [], s);
    // (one jump too far: the same chair, the ledge at 330 px, past what his double jump makes off the wood)
    assert.equal(reachLadder(s, 330 - H.LADDER_ROW.up[s]).exitReached, false, `${s}: a ledge no chair can serve`);
  }
  REACH_CHAIR.ladder = false;
  try { assert.equal(reachLadder('normal').exitReached, false, 'no way up without the chair'); } finally { REACH_CHAIR.ladder = true; }
});
