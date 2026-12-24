/**
 * 3-2 as a DIRECT level (direct/level32.ts): its own bar, read from its file's plain data and from the stage the loader hands the engine.
 *   - the registry: '3-2' comes from its file; a stage that is not listed is built exactly as with no registry at all (three samples, whole);
 *   - the design's 12 beats in order; Easy never harder in any number; each first thing taught 800+ px before it, nothing new that
 *     hurts between; the first prowler walks away; flags before beats 5 and 9, the heart after 9; no place he can be stranded.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import { FERN_W, layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { EASY_32, LEVEL_32, LINES_32, NORMAL_32 } from './direct/level32.ts';
import { W3_TIPS } from './gen2/worlds/w3.ts';
import { OCELOT } from './predators/world3.ts';
import { HANG_DROP, ROOT_SPEED, ROPE_OVERLAP } from './rope.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { PAD_HOP_MS } from './padControl.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { rolledSample } from './rolledSample.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = (id: string) => ({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_32.layouts[0][s];
const beat = (s: Setting, n: number): Beat => L(s).beats.find((b) => b.name.startsWith(`${n} `))!;
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
/** the floor a prowler watches: its round and its sight ahead past each end */
const watch = (a: { min: number; max: number }) => [a.min - OCELOT.sight.ahead, a.max + OCELOT.sight.ahead] as const;
/** the stage as JSON, whole (a function or a cycle would throw: a stage is data) */
const whole = (id: string, s: Setting) => JSON.stringify(generateStage(cfg(id), s));

test('the registry: 3-2 is its hand-made file on both settings, the same stage on every build', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg('3-2'), s);
    assert.equal(st.direct, true, `${s}: 3-2 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg('3-2'), L(s)))), `${s}: the loader changed what the file placed`);
    assert.equal(whole('3-2', s), whole('3-2', s), `${s}: two builds differ`);
  }
  assert.equal(directStage({ ...cfg('3-2'), secret: true } as never, 'normal'), undefined, "a world's secret stage is never a direct level");
});

test('a stage that is not in the registry gets exactly the stage it got before (three samples, compared whole, both settings)', () => {
  // (the old climb builder, found BY PROPERTY: the first climb the registry does not list that the old chain builder made (meta.ascentChain). It sampled a hand-made one
  //  (HAND_STAGES) until World 7's were laid by hand and none of those was left unlisted, 12-24; the hand builder itself is asked below, with the registry emptied. None found
  //  is a failure, never a skip)
  const oldClimb = generateAllLevels().find((l) => !l.secret && l.objectiveType === 'ascent' && !DIRECT_LEVELS[l.id] && generateStage(l, 'normal').meta?.ascentChain?.length)?.id;
  if (!oldClimb) throw new Error('no climb is left on the old builder to sample');
  const SAMPLES = ['1-2', oldClimb, rolledSample('6-3', '8-3', '8-5')];
  for (const id of SAMPLES) assert.equal(DIRECT_LEVELS[id], undefined, `${id} is a direct level: pick another sample`);
  const withIt = SAMPLES.map((id) => SETTINGS.map((s) => whole(id, s)));
  // (the registry emptied: the loader as it was before any direct level)
  const kept = { ...DIRECT_LEVELS };
  for (const k of Object.keys(DIRECT_LEVELS)) delete DIRECT_LEVELS[k];
  try {
    SAMPLES.forEach((id, i) => SETTINGS.forEach((s, j) => assert.equal(whole(id, s), withIt[i][j], `${id} ${s}: the registry changed a stage it does not list`)));
    // (and the registry is the only switch: with no entry, 3-2 is the old hand build again)
    assert.notEqual(generateStage(cfg('3-2'), 'normal').direct, true);
  } finally {
    Object.assign(DIRECT_LEVELS, kept);
  }
  assert.equal(generateStage(cfg('3-2'), 'normal').direct, true);
});

test("the words are the story keeper's, verbatim (the same lines World 3's kit holds), and each is said once", () => {
  assert.equal(LINES_32.hang, W3_TIPS['3-2.teach.hang']);
  assert.equal(LINES_32.still, W3_TIPS['3-2.teach.still']);
  assert.equal(LINES_32.glow, W3_TIPS['3-2.teach.glow']);
  assert.equal(LINES_32.note, W3_TIPS['3-2.dot.note']);
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').map((x) => x.text).sort(), Object.values(LINES_32).sort(), `${s}: a line that is not 3-2's, or one said twice`);
});

