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
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { EASY_32, LEVEL_32, LINES_32, NORMAL_32 } from './direct/level32.ts';
import { W3_TIPS } from './gen2/worlds/w3.ts';
import { OCELOT } from './predators/world3.ts';
import { HANG_DROP, ROOT_SPEED } from './rope.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { PAD_HOP_MS } from './padControl.ts';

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
  const SAMPLES = ['1-2', '4-1', '6-3'];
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
    assert.equal(beat(s, 7).ferns!.length, 2, 'beat 7: fern to fern');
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
  assert.deepEqual(all('easy', 'hearts'), all('normal', 'hearts'));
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

test('flags before beats 5 and 9, the heart after 9, never more than 4000 px between flags, never on a floor a prowler watches', () => {
  for (const s of SETTINGS) {
    const flags = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    const b5 = beat(s, 5), b9 = beat(s, 9), b10 = beat(s, 10);
    const lastBefore = (x: number) => Math.max(...flags.filter((f) => f < x));
    assert.ok(b5.x0 - lastBefore(b5.x0) <= 600, `${s}: no flag just before beat 5 (the last is ${b5.x0 - lastBefore(b5.x0)} px back)`);
    assert.ok(b9.x0 - lastBefore(b9.x0) <= 600, `${s}: no flag just before beat 9 (the last is ${b9.x0 - lastBefore(b9.x0)} px back)`);
    assert.ok(all(s, 'hearts').some((h) => h.x > b9.x1 && h.x < b10.x0), `${s}: no heart after beat 9`);
    const stops = [L(s).spawn.x, ...flags, L(s).exit.x];
    stops.forEach((x, i) => i && assert.ok(x - stops[i - 1] <= 4000, `${s}: ${x - stops[i - 1]} px between the stops at ${stops[i - 1]} and ${x}`));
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
        const soft = L(s).beats.map((b) => b.softWater).find((w) => w && w.x0 <= was.x1 && w.x1 >= f.x0);
        assert.ok(soft, `${s}: the gap ${was.x1}..${f.x0} is not soft water`);
        assert.ok(all(s, 'roots').some((r) => r.required && r.x0 < was.x1 - 60 && r.x1 > f.x0 + 60), `${s}: no root reaches over both banks of the gap ${was.x1}..${f.x0}`);
        return;
      }
      assert.equal(f.x0, was.x1, `${s}: floors overlap at ${f.x0}`);
      const rise = was.y - f.y;
      if (Math.abs(rise) > STEP_MAX) assert.ok(all(s, 'climbs').some((c) => Math.abs(c.x - f.x0) < 40 && c.top === Math.min(f.y, was.y) && c.bottom === Math.max(f.y, was.y)), `${s}: a ${rise} px rise at ${f.x0} with no climb`);
    });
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
      sim.stand(2880, 640);
      let back = false;
      for (let i = 0; i < 90 && !back; i++) { sim.frame({ right: true }); back = p.x < 2850 && p.grounded && i > 5; }
      assert.ok(back && Math.abs(p.x - 2800) < 30 && Math.abs(p.y - 640) < 2, `${s}: the stream did not put him back on its bank (he is at ${Math.round(p.x)}, ${Math.round(p.y)})`);
      assert.ok(!sim.died && sim.e.lives === lives && p.hp === hp, `${s}: the stream cost a life or a heart`);
      for (const [x0, x1] of [[7200, 7292], [7502, 7594], [7804, 7896]]) {
        sim.stand((x0 + x1) / 2, 550);
        sim.wait(0.3);
        sim.frame({ press: true, jump: true, right: true });
        let out = false;
        for (let i = 0; i < 60 && !out; i++) { sim.frame({ jump: i < 12, right: true }); out = p.grounded && Math.abs(p.y - 460) < 2 && p.x > x1; }
        assert.ok(out, `${s}: one jump did not take him out of the hollow ${x0}..${x1} (he is at ${Math.round(p.x)}, ${Math.round(p.y)})`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: prowlers never look up: the whole creep over the first prowler in the dark is never noticed (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      const sim = play(s), p = sim.e.player, r = hangAt(sim, 4990), cat = prowler(sim, 5340);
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
      for (const [x, y] of [[140, 640], [3580, 640], [4140, 460], [12830, 460]]) { sim.stand(x, y); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const line of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === line.text);
        assert.equal(said.length, 1, `${s}: "${line.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - line.x) < 30, `${s}: "${line.text}" was said at x ${Math.round(said[0].x)}, laid at ${line.x}`);
      }
    }
  } finally { setDifficulty('normal'); }
});
