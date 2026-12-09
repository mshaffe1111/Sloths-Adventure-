/**
 * THE BUILDER'S PHRASE CHECK (ENG-34E; phraseCheck.ts, laid by direct/lay.ts, which throws on a fault by name).
 *   - GREEN on both toys (the hum toy, threadFixtureStage.ts; the bar toy and its pit row, direct/barHarness.ts), Normal and Easy.
 *   - RED on each PLANT, each setting: a note a beat too far (one thread of the creep moved a beat of his creep on; the whole creep moved
 *     on a beat, so its first note is late from the ledge); a cap row inside a phrase's reach; the bar toy's pool without its named
 *     put-back (a soft-water gap; in the pit row, a fall gap); a named put-back that lies outside the reach (a stale name).
 *   - FLOWN, never the formula alone: through the game's own InputEngine in the real engine, on both settings, every pace the check
 *     credits is no quicker than he really goes: the run of a phrase's reach, the catch of a root from a ledge and the creep to each note,
 *     and a hum climb's grab and its knots.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, RealPlay, withFixtureConfig } from './realPlay.ts';
import { InputEngine } from './inputEngine.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { BAR, BAR_TEMPO, barCfg, barToyLayout } from './direct/barHarness.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, TOY_Y, humToyBeat, humToyLayout, humToyNotes, humToyWater, threadFixtureLevel } from './threadFixtureStage.ts';
import { COUNT_IN_FLOOR, MET_HANGING, REACH, STAND_SHORT, flightShort, phraseFaults, phraseReach, putBackFaults, type PlannedNote } from './phraseCheck.ts';
import { BODY_W } from './narrowBank.ts';
import { barLevel } from './direct/barHarness.ts';
import { onHum, type HumEvent, type HumNote } from './thread.ts';
import { ROOT_SPEED } from './rope.ts';
import type { Platform } from './types.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const humCfg = threadFixtureLevel(HUM_FIXTURE_ID);
/** the lay's verdict: 'laid', or its fault text */
function lay(cfg: typeof barCfg, L: DirectLayout, s: Setting): string {
  try { layDirect(cfg, L, s); return 'laid'; } catch (e) { return (e as Error).message; }
}
const clone = (L: DirectLayout): DirectLayout => structuredClone(L);
/** the hum toy with its creep threads moved on (px): all of them, or the one at index `only` */
/** the creep moved this far on from its ledge (px): past what a run from the ledge and a catch can reach by its first note's beat */
const FAR = 1100;
function creepMoved(s: Setting, by: number, only?: number): DirectLayout {
  const L = clone(humToyLayout(s));
  const creep = L.beats.find((b) => b.ledges?.some((l) => l.id === 'creep'))!;
  creep.threads!.forEach((t, i) => { if (only === undefined || i === only) t.x += by; });
  return L;
}

test('GREEN: both toys lay on both settings (the hum toy as laid; the bar toy and its pit row with the pool named as the start ledge\'s put-back)', () => {
  const rows: string[] = [];
  for (const s of SETTINGS) {
    rows.push(`hum ${s}: ${lay(humCfg, humToyLayout(s), s)}`);
    rows.push(`bar ${s}: ${lay(barCfg, barToyLayout(s), s)}`);
    rows.push(`bar pit ${s}: ${lay(barCfg, barToyLayout(s, { pit: true }), s)}`);
  }
  console.log(`# phrase check, the toys: ${rows.join('; ')}`);
  assert.deepEqual(rows.filter((r) => !r.endsWith(': laid')), []);
});

test(`PLANT a note a beat too far: one creep thread moved a beat of his creep on, and the whole creep (its floor and water with it) moved ${FAR} px on from its ledge (its first note late from the ledge): refused by name, each setting`, () => {
  for (const s of SETTINGS) {
    const beatPx = ROOT_SPEED * humToyBeat(s);
    const one = lay(humCfg, creepMoved(s, beatPx, 2), s);
    // (the whole creep, its floor and its water moved FAR px on from its ledge: caught over ground, and its first note still late)
    const far = creepMoved(s, FAR);
    far.beats[0].floors![0].x1 += FAR;
    far.beats[1].softWater![0].x0 += FAR;
    const all = lay(humCfg, far, s);
    const x2 = Math.round(humToyLayout(s).beats[1].threads![2].x + beatPx), x0 = Math.round(humToyLayout(s).beats[1].threads![0].x + FAR);
    console.log(`# plant, a note a beat too far (${s}): ${one}\n# plant, the creep ${FAR} px on (${s}): ${all.slice(0, 400)}`);
    assert.match(one, new RegExp(`the listening ledge 'creep' \\(${s === 'easy' ? 'Easy' : 'Normal'}\\): the note of the thread at x ${x2}, beat ${HUM_TOY.countIn + 2} is reached .* late, \\d+ px too far`));
    assert.match(all, new RegExp(`the note of the thread at x ${x0}, beat ${HUM_TOY.countIn} is reached .* late`));
    // (a hair inside: moved one px less than a step of his creep later is still on its beat)
    assert.equal(lay(humCfg, creepMoved(s, 2, 2), s), 'laid', `${s}: a thread 2 px on is still on its beat`);
  }
});