test("the design's 12 beats, in order, end to end with no hole (both settings the same stretches)", () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.filter((b) => /^\d+ /.test(b.name)).map((b) => Number(b.name.split(' ')[0])), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], `${s}: the beats`);
    assert.equal(B[0].x0, 0);
    B.forEach((b, i) => i && assert.equal(b.x0, B[i - 1].x1, `${s}: a hole or an overlap before "${b.name}"`));
    assert.equal(B[B.length - 1].x1, L(s).width);
    // (what each beat is, by what stands in it: the design's table)
    assert.equal(beat(s, 1).roots!.length, 1, 'beat 1: one root');
    assert.equal(beat(s, 1).animals, undefined, 'beat 1: nothing below');
    assert.equal(beat(s, 3).roots![0].required, true, 'beat 3: the root is the way over the stream');
    assert.equal(beat(s, 4).climbs!.length, 1, 'beat 4: the climb');
    assert.equal(beat(s, 5).animals!.length, 1, 'beat 5: one prowler');
    assert.equal(beat(s, 5).dark![0].patches, undefined, 'beat 5: all dark, no patch');
    assert.ok(beat(s, 7).ferns!.length >= 2, 'beat 7: fern to fern');
    assert.equal(beat(s, 8).dark, undefined, 'beat 8: lit');
    assert.ok(beat(s, 8).ferns!.length >= 2 && beat(s, 8).animals!.length === 1, 'beat 8: ferns and one prowler');
    assert.ok(beat(s, 9).dark![0].patches!.length >= 1, 'beat 9: the glow patches');
    const longest = Math.max(...all(s, 'roots').map((r) => r.x1 - r.x0));
    assert.equal(beat(s, 10).roots![0].x1 - beat(s, 10).roots![0].x0, longest, 'beat 10: the longest root');
    assert.ok(L(s).exit.x > beat(s, 11).x0, 'beat 11: the shrine');
  }
  assert.deepEqual(L('easy').beats.map((b) => [b.name, b.x0, b.x1]), L('normal').beats.map((b) => [b.name, b.x0, b.x1]));
});

test("the design's flown numbers: roots 190 Normal / 170 Easy, patches r 90 / r 60, the prowlers as its table says", () => {
  assert.deepEqual([NORMAL_32.rootUp, EASY_32.rootUp, NORMAL_32.ring, EASY_32.ring], [190, 170, 90, 60]);
  for (const [s, n] of [['normal', NORMAL_32], ['easy', EASY_32]] as const) {
    for (const r of all(s, 'roots')) assert.equal(r.up, n.rootUp, `${s}: a root at ${r.x0} is ${r.up} px up`);
    for (const p of all(s, 'dark').flatMap((d) => d.patches ?? [])) assert.equal(p.r, n.ring, `${s}: a patch at ${p.x}`);
  }
  // (beat 9: two patches and two prowlers, Easy one of each; beat 10: three prowlers, Easy one)
  assert.deepEqual([NORMAL_32.combine.patches.length, NORMAL_32.combine.prowlers.length, EASY_32.combine.patches.length, EASY_32.combine.prowlers.length], [2, 2, 1, 1]);
  assert.deepEqual([NORMAL_32.den.prowlers.length, EASY_32.den.prowlers.length], [3, 1]);
  // (a patch hangs ON its root: inside its ends)
  for (const s of SETTINGS) for (const b of L(s).beats) for (const p of (b.dark ?? []).flatMap((d) => d.patches ?? [])) assert.ok(b.roots!.some((r) => p.x > r.x0 && p.x < r.x1 && p.root === r.floor - r.up), `${s}: the patch at ${p.x} hangs on no root`);
});

