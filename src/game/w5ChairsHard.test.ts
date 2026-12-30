/**
 * TWO HARDER CHAIRS (5-2; ENG-W5C 12-22, the lead's packet after Matt's "we should be building in more difficulty as we go now"): `carry` (the
 * chair hops back with him to where it started) and `lip` (a chair on the ledge over a ladder), in the real engine on toys 5-98 and 5-99,
 * both settings, from every phase of the beat; and a room's restart that touches nothing of his from outside its box (ENG-W5H's contract).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chairToy, onChairToy, w5Of } from './direct/chairsToy.ts';
import * as H from './direct/chairsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { CHAIRS, chairParts, LIP, lipGap, newStretch, stepChairs, type ChairInput, type ChairStretch } from './w5Chairs.ts';
import type { RealPlay } from './realPlay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const chair = (sim: RealPlay, s = 0) => w5Of(sim).chairs.view[s].st.chairs[0];
/** (his hearts are `hp`, and a life lost is `died`: `lives` never moves in a headless play. The play must be off its shield, or no hit counts) */
const hearts = (sim: RealPlay) => { assert.ok(!sim.safe, 'off its shield'); return [sim.p.hp, sim.died]; };
type Pad = Parameters<RealPlay['frame']>[0];

// ───────────────────────────── carry ─────────────────────────────
/** he dawdles at x (after `late` s, so every phase of the beat comes up) till a chair sits him, then does `free` till he stands again */
function sitAndFree(lay: (s: Setting) => DirectLayout, s: Setting, x: number, late: number, free: (i: number) => Pad) {
  const sim = chairToy(H.CARRY_TOY, lay, s); sim.safe = false; const was = hearts(sim);
  sim.stand(x - 40, 900);
  for (let i = 0; i < late; i++) sim.frame();
  while (sim.p.x < x) sim.frame({ right: true });
  let i = 0;
  while (!w5Of(sim).held && i++ < 30 * 60) sim.frame();
  assert.ok(w5Of(sim).held, 'sat');
  const from = sim.p.x, c0 = chair(sim).x, home = H.CARRY_ROW.at;
  let secs = 0, k = 0, off = 0;
  while (w5Of(sim).held && secs < 20) {
    sim.frame(w5Of(sim).softNow.phase === 'held' ? free(k++) : {});
    secs += 1 / 30;
    if (w5Of(sim).softNow.phase !== 'pop' && w5Of(sim).held) off = Math.max(off, Math.abs(sim.p.x - from - (chair(sim).x - c0)));
  }
  return { sim, from, c0, secs, off, lost: from - sim.p.x, went: c0 - chair(sim).x, home, hurt: String(hearts(sim)) !== String(was) };
}
const quick = (i: number): Pad => (Math.floor(i / 4) % 2 ? { left: true } : { right: true });