test("PLANT the OLD creep (its floor ending at the ledge's lip, x 1700, the water from there under the root): its first catch is only a jump off a lip over water, refused by name, each setting; the toy as laid runs its floor to its first note", () => {
  for (const s of SETTINGS) {
    const L = clone(humToyLayout(s));
    const A = L.beats[0], B = L.beats[1];
    A.floors![0].x1 = HUM_TOY.ledge[1];
    B.softWater![0].x0 = HUM_TOY.ledge[1];
    const got = lay(humCfg, L, s);
    console.log(`# plant, the old creep (${s}): ${got}`);
    const n1 = humToyNotes(s)[0], need = HUM_TOY.root[0] + COUNT_IN_FLOOR * (n1 - HUM_TOY.root[0]);
    assert.match(got, new RegExp(`the listening ledge 'creep' \\((Normal|Easy)\\): its first catch, the root at x ${HUM_TOY.root[0]}-${HUM_TOY.root[1]}, has no floor under ${COUNT_IN_FLOOR * 100}% of its count-in stretch \\(x ${HUM_TOY.root[0]}-${Math.round(need)} of ${HUM_TOY.root[0]}-${Math.round(n1)}\\): it can be caught only by a jump off a lip over water or a pit`));
    // (the toy as laid: its floor ends a running jump's flight short of its first note, its water starts there; HUM_TOY.water[0] is open water on both)
    const end = humToyLayout(s).beats[0].floors![0].x1;
    console.log(`# the toy (${s}): floor to x ${end.toFixed(1)} = the first note ${n1.toFixed(1)} - flightShort ${flightShort(s === 'easy').toFixed(1)}; the count-in ${HUM_TOY.root[0]}-${n1.toFixed(1)} is ${Math.round((100 * (end - HUM_TOY.root[0])) / (n1 - HUM_TOY.root[0]))}% over floor`);
    assert.ok(Math.abs(end - (n1 - flightShort(s === 'easy'))) < 1e-9);
    assert.ok(humToyWater(s)[0] <= HUM_TOY.water[0] + 1e-9 && HUM_TOY.water[0] - humToyWater('easy')[0] < 1, `${s}: the water starts at ${humToyWater(s)[0]}, HUM_TOY.water[0] is ${HUM_TOY.water[0]}`);
  }
});

test('PLANT the creep as it stood at 6ebf82223 (its floor run on to the first note): the first note is met on foot, refused by name (0b), each setting', () => {
  for (const s of SETTINGS) {
    const L = clone(humToyLayout(s));
    L.beats[0].floors![0].x1 = humToyNotes(s)[0];
    L.beats[1].softWater![0].x0 = humToyNotes(s)[0];
    const got = lay(humCfg, L, s);
    console.log(`# plant, the creep's tails low (${s}): ${got}`);
    assert.match(got, new RegExp(`the listening ledge 'creep' \\((Normal|Easy)\\): the note of the thread at x ${Math.round(humToyNotes(s)[0])}, beat ${HUM_TOY.countIn}: a crept note is met only hanging.*; a standing body on the floor at y ${TOY_Y.low} \\(x 0-${Math.round(humToyNotes(s)[0])}\\) reaches it`));
    // (only the first is over the floor: the rest hang over the water)
    assert.equal((got.match(/a standing body on the floor/g) ?? []).length, 1);
    // dea7feea9's toy: its floor ending a standing reach short of the first note: a running lip jump from it flies into the note
    const D = clone(humToyLayout(s));
    D.beats[0].floors![0].x1 = humToyNotes(s)[0] - STAND_SHORT;
    D.beats[1].softWater![0].x0 = humToyNotes(s)[0] - STAND_SHORT;
    const dea = lay(humCfg, D, s);
    console.log(`# plant, dea7feea9's floor end (${s}): ${dea}`);
    assert.match(dea, new RegExp(`the note of the thread at x ${Math.round(humToyNotes(s)[0])}, beat ${HUM_TOY.countIn}: a crept note is met only hanging.*; a running lip jump from the floor ending at x ${Math.round(humToyNotes(s)[0] - STAND_SHORT)} under its root flies 117 px before he holds \\(32 px to the note\\)`));
    assert.ok(dea.includes(MET_HANGING));
  }
});