test('Easy is never harder in any number', () => {
  const N = L('normal'), E = L('easy');
  assert.ok(EASY_32.rootUp <= NORMAL_32.rootUp && EASY_32.ring <= NORMAL_32.ring);
  // (the ground, the roots' ends, the ferns: the same; Easy's roots are only lower)
  assert.deepEqual(all('easy', 'floors'), all('normal', 'floors'));
  assert.deepEqual(all('easy', 'roots').map((r) => [r.x0, r.x1, r.floor]), all('normal', 'roots').map((r) => [r.x0, r.x1, r.floor]));
  assert.deepEqual(all('easy', 'ferns'), all('normal', 'ferns'));
  // (every Easy prowler and patch is one of Normal's, never a new one, never more)
  const key = (o: object) => JSON.stringify(o);
  const nA = new Set(all('normal', 'animals').map(key)), nP = new Set(all('normal', 'dark').flatMap((d) => d.patches ?? []).map((p) => p.x));
  for (const a of all('easy', 'animals')) assert.ok(nA.has(key(a)), `Easy has a prowler Normal has not: ${key(a)}`);
  for (const p of all('easy', 'dark').flatMap((d) => d.patches ?? [])) assert.ok(nP.has(p.x), `Easy has a patch Normal has not at ${p.x}`);
  N.beats.forEach((b, i) => assert.ok((E.beats[i].animals?.length ?? 0) <= (b.animals?.length ?? 0), `Easy has more prowlers in "${b.name}"`));
  // (never fewer flags or hearts, and the same safe stream)
  assert.deepEqual(all('easy', 'flags'), all('normal', 'flags'));
  const eH = new Set(all('easy', 'hearts').map(key));
  for (const h of all('normal', 'hearts')) assert.ok(eH.has(key(h)), `Easy lacks Normal's heart at ${h.x}`);
  assert.deepEqual(E.beats.map((b) => b.softWater), N.beats.map((b) => b.softWater));
});

test('each first thing is taught 800+ px before it, nothing new that hurts between; the first prowler walks AWAY', () => {
  for (const s of SETTINGS) {
    const says = all(s, 'says'), at = (text: string) => says.find((x) => x.text === text)!;
    const animals = all(s, 'animals').sort((a, b) => a.min - b.min), patches = all(s, 'dark').flatMap((d) => d.patches ?? []).sort((a, b) => a.x - b.x);
    const firstRoot = Math.min(...all(s, 'roots').map((r) => r.x0));
    // (what hurts, each by its kind and the stretch it hurts in)
    const hurts = [...animals.map((a) => ({ kind: 'prowler', x0: watch(a)[0], x1: watch(a)[1] })), ...patches.map((p) => ({ kind: 'patch', x0: p.x - p.r, x1: p.x + p.r }))];
    const TAUGHT: Array<[string, typeof says[number], number]> = [
      ['the root', at(LINES_32.hang), firstRoot],
      ['the prowler', at(LINES_32.still), watch(animals[0])[0]],
      ['the lit patch', at(LINES_32.glow), patches[0].x - patches[0].r],
    ];
    for (const [what, line, thing] of TAUGHT) {
      assert.equal(line.teach, true, `${s}: ${what}'s line is not a teach line`);
      assert.ok(thing - line.x >= 800, `${s}: ${what} is taught ${thing - line.x} px before it (800+)`);
      // (between the line and its thing: nothing that hurts of a kind he has not met before the line)
      for (const h of hurts.filter((h) => h.x1 > line.x && h.x0 < thing)) {
        const firstOfKind = Math.min(...hurts.filter((q) => q.kind === h.kind).map((q) => q.x0));
        assert.ok(firstOfKind < line.x, `${s}: a ${h.kind} at ${h.x0} stands between ${what}'s teach (${line.x}) and ${what} (${thing}), never met before`);
      }
    }
    // (nothing hurts before the first teach's thing at all, and the first root has nothing under it)
    assert.ok(hurts.every((h) => h.x0 > all(s, 'roots').sort((a, b) => a.x0 - b.x0)[0].x1), `${s}: something hurts at or before the first root`);
    // (the first prowler: it starts walking away from where he comes in, and its root begins and ends outside its watch, all dark)
    const first = animals[0], root5 = beat(s, 5).roots![0];
    assert.equal(first.facing, 1, `${s}: the first prowler does not start out walking away`);
    assert.ok(root5.x0 < watch(first)[0] && root5.x1 > watch(first)[1], `${s}: the first prowler's root does not span its watch`);
    // (and on its root he is out of its sight: his feet hang more than its sight up over its floor, both settings)
    assert.ok(root5.up - HANG_DROP > OCELOT.sight.up!, `${s}: hanging feet ${root5.up - HANG_DROP} px up are inside its sight up (${OCELOT.sight.up})`);
  }
});