test('carry, Normal, from every phase of the beat: he does nothing and it takes him all the way to where it started, in it to the pixel, and tips him out there on his feet; quickly free costs a hop or two; no heart', (t) => {
  const quickLost: number[] = [];
  for (let late = 0; late < 33; late += 3) {
    const slow = sitAndFree(H.carryToyLayout, 'normal', 1500, late, () => ({}));
    assert.ok(slow.went >= slow.c0 - slow.home - 1 && slow.secs < 11, `late ${late}: went ${slow.went.toFixed(0)} of ${slow.c0 - slow.home} in ${slow.secs.toFixed(1)} s`);
    assert.ok(slow.off < 1, `he left its seat by ${slow.off.toFixed(1)}`);
    assert.ok(slow.sim.p.grounded && slow.sim.p.y === 900 && !slow.hurt, 'on his feet, no heart');
    const f = sitAndFree(H.carryToyLayout, 'normal', 1500, late, quick);
    quickLost.push(Math.round(f.went));
    assert.ok(f.went > 30 && f.went <= CHAIRS.farHop * 2 + 1 && !f.hurt, `late ${late}: quick, it went ${f.went.toFixed(0)}`);
  }
  t.diagnostic(`quick, the hops cost: ${quickLost.join(', ')}`);
});
test('carry, Easy: it stays where it sat him, as every chair does; planted: Normal without the row stays too', () => {
  const e = sitAndFree(H.carryToyLayout, 'easy', 1500, 0, () => ({}));
  assert.ok(Math.abs(e.lost) < 80, `lost ${e.lost.toFixed(0)}`);
  const plain = (s: Setting) => { const l = H.carryToyLayout(s); return { ...l, beats: l.beats.map((b) => ({ ...b, ...(b.chairs ? { chairs: b.chairs.map(({ carry: _c, ...c }) => c) } : {}) })) }; };
  assert.ok(Math.abs(sitAndFree(plain, 'normal', 1500, 0, quick).lost) < 80, 'planted: no row, no ride');
});
test('carry, the rule alone: up against another chair it stops short of it and tips him out there; from its own start it has nowhere to take him', () => {
  const row: ChairStretch = { x0: 0, x1: 2000, y: 900, at: [300, 500], lane: 'right', carry: true };
  const inp = (x: number, seat: number): ChairInput => ({ mid: x, feet: 866, vx: 0, steer: 0, facing: 1, grounded: true, held: true, seat, easy: false, sat: true });
  let st = newStretch(row), tipped = -1;
  Object.assign(st.chairs[0], { x: 700 });
  Object.assign(st.chairs[1], { x: 1000 });
  row.at = [300, 300];
  for (let i = 0; i < 30 * 12 && tipped < 0; i++) { const r = stepChairs(row, st, inp(st.chairs[1].x + 10, 1), 1 / 30); st = r.st; tipped = r.ev.tipped; }
  assert.equal(tipped, 1);
  assert.ok(Math.abs(st.chairs[1].x - (700 + CHAIRS.w + CHAIRS.apart)) < 1.5, `stopped at ${st.chairs[1].x}`);
  row.at = [300, 500];
  let own = newStretch(row);
  for (let i = 0; i < 30 * 9; i++) { const r = stepChairs(row, own, inp(510, 1), 1 / 30); own = r.st; assert.equal(r.ev.tipped, -1); }
  assert.equal(own.chairs[1].x, 500);
});