test(`FLOWN: REACH.carry is the flight's: from the hum toy's floor end at a full run, a held press from 10 frames before his last grounded frame to the engine's last forgiveness frame after it, the furthest he gets past the end before he holds the root (${REACH.carry.normal} px Normal, ${REACH.carry.easy} Easy), each setting`, () => {
  withHum(() => {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const end = humToyWater(s)[0];
      const fly = (press: number | null) => {
        const sim = new RealPlay(HUM_FIXTURE_ID, 1);
        sim.stand(end - 300, TOY_Y.low);
        const inp = rig(sim);
        inp.triggerTouchMove('right');
        let lastG = -1, gone = false, hold = NaN;
        for (let f = 0; f < 200; f++) {
          if (press !== null && f === press) inp.triggerTouchUp(0, 220);
          frame(sim);
          if (!gone && sim.p.grounded) lastG = f;
          if (!sim.p.grounded && sim.p.x > end) gone = true;
          if (sim.p.hanging) { hold = sim.p.x - end; break; }
          // (a splash put him back: this press caught nothing from the floor's end)
          if (gone && sim.p.x < end - 100) break;
        }
        return { lastG, hold };
      };
      const g = fly(null).lastG;
      const by: string[] = [];
      let most = -Infinity;
      for (let k = -10; k <= 8; k++) {
        const h = fly(g + k).hold;
        by.push(`${k >= 0 ? '+' : ''}${k}f ${Number.isNaN(h) ? 'miss' : h.toFixed(1)}`);
        if (!Number.isNaN(h)) most = Math.max(most, h);
      }
      console.log(`# flown carry (${s}): the most ${most.toFixed(1)} px past the floor's end before he holds; by press frame from his last grounded one: ${by.join(', ')}`);
      assert.ok(Math.abs(most - REACH.carry[s]) <= 1, `${s}: flown ${most.toFixed(1)}, REACH.carry ${REACH.carry[s]}`);
    }
  });
});

test('putBack is for TOYS ONLY: no stage in the shipping registry names one; PLANT a registered stage that does (the bar toy under another id): refused by name', () => {
  const now = putBackFaults(DIRECT_LEVELS);
  console.log(`# the registry (${Object.keys(DIRECT_LEVELS).join(', ')}): ${now.length ? now.join('; ') : 'no putBack'}`);
  assert.deepEqual(now, []);
  const planted = putBackFaults({ ...DIRECT_LEVELS, 'x-planted': barLevel() });
  console.log(`# plant, a registered stage naming a putBack: ${planted.join('; ')}`);
  assert.equal(planted.length, 2);
  assert.match(planted[0], /direct level x-planted \(layout 1, normal\): the listening ledge 'start' names a put-back stretch: putBack is for toys only, never a shipped stage/);
});