test('flags before beats 5 and 9, the heart after 9, flags under 2300 px apart from the start and the last under 2000 from the shrine (the hand-built rule, levels.test.ts), never on a floor a prowler watches; on Easy a heart by every flag', () => {
  for (const s of SETTINGS) {
    const flags = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    const b5 = beat(s, 5), b9 = beat(s, 9), b10 = beat(s, 10);
    const lastBefore = (x: number) => Math.max(...flags.filter((f) => f < x));
    assert.ok(b5.x0 - lastBefore(b5.x0) <= 600, `${s}: no flag just before beat 5 (the last is ${b5.x0 - lastBefore(b5.x0)} px back)`);
    assert.ok(b9.x0 - lastBefore(b9.x0) <= 600, `${s}: no flag just before beat 9 (the last is ${b9.x0 - lastBefore(b9.x0)} px back)`);
    assert.ok(all(s, 'hearts').some((h) => h.x > b9.x1 && h.x < b10.x0), `${s}: no heart after beat 9`);
    [0, ...flags].forEach((x, i, a) => i && assert.ok(x - a[i - 1] < 2300, `${s}: ${x - a[i - 1]} px between the flags at ${a[i - 1]} and ${x}`));
    assert.ok(L(s).exit.x - flags[flags.length - 1] < 2000, `${s}: the last flag is ${L(s).exit.x - flags[flags.length - 1]} px from the shrine`);
    if (s === 'easy') for (const f of all(s, 'flags')) assert.ok(all(s, 'hearts').some((h) => Math.abs(h.x - f.x) < 260), `easy: no heart by the flag at ${f.x}`);
    for (const f of all(s, 'flags')) for (const a of all(s, 'animals')) assert.ok(f.x < watch(a)[0] || f.x > watch(a)[1] || f.floor !== a.floor, `${s}: the flag at ${f.x} stands on the floor the prowler at ${a.x} watches`);
  }
});

test('no place he can be stranded: every rise is a plain jump or has a climb, every gap is soft water under a root he can reach from both banks', () => {
  /** a plain jump's rise he always makes (px): a step of the design, well under a single's reach */
  const STEP_MAX = 100;
  for (const s of SETTINGS) {
    const floors = all(s, 'floors').sort((a, b) => a.x0 - b.x0);
    floors.forEach((f, i) => {
      if (!i) return;
      const was = floors[i - 1];
      if (f.x0 > was.x1) {
        const soft = all(s, 'softWater').find((w) => w.x0 <= was.x1 && w.x1 >= f.x0);
        assert.ok(soft, `${s}: the gap ${was.x1}..${f.x0} is not soft water`);
        // (and it sets him back on ground that is there: a bank, or an island's fern)
        assert.equal(floorAt(s, soft.back.x), soft.back.floor, `${s}: the gap ${was.x1}..${f.x0} sets him back at ${soft.back.x}, where no floor is`);
        // (a required root runs over the whole gap; no jump crosses it: the longest double jump at a full run is 341 px, flown)
        assert.ok(all(s, 'roots').some((r) => r.required && r.x0 <= was.x1 - ROPE_OVERLAP && r.x1 >= f.x0 + ROPE_OVERLAP), `${s}: no root runs over the gap ${was.x1}..${f.x0}`);
        assert.ok(f.x0 - was.x1 >= 420, `${s}: the gap ${was.x1}..${f.x0} is ${f.x0 - was.x1} px: a double jump could cross it`);
        return;
      }
      assert.equal(f.x0, was.x1, `${s}: floors overlap at ${f.x0}`);
      const rise = was.y - f.y;
      if (Math.abs(rise) > STEP_MAX) assert.ok(all(s, 'climbs').some((c) => Math.abs(c.x - f.x0) < 40 && c.top === Math.min(f.y, was.y) && c.bottom === Math.max(f.y, was.y)), `${s}: a ${rise} px rise at ${f.x0} with no climb`);
    });
    // (each required root's ends lie over a ledge by the engine's own overlap, ROPE_OVERLAP: what levelCheck.ts reads as a rope that
    //  joins two ledges; its near end's ledge ends there, its far end's ledge starts there)
    for (const r of all(s, 'roots').filter((q) => q.required)) {
      assert.ok(floors.some((f) => f.x1 === r.x0 + ROPE_OVERLAP && f.y === r.floor), `${s}: the root at ${r.x0} does not start ${ROPE_OVERLAP} px over a ledge's end`);
      assert.ok(floors.some((f) => f.x0 === r.x1 - ROPE_OVERLAP && f.y === r.floor), `${s}: the root at ${r.x0} does not end ${ROPE_OVERLAP} px over a ledge's start`);
    }
    // (every root can be caught from the floor under it: within a held jump on Normal, a tap on Easy, and its hang clears the floor)
    for (const r of all(s, 'roots')) assert.ok(r.up <= 190 && r.up - HANG_DROP >= 60, `${s}: the root at ${r.x0}`);
    // (the stage as laid has what the file says: every row became the engine's record)
    const st = layDirect(cfg('3-2'), L(s));
    assert.equal(st.ropes!.length, all(s, 'roots').length);
    assert.equal(st.enemies.length, all(s, 'animals').length);
    assert.equal(st.checkpoints!.length, all(s, 'flags').length);
    assert.equal(st.collectibles.filter((c) => c.type === 'exit_totem').length, 1);
    assert.equal(st.collectibles.filter((c) => c.type === 'find').length, 1);
  }
});