// ───────────────────────────── lip ─────────────────────────────
const FACE = H.LADDER_ROW.face, top = (s: Setting) => 1100 - H.LADDER_ROW.up[s];
/** half way up first: put over 260 px in one step he counts as respawned, and every chair starts again (W5Play) */
const upTo = (sim: RealPlay, s: Setting) => { Object.assign(sim.p, { x: FACE - 30, y: top(s) + 110, vx: 0, vy: 0, grounded: false }); sim.frame({ right: true }); };
const lipOf = (sim: RealPlay) => w5Of(sim).chairs.view[1];
for (const s of ['normal', 'easy'] as const) {
  test(`lip (${s}): from the floor below he keeps it still by facing it; his back turned, it creeps to the edge and no further`, () => {
    const sim = chairToy(H.LIP_TOY, H.lipToyLayout, s);
    sim.stand(FACE - 60, 1100);
    sim.frame({ right: true });
    for (let i = 0; i < 30 * 10; i++) sim.frame();
    assert.equal(lipOf(sim).st.chairs[0].x, FACE + 39 + H.LIP_ROW.gap, 'faced: still');
    sim.frame({ left: true });
    let least = 999;
    for (let i = 0; i < 30 * 12; i++) { sim.frame(); least = Math.min(least, lipGap(lipOf(sim).row, lipOf(sim).st.chairs[0])); }
    assert.ok(least > -0.5 && least < 1, `front ${least.toFixed(1)} px from the edge`);
  });
  test(`lip (${s}): at the edge, its seat, its front and the edge before it all toss him back to the floor below, no heart; it hops back to where it started and the ledge is open again`, () => {
    // (come up over the edge at every speed and height a jump may have there)
    let n = 0, wood = 0;
    for (const dy of [-60, -36, -20, 0, 14]) for (const dx of [-30, -10, 10, 30]) for (const vy of [0, 120, 260]) {
      const sim = chairToy(H.LIP_TOY, H.lipToyLayout, s); sim.safe = false; const was = String(hearts(sim));
      sim.stand(FACE - 60, 1100);
      sim.frame({ left: true });
      for (let i = 0; i < 30 * 14 && lipGap(lipOf(sim).row, lipOf(sim).st.chairs[0]) > 0.5; i++) sim.frame();
      upTo(sim, s);
      Object.assign(sim.p, { x: FACE + (dy > 0 || dx < 0 ? Math.min(dx, -20) : dx), y: top(s) + dy, vx: 150, vy, grounded: false, facing: 1 });
      for (let i = 0, rest = 0; i < 30 * 3 && rest < 8; i++) { sim.frame(i < 6 ? { right: true } : {}); rest = sim.p.grounded && !w5Of(sim).held ? rest + 1 : 0; }
      const st = lipOf(sim).st;
      if (sim.p.y === top(s) - CHAIRS.backUp) { wood++; continue; }
      if (!st.tossed) { assert.ok(sim.p.y >= 1000, `dy ${dy} dx ${dx} vy ${vy}: neither tossed nor down: ${sim.p.x.toFixed(0)},${sim.p.y}`); continue; }
      n++;
      assert.equal(st.tossed, 1);
      assert.equal(sim.p.y, 1100, `dy ${dy} dx ${dx}: down on the floor below`);
      assert.ok(sim.p.x < FACE && sim.p.x > FACE - 64, `at ${sim.p.x.toFixed(0)}`);
      assert.equal(String(hearts(sim)), was);
      for (let i = 0; i < 30 * 5; i++) sim.frame(i === 0 ? { right: true } : {});
      assert.ok(Math.abs(lipOf(sim).st.chairs[0].x - lipOf(sim).row.at[0]) < 1 && !lipOf(sim).st.back, 'back where it started');
    }
    assert.ok(n >= 20, `tossed ${n}, wood ${wood}`);
  });
}
test("lip: Dot's `say` comes at the first toss, by her, on Tips and on Help, and never again; on a row that is no lip chair the maker refuses it", () => {
  const SAY = 'Watch that one. Trust the other one.';
  const lay = (s: Setting): DirectLayout => { const l = H.lipToyLayout(s); return { ...l, beats: l.beats.map((b, i) => (i ? { ...b, chairs: b.chairs!.map((c) => ({ ...c, say: SAY })) } : b)) }; };
  for (const s of ['normal', 'easy'] as const) {
    const sim = chairToy(H.LIP_TOY, lay, s), said = () => sim.said.filter((q) => q.text === SAY);
    for (let n = 1; n <= 2; n++) {
      sim.stand(FACE - 60, 1100);
      sim.frame({ left: true });
      for (let i = 0; i < 30 * 20 && lipGap(lipOf(sim).row, lipOf(sim).st.chairs[0]) > 0.5; i++) sim.frame();
      assert.equal(said().length, n - 1, 'not before the toss');
      upTo(sim, s);
      Object.assign(sim.p, { x: FACE + 10, y: top(s) - 50, vx: 0, vy: 100, grounded: false });
      for (let i = 0; i < 60; i++) sim.frame();
      assert.ok(lipOf(sim).st.tossed >= 1, `toss ${n}`); // (standing him back at the start is a respawn: the count starts again)
      assert.equal(said().length, 1, `${s}: after toss ${n}`);
    }
    assert.equal(said()[0].o?.who, 'Dot');
    for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(said()[0], help), help);
  }
  assert.throws(() => chairToy(H.CARRY_TOY, (s) => { const l = H.carryToyLayout(s); return { ...l, beats: l.beats.map((b) => ({ ...b, ...(b.chairs ? { chairs: b.chairs.map((c) => ({ ...c, say: SAY })) } : {}) })) }; }, 'normal'), /is a lip chair's/);
});
test('lip, seen: both ways of holding the phone, from the floor below and up on the other chair\'s back, the chair stands whole under the progress plank, faced or creeping, and Pokey stays on the screen; planted: the view not lifted, it is behind the plank sideways (RED)', () => {
  const look = (w: number, h: number, plant: boolean) => {
    const out: number[] = [];
    for (const [x, y] of [[FACE - 60, 1100], [FACE - 300, 1100], [FACE - 118, 1100 - CHAIRS.backUp]]) {
      const sim = chairToy(H.LIP_TOY, H.lipToyLayout, 'normal'), e = sim.e as unknown as { canvas: { getBoundingClientRect(): unknown }; resizeCanvas(): void; camera: { y: number; viewportHeight: number }; zoom: number; updateCamera?: unknown };
      delete e.updateCamera; // (the harness turns the camera off)
      if (plant) (w5Of(sim).chairs as unknown as { camTop: () => null }).camTop = () => null;
      e.canvas.getBoundingClientRect = () => ({ width: w, height: h, left: 0, top: 0 });
      e.resizeCanvas();
      sim.stand(x, y);
      for (let i = 0; i < 30 * 6; i++) {
        if (y < 1100) Object.assign(sim.p, { x, y, vy: 0, grounded: true });
        sim.frame(i === 1 && x === FACE - 60 ? { left: true } : {});
        assert.ok((sim.p.y - e.camera.y) / e.camera.viewportHeight < 0.92, 'Pokey is on the screen');
      }
      out.push((top('normal') - CHAIRS.backUp - e.camera.y) * e.zoom);
    }
    return Math.min(...out);
  };
  // (the plank ends 66 css px down sideways: w5HotTea.test.ts)
  assert.ok(look(844, 390, false) > 66, `sideways, its top ${look(844, 390, false).toFixed(0)} css px down`);
  assert.ok(look(390, 844, false) > 120, `upright ${look(390, 844, false).toFixed(0)}`);
  assert.ok(look(844, 390, true) < 66, `planted: ${look(844, 390, true).toFixed(0)}`);
});
test("lip: Dot's card keeps clear of its whole way to the edge, wherever it stands on it", () => {
  const sim = chairToy(H.LIP_TOY, H.lipToyLayout, 'normal'), at = lipOf(sim).row.at[0], out: Array<{ x0: number; x1: number; y0: number; y1: number }> = [];
  (w5Of(sim).chairs as unknown as { keepOuts: (v: object, o: object[]) => void }).keepOuts({ x0: FACE - 500, x1: FACE + 500 }, out);
  assert.ok(out.some((q) => q.x0 <= FACE && q.x1 >= at + CHAIRS.w / 2 && q.y0 < top('normal') - CHAIRS.backUp && q.y1 >= top('normal')));
});
test('lip over a real drop (a gap between the lower floor and the ledge): tossed, he falls into it as from any edge, a number at every step', () => {
  const lay = (s: Setting): DirectLayout => { const l = H.lipToyLayout(s); return { ...l, beats: l.beats.map((b, i) => (i ? b : { ...b, floors: [{ ...b.floors![0], x1: FACE - 64 }] })) }; };
  const sim = chairToy(H.LIP_TOY, lay, 'normal');
  sim.stand(FACE - 90, 1100);
  sim.frame({ left: true });
  for (let i = 0; i < 30 * 14; i++) sim.frame();
  upTo(sim, 'normal');
  Object.assign(sim.p, { x: FACE + 10, y: top('normal') - 50, vx: 0, vy: 100, grounded: false });
  let low = 0, tossed = 0;
  for (let i = 0; i < 40; i++) { sim.frame(); tossed = Math.max(tossed, lipOf(sim).st.tossed); assert.ok(Number.isFinite(sim.p.x) && Number.isFinite(sim.p.y)); low = Math.max(low, sim.p.y); }
  assert.equal(tossed, 1);
  assert.ok(low > 1110, `lowest ${low.toFixed(0)}`);
});
test('lip, never stuck: a child who keeps looking back (1 s and 2 s before every jump, from every phase of the beat), and one who finds it already at the edge, is up in a few real jumps off the wooden back', (t) => {
  const out: string[] = [];
  for (const s of ['normal', 'easy'] as const) for (const look of [0, 30, 60]) {
    let most = 0, tossed = 0;
    for (let late = 0; late < 66; late += 6) for (const edge of look ? [false] : [true]) {
      const sim = chairToy(H.LIP_TOY, H.lipToyLayout, s);
      sim.stand(FACE - 60, 1100);
      sim.frame({ right: true });
      for (let i = 0; i < 30 * 30 && !chair(sim).latched; i++) sim.frame();
      assert.ok(chair(sim).latched, 'the other chair is there');
      if (edge) { sim.frame({ left: true }); for (let i = 0; i < 30 * 14; i++) sim.frame(); assert.ok(lipGap(lipOf(sim).row, lipOf(sim).st.chairs[0]) < 1); sim.frame({ right: true }); }
      for (let i = 0; i < late; i++) sim.frame();
      let tries = 0, up = false;
      while (!up && tries < 8) {
        tries++;
        if (look) { sim.frame({ left: true }); for (let i = 1; i < look; i++) sim.frame(); }
        const { back } = chairParts(w5Of(sim).chairs.view[0].row, chair(sim) as never);
        Object.assign(sim.p, { x: (back.x0 + back.x1) / 2, y: back.y, vx: 0, vy: 0, grounded: true, facing: 1 });
        for (let i = 0, rest = 0; i < 120 && rest < 6; i++) { sim.frame({ ...(i < 40 ? { right: true } : {}), ...(i !== 9 && i < 30 ? { jump: true, press: i === 0 || i === 10 } : {}) }); rest = sim.p.grounded && !w5Of(sim).held && i > 10 ? rest + 1 : 0; }
        up = sim.p.x > FACE - 20 && sim.p.y <= top(s);
      }
      assert.ok(up, `${s}, looks ${look}, phase ${late}: not up in ${tries}`);
      most = Math.max(most, tries);
      tossed += lipOf(sim).st.tossed;
    }
    out.push(`${s} looks ${(look / 30).toFixed(0)} s: at most ${most} jumps, tossed ${tossed} in 11 runs`);
  }
  t.diagnostic(`jumps: ${out.join('; ')}`);
});
test('lip, faults: no ladder under its edge; its front too near the edge to begin with; two chairs; with carry', () => {
  const lay = (f: (c: Record<string, unknown>) => Record<string, unknown>, ladder = true) => (s: Setting): DirectLayout => { const l = H.lipToyLayout(s); return { ...l, beats: l.beats.map((b, i) => ({ ...b, chairs: i ? b.chairs!.map((c) => f(c as never) as never) : ladder ? b.chairs : [] })) }; };
  const no = (f: (c: Record<string, unknown>) => Record<string, unknown>, why: RegExp, ladder = true) => assert.throws(() => chairToy(H.LIP_TOY, lay(f, ladder), 'normal'), why);
  no((c) => c, /no ladder's ledge ends/, false);
  no((c) => ({ ...c, at: [FACE + 39 + LIP.room - 10] }), /from the edge/);
  no((c) => ({ ...c, at: [FACE + 200, FACE + 400] }), /one chair on the road/);
  no((c) => ({ ...c, carry: true }), /carries him/);
  no((c) => ({ ...c, lane: 'right' }), /no ladder's ledge ends/);
});

for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
  test(`${bot} ${s}: through both, unrescued: 5-98, and 5-99 with the ledge's chair starting 60, 110 and 220 px back and the other near and far`, (t) => {
    const r = onChairToy(H.CARRY_TOY, H.carryToyLayout, s, () => castRun(bot, s, H.CARRY_TOY, 1));
    assert.ok(r.pass && r.rescues === 0, `5-98: ${r.end}, rescues ${r.rescues}`);
    const out: string[] = [];
    for (const gap of [60, 110, 220]) for (const at of [1100, 1500]) {
      let tossed = 0;
      const lay = (q: Setting) => H.lipToyLayout(q, gap, at);
      const q = onChairToy(H.LIP_TOY, lay, s, () => {
        firstTimer(H.LIP_TOY, 1, CAST_BOTS[bot][s]!, { cap: 300, dotSetting: true, onFrame: (sim) => { tossed = Math.max(tossed, lipOf(sim).st.tossed); } });
        return castRun(bot, s, H.LIP_TOY, 1);
      });
      assert.ok(q.pass && q.rescues === 0, `5-99 gap ${gap} at ${at}: ${q.end}, rescues ${q.rescues}, tossed ${tossed}`);
      assert.ok(tossed <= 5, `tossed ${tossed} times`);
      out.push(`${gap}/${at}: ${tossed}`);
    }
    t.diagnostic(`gap/other chair: tossed ${out.join(', ')}`);
  });
}

test('a room he is not in, restarted every frame, changes nothing of his: in a dining seat, in a chair, and mid-toss he goes on as if it were not (planted: a box he IS in lets go of him)', () => {
  const far = { x0: 5000, x1: 6000, y0: 0, y1: 2000 }, here = { x0: -100, x1: 9000, y0: 0, y1: 2000 };
  const play = (id: string, lay: (s: Setting) => DirectLayout, x: number, y: number, box: typeof far | null) => {
    const sim = chairToy(id, lay, 'normal'), log: string[] = [];
    sim.stand(x, y);
    sim.frame({ right: true });
    let sitting = false;
    for (let i = 0; i < 30 * 16; i++) {
      if (box) w5Of(sim).chairs.restartRoom(box);
      sim.frame();
      sitting ||= w5Of(sim).chairs.sitting;
      log.push(`${sim.p.x.toFixed(2)},${sim.p.y.toFixed(2)},${w5Of(sim).chairs.sitting},${w5Of(sim).held}`);
    }
    return { log: log.join('|'), sitting };
  };
  const seat = H.DINING_ROW.pairs[0][0] + 47;
  for (const [id, lay, x, y] of [[H.DINING_TOY, H.diningToyLayout, seat, 900 - 34], [H.CARRY_TOY, H.carryToyLayout, 1500, 900]] as const) {
    const a = play(id, lay, x, y, null), b = play(id, lay, x, y, far);
    assert.ok(a.sitting, `${id}: he sat`);
    assert.equal(b.log, a.log, id);
    assert.notEqual(play(id, lay, x, y, here).log, a.log, `${id}: planted`);
  }
  const toss = (box: typeof far | null) => {
    const sim = chairToy(H.LIP_TOY, H.lipToyLayout, 'normal'), log: string[] = [];
    sim.stand(FACE - 60, 1100);
    sim.frame({ left: true });
    for (let i = 0; i < 30 * 14; i++) sim.frame();
    upTo(sim, 'normal');
    Object.assign(sim.p, { x: FACE + 10, y: top('normal') - 50, vx: 0, vy: 100, grounded: false });
    for (let i = 0; i < 60; i++) { if (box) w5Of(sim).chairs.restartRoom(box); sim.frame(); log.push(`${sim.p.x.toFixed(2)},${sim.p.y.toFixed(2)}`); }
    assert.equal(sim.p.y, 1100);
    return log.join('|');
  };
  assert.equal(toss(far), toss(null));
});

test('a chair is HEARD as it lands behind him: a thup for each beat it hops (planted: none while it is looked at)', () => {
  const sim = chairToy(H.CHAIR_TOY, H.chairToyLayout, 'normal'), play = w5Of(sim).chairs as unknown as { step: (dt: number, h: { thup?: (near: boolean) => void }, ...r: unknown[]) => void }, step = play.step.bind(play);
  let n = 0;
  play.step = (dt, h, ...r) => { const own = h.thup; h.thup = (near) => { n++; own?.(near); }; step(dt, h, ...r); h.thup = own; };
  sim.stand(1500, 900);
  sim.frame({ right: true });
  for (let i = 0; i < 30 * 5; i++) sim.frame();
  assert.ok(n >= 2, `heard ${n}`);
  sim.frame({ left: true });
  for (let i = 0; i < 20; i++) sim.frame();
  n = 0;
  for (let i = 0; i < 30 * 4; i++) sim.frame();
  assert.equal(n, 0, 'looked at: silence');
});