test('PLANT a cap row inside a phrase\'s reach (the bar toy\'s caps moved to just past its pool): refused by name, each setting', () => {
  for (const s of SETTINGS) {
    const L = clone(barToyLayout(s));
    const caps = L.beats.find((b) => b.caps)!.caps!;
    const by = 1300 - caps[0].x;
    for (const c of caps) c.x += by;
    const got = lay(barCfg, L, s);
    console.log(`# plant, a cap row in reach (${s}): ${got}`);
    assert.match(got, /the listening ledge 'start' \((Normal|Easy)\): a cap row at x 1300, 1500, 1700 lies within its phrase's reach in time/);
  }
});

test('PLANT the bar toy without its named put-back: the pool is a soft-water gap in reach, the pit row\'s a fall gap; and a STALE name (a stretch outside the reach) is refused; each setting', () => {
  for (const s of SETTINGS) {
    const R = Math.round(BAR.ledge.x1 + phraseReach(BAR.ledge, BAR_TEMPO, s === 'easy'));
    for (const pit of [false, true]) {
      const L = clone(barToyLayout(s, { pit }));
      delete (L.beats[0].ledges![0] as { putBack?: unknown }).putBack;
      const got = lay(barCfg, L, s);
      console.log(`# plant, no named put-back (${s}${pit ? ', pit' : ''}): ${got}`);
      assert.match(got, new RegExp(`the listening ledge 'start' \\((Normal|Easy)\\): a ${pit ? 'fall gap' : 'soft-water gap'} at x ${BAR.pool.x0}-${BAR.pool.x1} lies within its phrase's reach in time \\(2 bars at a full run: \\d+ px, to x ${R}\\)`));
    }
    const L = clone(barToyLayout(s));
    L.beats[0].ledges![0].putBack = [{ x0: 5000, x1: 5080 }];
    const got = lay(barCfg, L, s);
    console.log(`# plant, a stale put-back name (${s}): ${got}`);
    assert.match(got, /its put-back stretch x 5000-5080 is not ahead of it inside its phrase's reach in time .*: a stale name, refused/);
    assert.match(got, /a soft-water gap at x 1000-1080/);
  }
});

// ───────────────────────────── FLOWN: the real engine, the game's own InputEngine ─────────────────────────────

function rig(sim: RealPlay): InputEngine {
  const inp = new InputEngine();
  inp.source = 'pad';
  sim.e.input = inp;
  inp.clearAll();
  return inp;
}
function frame(sim: RealPlay) {
  sim.p.invincibleTimer = 1e9;
  sim.e.update(DT);
}
function withHum<T>(fn: () => T): T {
  DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
  try { return withFixtureConfig(humCfg, fn); } finally { delete DIRECT_LEVELS[HUM_FIXTURE_ID]; setDifficulty('normal'); }
}
function plan(s: Setting): PlannedNote[] {
  const st = layDirect(humCfg, humToyLayout(s), s);
  const out: PlannedNote[] = [];
  assert.deepEqual(phraseFaults({ platforms: st.platforms, vines: st.vines, ropes: st.ropes ?? [], threads: st.threads ?? [], safeWater: st.safeWater, width: humToyLayout(s).width }, st.ledges ?? [], HUM_TEMPO, s === 'easy', out), []);
  return out;
}

test(`FLOWN: standing, his middle never gets more than half his body (BODY_W / 2 = ${BODY_W / 2} px) past a floor's end, running up to it or nudging, each setting (STAND_SHORT's ground)`, () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    for (const how of ['run', 'nudge'] as const) {
      const sim = new RealPlay('1-1', 1);
      sim.bare([{ id: 1, x: 0, y: 5000, width: 2000, height: 600, type: 'solid' } as Platform]);
      sim.stand(how === 'run' ? 1500 : 1960, 5000);
      const inp = rig(sim);
      let most = -Infinity;
      for (let f = 0; f < 200; f++) {
        inp.triggerTouchMove(how === 'run' || f % 6 === 0 ? 'right' : 'none');
        frame(sim);
        if (sim.p.grounded) most = Math.max(most, sim.p.x - 2000);
      }
      console.log(`# flown stand (${s}, ${how}): his middle at most ${most.toFixed(2)} px past the floor's end standing; half his body ${BODY_W / 2}; STAND_SHORT ${STAND_SHORT.toFixed(1)}`);
      assert.ok(most <= BODY_W / 2, `${s} ${how}: ${most} px past the end standing`);
    }
  }
  setDifficulty('normal');
});

test('FLOWN: his full run for a phrase\'s reach in time (a bar and its bars) never goes past the reach the check holds hazards in, each setting', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    for (const bars of [1, 4]) {
      const sim = new RealPlay('1-1', 1);
      sim.bare([{ id: 1, x: 0, y: 5000, width: 40000, height: 600, type: 'solid' } as Platform]);
      sim.stand(1000, 5000);
      const inp = rig(sim);
      inp.triggerTouchMove('right');
      const T = (bars + 1) * (s === 'easy' ? BAR_TEMPO.bar * BAR_TEMPO.easyStretch : BAR_TEMPO.bar);
      while (sim.t < T - 1e-9) frame(sim);
      const ran = sim.p.x - 1000, R = phraseReach({ bars }, BAR_TEMPO, s === 'easy');
      console.log(`# flown run (${s}, ${bars} bar${bars > 1 ? 's' : ''}): ${ran.toFixed(1)} px in ${T.toFixed(2)} s from a stand; the check's reach ${R.toFixed(1)} px`);
      assert.ok(ran <= R + 1e-6, `${s}: he ran ${ran} px, past the reach ${R}`);
    }
  }
  setDifficulty('normal');
});