// ───────────────────────────── played: the real engine at the level's own places (realPlay.ts) ─────────────────────────────

/** 3-2 in the real engine on a setting (the phone's own input when `real`: a touch flick, or the Pad's Jump tap of `real` ms) */
function play(s: Setting, real?: true | number): RealPlay {
  setDifficulty(s);
  const sim = new RealPlay('3-2', 1);
  if (real !== undefined) sim.useRealInput(real === true ? undefined : real);
  return sim;
}
type Member = { e: { patrolMinX: number }; s: { x: number; facing: number; phase: string } };
const prowler = (sim: RealPlay, min: number): Member => (sim.e.cast.members as Member[]).find((m) => m.e.patrolMinX === min)!;
const rootAt = (sim: RealPlay, x: number) => sim.stage.ropes!.find((r) => x >= r.x0 && x <= r.x1)!;
/** the top of the floor under x, as the file lays it */
const floorAt = (s: Setting, x: number): number => Math.min(...all(s, 'floors').filter((f) => x >= f.x0 && x <= f.x1).map((f) => f.y));
/** hang him on the root over x, as the engine holds him (his feet HANG_DROP under it) */
const hangAt = (sim: RealPlay, x: number) => { const r = rootAt(sim, x); sim.hang(r, x, r.y + HANG_DROP); return r; };

test('played: the first root is caught from the floor under it by a touch flick, crept along and let go of (both settings); on Easy the Pad\'s shortest tap catches it too', () => {
  try {
    for (const [s, real] of [['normal', true], ['easy', true], ['easy', PAD_HOP_MS]] as const) {
      const sim = play(s, real), p = sim.e.player, floor = beat(s, 1).floors![0].y;
      sim.stand(1500, floor);
      sim.wait(0.3);
      sim.frame({ press: true });
      for (let i = 0; i < 45 && !p.hanging; i++) sim.frame();
      assert.ok(p.hanging, `${s} ${real === true ? 'touch' : 'pad tap'}: the jump under the first root did not catch it (he is at y ${Math.round(p.y)})`);
      const x0 = p.x;
      for (let i = 0; i < 60; i++) sim.frame({ right: true });
      assert.ok(p.hanging && Math.abs(p.x - x0 - 2 * ROOT_SPEED) < 20, `${s}: 2 s of creep moved him ${Math.round(p.x - x0)} px (the root's ${ROOT_SPEED} px/s)`);
      for (let i = 0; i < 45 && !p.grounded; i++) sim.frame({ down: true });
      assert.ok(p.grounded && Math.abs(p.y - floor) < 2 && !sim.died, `${s}: letting go did not set him down on the floor under the root`);
    }
  } finally { setDifficulty('normal'); }
});

test('played: no place strands him: a walk off into the stream is a splash and back on the bank, a hollow between the stone ledges is one jump out', () => {
  try {
    for (const s of SETTINGS) {
      const sim = play(s), p = sim.e.player, lives = sim.e.lives, hp = p.hp;
      sim.safe = false;
      const water = beat(s, 3).softWater![0];
      sim.stand(water.x0 - 20, water.back.floor);
      let back = false;
      for (let i = 0; i < 90 && !back; i++) { sim.frame({ right: true }); back = p.x < water.x0 - 50 && p.grounded && i > 5; }
      assert.ok(back && Math.abs(p.x - water.back.x) < 30 && Math.abs(p.y - water.back.floor) < 2, `${s}: the stream did not put him back on its bank (he is at ${Math.round(p.x)}, ${Math.round(p.y)})`);
      assert.ok(!sim.died && sim.e.lives === lives && p.hp === hp, `${s}: the stream cost a life or a heart`);
      const ledges = beat(s, 6).floors!, top = Math.min(...ledges.map((f) => f.y)), hollows = ledges.filter((f) => f.y > top);
      assert.equal(hollows.length, 3, `${s}: beat 6's hollows`);
      for (const { x0, x1, y } of hollows) {
        sim.stand((x0 + x1) / 2, y);
        sim.wait(0.3);
        sim.frame({ press: true, jump: true, right: true });
        let out = false;
        for (let i = 0; i < 60 && !out; i++) { sim.frame({ jump: i < 12, right: true }); out = p.grounded && Math.abs(p.y - top) < 2 && p.x > x1; }
        assert.ok(out, `${s}: one jump did not take him out of the hollow ${x0}..${x1} (he is at ${Math.round(p.x)}, ${Math.round(p.y)})`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: prowlers never look up: the whole creep over the first prowler in the dark is never noticed (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      const root5 = beat(s, 5).roots![0];
      const sim = play(s), p = sim.e.player, r = hangAt(sim, root5.x0 + 10), cat = prowler(sim, beat(s, 5).animals![0].min);
      const phases = new Set<string>();
      let passedOver = false;
      for (let i = 0; i < 30 * 30 && p.hanging && p.x < r.x1 - 6; i++) {
        sim.frame({ right: true });
        phases.add(cat.s.phase);
        passedOver ||= Math.abs(cat.s.x - p.x) < 20;
      }
      assert.ok(p.x >= r.x1 - 10, `${s}: the creep ended at ${Math.round(p.x)}, short of the root's end`);
      assert.ok(passedOver, `${s}: the prowler never walked under him: the run proves nothing`);
      assert.deepEqual([...phases], ['rest'], `${s}: the prowler noticed a sloth on the root in the dark`);
    }
  } finally { setDifficulty('normal'); }
});

test('played: but they see him in the glow: creeping through the first lit patch with the prowler facing him starts its tell; the same creep in the dark beside it does not (both settings)', () => {
  try {
    for (const [s, n] of [['normal', NORMAL_32], ['easy', EASY_32]] as const) {
      const patch = n.combine.patches[0], min = n.combine.prowlers[0].min;
      // (in the dark, 320 px before the patch, the prowler walking toward him right under the root: never noticed)
      let sim = play(s), cat = prowler(sim, min);
      hangAt(sim, patch - 360);
      Object.assign(cat.s, { x: patch - 440, facing: 1 });
      const dark = new Set<string>();
      for (let i = 0; i < 45; i++) { sim.frame({ right: true }); dark.add(cat.s.phase); }
      assert.deepEqual([...dark], ['rest'], `${s}: noticed in the dark`);
      // (in the patch's ring, the prowler the same way: seen, its tell begins)
      sim = play(s);
      cat = prowler(sim, min);
      hangAt(sim, patch - n.ring + 10);
      Object.assign(cat.s, { x: patch - n.ring - 70, facing: 1 });
      const lit = new Set<string>();
      for (let i = 0; i < 45; i++) { sim.frame({ right: true }); lit.add(cat.s.phase); }
      assert.ok(lit.has('tell'), `${s}: creeping through the lit patch at ${patch} with the prowler facing him, it never told (${[...lit].join(', ')})`);
    }
  } finally { setDifficulty('normal'); }
});

test("played: Dot says each of 3-2's four lines once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      const sim = play(s);
      // (walked into from just before each line's place, on the floor there)
      for (const line of all(s, 'says').sort((a, b) => a.x - b.x)) { sim.stand(line.x - 20, floorAt(s, line.x - 20)); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const line of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === line.text);
        assert.equal(said.length, 1, `${s}: "${line.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - line.x) < 30, `${s}: "${line.text}" was said at x ${Math.round(said[0].x)}, laid at ${line.x}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('each root is sized by its seconds at the engine\'s creep: the teach 7 s, the first prowler 16 s, none over 24 s; every root but the teach is the only way on', () => {
  for (const s of SETTINGS) {
    const secs = (n: number, i = 0) => (beat(s, n).roots![i].x1 - beat(s, n).roots![i].x0) / ROOT_SPEED;
    assert.ok(Math.abs(secs(1) - 7) < 0.5, `${s}: the teach root is ${secs(1).toFixed(1)} s`);
    assert.ok(secs(5) <= 17, `${s}: the first prowler's root is ${secs(5).toFixed(1)} s`);
    for (const r of all(s, 'roots')) assert.ok((r.x1 - r.x0) / ROOT_SPEED <= 24, `${s}: the root at ${r.x0} is ${((r.x1 - r.x0) / ROOT_SPEED).toFixed(1)} s of hanging`);
    // (the level's idea cannot be walked under: every prowler in the dark stands on an island, under a root that is the only way)
    assert.deepEqual(all(s, 'roots').filter((r) => !r.required).map((r) => r.x0), [beat(s, 1).roots![0].x0], `${s}: a root other than the teach's is optional`);
    for (const b of L(s).beats.filter((q) => q.dark && q.animals)) for (const a of b.animals!) {
      const island = b.floors!.find((f) => a.min >= f.x0 && a.max <= f.x1)!;
      assert.ok(island, `${s}: the prowler at ${a.x} walks off its floor`);
      for (const edge of [island.x0, island.x1]) assert.ok(all(s, 'softWater').some((w) => w.x0 === edge || w.x1 === edge), `${s}: the prowler's floor ${island.x0}..${island.x1} has no channel at ${edge}`);
    }
  }
});

test('every fern stands where stopping is the right move: just outside a turning point of its prowler, under a root\'s end, or where he is when it turns back', () => {
  for (const s of SETTINGS) for (const n of [7, 8]) {
    const b = beat(s, n), cat = b.animals![0];
    for (const f of b.ferns!) {
      const x0 = f.x, x1 = f.x + FERN_W, mid = (x0 + x1) / 2;
      const outside = (x1 <= cat.min && cat.min - x1 <= 40) || (x0 >= cat.max && x0 - cat.max <= 40);
      const underRootEnd = (b.roots ?? []).some((r) => Math.abs(r.x1 - mid) <= 20);
      // (following it 150+ px behind, its sight behind, he is this far short of its far turning point when it turns to face him)
      const whereItTurns = cat.max - mid >= OCELOT.sight.behind && cat.max - mid <= OCELOT.sight.behind + FERN_W;
      assert.ok(outside || underRootEnd || whereItTurns, `${s}: beat ${n}'s fern at ${x0} is at none of the places stopping is right (round ${cat.min}..${cat.max})`);
    }
    // (and one fern stands just outside the far turning point, the last stop before the way on)
    assert.ok(b.ferns!.some((f) => f.x >= cat.max && f.x - cat.max <= 40), `${s}: beat ${n} has no fern just outside the far turning point`);
  }
});

test('no root ends in mid-air: a giant glow-cap stands at each end, the root running in under it, clear of his head, out of a jump\'s reach', () => {
  for (const s of SETTINGS) {
    const st = layDirect(cfg('3-2'), L(s));
    for (const r of st.ropes!) for (const end of [r.x0, r.x1]) {
      const cap = st.platforms.find((p) => p.style === 'fungus_shelf' && Math.abs(p.x + p.width / 2 - end) < 1);
      assert.ok(cap, `${s}: the root's end at ${end} has no cap`);
      // (the cap is over the root and its foot does not come down to the root, let alone to his head, HANG_DROP less his 48 under it)
      assert.ok(cap.y < r.y && cap.y + cap.height <= r.y, `${s}: the cap at ${end} comes down over the root`);
      // (its top is over 200 px above the floor under it: no jump from the floor stands him on it)
      assert.ok(r.g0 - cap.y > 190, `${s}: the cap at ${end} is ${r.g0 - cap.y} px over its floor`);
    }
  }
});

test('played: every root can be caught under its very start, under its cap, and crept to its very end (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      const sim = play(s, true), p = sim.e.player;
      sim.safe = true;
      for (const r of sim.stage.ropes!) {
        sim.calmCast();
        sim.stand(r.x0 + 20, r.g0);
        sim.wait(0.2);
        sim.frame({ press: true });
        for (let i = 0; i < 45 && !p.hanging; i++) sim.frame();
        assert.ok(p.hanging, `${s}: the jump under the start of the root at ${r.x0} did not catch it (y ${Math.round(p.y)})`);
        for (let i = 0; i < 30 * 25 && p.hanging && p.x < r.x1 - 4; i++) sim.frame({ right: true });
        assert.ok(p.x >= r.x1 - 8, `${s}: the creep along the root at ${r.x0} stopped at ${Math.round(p.x)}, short of its end ${r.x1}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test("the game's own checks on the stage as built: the level check finds no fault and reaches the shrine, and every petal keeps the petal rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg('3-2'), s);
    assert.deepEqual(validateStage(st, { rooms: false }).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the petal rules`);
  }
});

test('played: no jump crosses a channel: a double jump at a full run off every channel\'s near edge, the second press at every moment, ends in a splash and back (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      const sim = play(s), p = sim.e.player;
      for (const w of all(s, 'softWater').filter((q) => q.x1 - q.x0 < 500)) {
        // (the near edge is ground on the channel's left: its bank, or its island)
        const y = floorAt(s, w.x0 - 5);
        for (let second = 6; second <= 26; second += 4) {
          sim.calmCast();
          sim.stand(w.x0 - 240, y);
          while (p.x < w.x0 - 12) sim.frame({ right: true });
          sim.frame({ right: true, press: true, jump: true });
          // (a jump that catches the root over the channel is the root's way, not a jump across: the run ends there)
          let across = false, back = false, hung = false;
          for (let f = 1; f < 150 && !across && !back && !hung; f++) {
            sim.frame({ right: true, jump: true, press: f === second });
            hung = !!p.hanging;
            across = p.grounded && p.x >= w.x1;
            back = p.grounded && Math.abs(p.x - w.back.x) < 40 && f > 20;
          }
          assert.ok(!across, `${s}: a double jump (second press at frame ${second}) crossed the channel ${w.x0}..${w.x1} with no root`);
        }
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: beat 7\'s drop: where the first root ends he is in the dark, and letting go there with the prowler\'s back turned is never noticed, into the fern, on both settings', () => {
  try {
    for (const s of SETTINGS) {
      const b = beat(s, 7), rootA = b.roots![0], cat0 = b.animals![0], fern = b.ferns![0];
      assert.ok(rootA.x1 > fern.x && rootA.x1 < fern.x + FERN_W, `${s}: the first root does not end over the first fern`);
      // (twelve drops, the prowler anywhere on its round with its back to him, 150+ px off)
      for (let k = 0; k < 12; k++) {
        const sim = play(s), p = sim.e.player, cat = prowler(sim, cat0.min);
        sim.safe = false;
        const hp = p.hp;
        hangAt(sim, rootA.x1 - 8);
        Object.assign(cat.s, { x: Math.max(cat0.min + 4, rootA.x1 + 160 + k * 40), facing: 1 });
        sim.frame();
        assert.equal(!!sim.e.castHero?.lit, false, `${s}: hanging at the first root's end he is in a light`);
        const seen = new Set<string>();
        for (let i = 0; i < 20 && !p.grounded; i++) { sim.frame({ down: true }); seen.add(cat.s.phase); }
        assert.ok(p.grounded, `${s}: letting go did not land him`);
        assert.equal(!!sim.e.castHero?.lit, false, `${s}: standing where he lands (x ${Math.round(p.x)}) he is in a light`);
        // (he holds still in the fern for 2 s, as Dot told him)
        for (let i = 0; i < 60; i++) { sim.frame(); seen.add(cat.s.phase); }
        assert.deepEqual([...seen], ['rest'], `${s}: drop ${k}, the prowler at ${Math.round(cat.s.x)} with its back turned: it noticed him`);
        assert.equal(p.hp, hp, `${s}: drop ${k} cost a heart`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test("played: the level cannot be finished faster than 2 minutes without its idea: with the one optional root taken out, the quickest bots still take 120 s or more (both settings)", () => {
  const kept = DIRECT_LEVELS['3-2'];
  const strip = (lay: DirectLayout): DirectLayout => ({ ...lay, beats: lay.beats.map((b) => ({ ...b, roots: (b.roots ?? []).filter((r) => r.required) })) });
  DIRECT_LEVELS['3-2'] = { id: '3-2', layouts: [{ normal: strip(L('normal')), easy: strip(L('easy')) }] };
  try {
    for (const [bot, setting] of [['expert', 'normal'], ['adult', 'easy']] as const) {
      const r = castRun(bot, setting, '3-2', 1);
      assert.ok(r.end !== 'shrine' || r.time >= 120, `${bot} ${setting} with the optional root out: the shrine in ${r.time} s`);
    }
  } finally { DIRECT_LEVELS['3-2'] = kept; setDifficulty('normal'); }
});