test('FLOWN: from the creep ledge, a running jump catches the root and a held creep meets every note no later than the check credits (the catch within REACH.catch; each note after the one before within its credited creep), each setting', () => {
  withHum(() => {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const credited = plan(s).filter((n) => n.ledge === 'creep');
      // (the credited route: a run on the floor under the root to near the first note, a running jump to catch it there)
      for (const jumpAt of [Math.round(humToyWater(s)[0]) - 30, Math.round(humToyWater(s)[0]) - 10]) {
        const sim = new RealPlay(HUM_FIXTURE_ID, 1);
        const heard: HumEvent[] = [];
        onHum(sim.stage, (e) => heard.push(e));
        sim.stand(HUM_TOY.ledge[0] + 40, TOY_Y.low);
        const inp = rig(sim);
        inp.triggerTouchMove('right');
        let pressT = NaN, holdT = NaN, offT = NaN;
        for (let f = 0; f < 600 && heard.filter((e) => e.kind === 'note' && e.phrase === 'creep').length < credited.length; f++) {
          if (Number.isNaN(pressT) && sim.p.x >= jumpAt) { inp.triggerTouchUp(0, 220); pressT = sim.t; }
          const was = sim.t;
          frame(sim);
          if (Number.isNaN(holdT) && sim.p.hanging) holdT = sim.t;
          // (the step-off: he takes hold over the ledge, or his middle passes its end: phrase.ts BarRun.step)
          if (Number.isNaN(offT) && (sim.p.hanging || sim.p.x > HUM_TOY.ledge[1])) offT = was;
        }
        const got = heard.filter((e): e is HumNote => e.kind === 'note' && e.phrase === 'creep');
        const catchS = holdT - pressT;
        const flown = got.map((n, i) => n.t - (i ? got[i - 1].t : offT));
        console.log(`# flown creep (${s}, jump at x ${jumpAt}): catch ${catchS.toFixed(3)} s (credited ${REACH.catch}); flown ${flown.map((v) => v.toFixed(3)).join(', ')} s; credited ${credited.map((n) => n.go.toFixed(3)).join(', ')} s`);
        assert.equal(got.length, credited.length, `${s}: he met ${got.length} of ${credited.length} notes`);
        assert.ok(catchS <= REACH.catch + 1e-9, `${s}: the catch took ${catchS} s, over the ${REACH.catch} credited`);
        flown.forEach((v, i) => assert.ok(v <= credited[i].go + 1e-3, `${s}: note ${i + 1} took ${v.toFixed(3)} s flown, the check credits ${credited[i].go.toFixed(3)} s`));
      }
    }
  });
});

test('FLOWN: on the climb ledge, the hum climb is grabbed where he stands and each knot comes a beat after the one before, as credited, each setting', () => {
  withHum(() => {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const credited = plan(s).filter((n) => n.ledge === 'climb');
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      const heard: HumEvent[] = [];
      onHum(sim.stage, (e) => heard.push(e));
      sim.stand(HUM_TOY.climb - 8, TOY_Y.low);
      const inp = rig(sim);
      for (let f = 0; f < 10; f++) frame(sim);
      inp.triggerTouchClimb(-1);
      const off = sim.t;
      for (let f = 0; f < 300 && heard.filter((e) => e.kind === 'note' && e.phrase === 'climb').length < credited.length; f++) frame(sim);
      const got = heard.filter((e): e is HumNote => e.kind === 'note' && e.phrase === 'climb');
      const flown = got.map((n, i) => n.t - (i ? got[i - 1].t : off));
      console.log(`# flown climb (${s}): ${got.map((n) => n.how).join(', ')}; flown ${flown.map((v) => v.toFixed(3)).join(', ')} s; credited ${credited.map((n) => n.go.toFixed(3)).join(', ')} s`);
      assert.equal(got.length, credited.length);
      flown.forEach((v, i) => assert.ok(v <= credited[i].go + DT + 1e-3, `${s}: climb note ${i + 1} took ${v.toFixed(3)} s flown, credited ${credited[i].go.toFixed(3)} s`));
    }
  });
});
