/**
 * 4-6 "Mid-Dive" (direct/level46.ts): the level as laid; the lead's words verbatim (Dot's three teach lines and the ending, one dotLinesData
 * row each; the panel 'dive.rest'; the stage row; the journal row; the wayside row's trigger; nothing else laid, so none of the old 4-6's
 * hints shows); the design's order; every ride the only way up (the next ledge out of a jump, the wake's top over it); her lines never on
 * his way but where she is taught; the rock lip covers him; her dives closer together up the wall; the twist's second dive inside the
 * first's wake; her great dive once, above everything; the wayside's halfway on calm ground; Easy never harder; the game's own checks.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { diveFaults, layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_46, LINE_IDS_46, LINES_46, PANEL_46, X, Y, BASIN, WAKE_OVER, LIP1 } from './direct/level46.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_DRAWS } from './stageSheets.ts';
import { stageLine } from './wayside.ts';
import { validateStage } from './levelCheck.ts';
import { MetBar } from './routeBar.ts';
import { DIVE, bodyMeets, diveBody, underLip, type DiveRow } from './dive.ts';
import { PHYS } from './physics.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-6')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_46.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
type Built = ReturnType<typeof generateStage> & { dives?: DiveRow[]; proto?: { hints?: Array<{ text: string; teach?: boolean }> } };
const built = (s: Setting) => generateStage(cfg(), s) as Built;

/** the lead's words for 4-6, verbatim (the brief, 12-17; the ride line 12-17): the one place a test holds them */
const WORDS = {
  ride: 'When she dives, jump into her wind and hold on!',
  line: 'See the line in the mist? Get out of it!',
  drop: 'Let go early to drop out of her next dive.',
  gone: "She's gone. Okay. I can breathe again.",
  panel: [['Pokey', 'She dives right past us and never even looks.'], ['Dot', "Good. Small and quiet. That's us today."]],
  row: ['ascent', 'Mid-Dive', 'Her falls, the tallest. Ride the wind she leaves.'],
  journal: 'She dove past to fish. Her wind carried me above the mist.',
  way: ['Pokey', 'half', "Dot's flying lower than yesterday. I'm pretending I haven't noticed. She's pretending I haven't."],
} as const;

/** the rides in the order he meets them: the dives straight down a basin (4-91's, 4-93's, the twist's first), never her great dive */
const ridesOf = (s: Setting): DiveRow[] => all(s, 'dives').filter((q) => q.from.x === q.to.x && !q.once);
/** how high a double jump lifts his feet (px): no ledge he must ride to stands within it of the ledge he rides from */
const JUMP_RISE = (PHYS.jumpV ** 2) / (2 * PHYS.gravUp) + (PHYS.doubleV ** 2) / (2 * PHYS.gravUp);

test('the registry: 4-6 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-6 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 6)?.type, stageSpec(4, 6)?.name, stageSpec(4, 6)?.desc], [...WORDS.row]);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Dot's three teach lines and the ending (one row each), the panel, the journal, the wayside; nothing else is laid", () => {
  for (const k of ['ride', 'line', 'drop', 'gone'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_46[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-6', WORDS[k]]);
    assert.equal(LINES_46[k], WORDS[k]);
  }
  assert.equal(PANEL_46, 'dive.rest');
  assert.deepEqual(STAGE_PANELS[PANEL_46].map((p) => [p.speaker, p.text]), WORDS.panel);
  assert.equal(STAGE_LINES['4-6'], WORDS.journal);
  const way = stageLine(4, 6);
  assert.deepEqual([way?.who, way?.at, way?.text], [...WORDS.way], 'the wayside line, kept, at halfway');
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.ride, true, undefined], [WORDS.line, true, undefined], [WORDS.drop, true, undefined], [WORDS.gone, undefined, 'Dot']], `${s}: the lines`);
    // (the game lays only these: none of the old 4-6's hints; no dive row says a line of its own)
    assert.deepEqual((built(s).proto?.hints ?? []).map((h) => h.text), [WORDS.ride, WORDS.line, WORDS.drop, WORDS.gone], `${s}: the stage's hints`);
    assert.ok(all(s, 'dives').every((d) => !d.say), `${s}: a dive row's own line`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_46], `${s}: the one panel`);
  }
  // (the old 4-6's snakes are gone: no snake sheet preloaded)
  assert.ok(!(STAGE_DRAWS['4-6'] ?? []).includes('foe:goldsnake'));
});

test("the design's order, and each teach before its thing, on calm ground", () => {
  for (const s of SETTINGS) {
    const b = L(s).beats;
    assert.deepEqual(b.map((q) => q.name), ['1 her falls', '2 the first ride', '3 her line', '4 the wall', '5 the rest', '6 crosswind', '7 her line on the shelf', '8 let go early', '9 her great dive']);
    const d = (i: number) => b[i].dives ?? [];
    assert.ok(!b[0].dives?.length && !b[0].says?.length, `${s}: her falls: nothing but the ground`);
    assert.ok(d(1).length === 1 && d(1)[0].feather && d(1)[0].fall, `${s}: the first ride: a feather rides its wake, the tall fall behind`);
    assert.ok(d(2).length === 1 && d(2)[0].to.x - d(2)[0].from.x >= 800, `${s}: her line, long and shallow along his way`);
    // (the wall: four wakes up it, and her line again on its first step, long and shallow along the ledge)
    assert.equal(d(3).filter((q) => q.wake.bottom - q.wake.top > 400).length, 5, `${s}: five wakes up the wall`);
    assert.equal(d(3).filter((q) => q.to.x - q.from.x >= 800).length, 1, `${s}: her line again on the wall`);
    assert.ok(b[4].panels?.length === 1 && b[4].hearts?.length === 1 && b[4].flags?.length === 1 && !b[4].dives?.length, `${s}: the rest`);
    assert.ok(d(5).length === 2 && d(5).every((q) => (q.lean ?? 0) > 0) && b[5].gusts?.length === 2, `${s}: the crosswind, twice`);
    assert.ok(d(6).length === 1 && d(6)[0].to.x - d(6)[0].from.x >= 800 && (b[6].floors ?? []).some((q) => (q.thin ?? 0) <= 30), `${s}: her line a third time, its lip`);
    assert.equal(d(7).length, 2, `${s}: the twist's two dives`);
    assert.ok(d(8).length === 1 && d(8)[0].once && d(8)[0].fall, `${s}: her great dive, once`);
    // (each teach before its thing: the ride's before the first basin, her line's before her lane starts, the drop's before the twist's
    //  basin; the ending once he stands above the mist)
    const [ride, line, drop, gone] = all(s, 'says');
    assert.ok(ride.x < X.b1[0] && line.x < LIP1.from && drop.x < X.b7[0] && drop.x > X.cross[1].shelf[1], `${s}: a teach after its thing`);
    assert.ok(gone.x > X.b8[1] && gone.band![0] < Y.top && gone.band![1] > Y.top, `${s}: the ending above the mist`);
    // (a teach's ground is calm: no dive's lane or wake within 300 px of it, on its own floor)
    for (const q of [ride, drop]) {
      for (const dv of all(s, 'dives')) {
        assert.ok(Math.min(dv.from.x, dv.to.x, dv.wake.x0) - q.x > 300 || q.x - Math.max(dv.from.x, dv.to.x, dv.wake.x1) > 300, `${s}: '${q.text}' at ${q.x} beside a dive`);
      }
    }
  }
});

test('every ride is the only way up: the next ledge out of a double jump, the wake from the basin floor to WAKE_OVER over it, clear of her line', () => {
  // (ledge he rides from, the ledge it carries him to, its dive) for the first ride, the wall's three, the crosswind, the twist
  const rides = (s: Setting) => {
    const r = ridesOf(s), ledges = [Y.low, Y.h1, Y.h2, Y.h3, Y.h4, Y.h5, Y.h6, Y.cross, Y.cross2, Y.twist];
    assert.equal(r.length, ledges.length - 1, `${s}: a ride between every two ledges`);
    return r.map((d, i) => [ledges[i], ledges[i + 1], d] as const);
  };
  for (const s of SETTINGS) {
    for (const [from, to, d] of rides(s)) {
      assert.ok(from - to > JUMP_RISE + 40, `${s}: from ${from} the ledge at ${to} is in a jump's reach`);
      assert.equal(d.wake.bottom, from + BASIN, `${s}: the wake from ${from} stands on its basin`);
      assert.equal(d.wake.top, to - WAKE_OVER, `${s}: the wake from ${from} tops out over the next ledge`);
      // (her line ends in the basin: her body never reaches him on the ledge he waits on)
      for (let u = 0; u <= 1; u += 0.05) assert.ok(!bodyMeets(d, diveBody(d, u), d.wake.x0 - 60, from, 64), `${s}: her dive from ${from} reaches his ledge`);
    }
    // her great dive: above the mist is the highest ground he stands on, and its wake carries him there
    const g = all(s, 'dives').find((q) => q.once)!;
    assert.ok(g.wake.top < Y.top && g.wake.bottom === Y.twist + BASIN && g.once!.above === Y.top + 1, `${s}: the great dive's wake`);
    assert.equal(Math.min(...all(s, 'floors').map((f) => f.y)), Y.top, `${s}: above the mist is the highest ground`);
    assert.ok(L(s).exit.floor === Y.top && L(s).exit.x > X.b8[1], `${s}: the exit above the mist`);
  }
});

test('her line: the rock lip in her lane covers him; out of her lane she never meets him', () => {
  for (const s of SETTINGS) {
    const st = built(s);
    const d = all(s, 'dives')[1];
    const mid = (LIP1.x0 + LIP1.x1) / 2;
    assert.ok(underLip(st.platforms, mid, Y.h1, 64), `${s}: tucked under the lip`);
    assert.ok([...Array(21)].some((_, k) => bodyMeets(d, diveBody(d, k / 20), mid, Y.h1, 64)), `${s}: the lip stands in her lane`);
    // (a step back out of her lane, before it starts: never met)
    for (let u = 0; u <= 1; u += 0.05) assert.ok(!bodyMeets(d, diveBody(d, u), LIP1.from - 120, Y.h1, 64), `${s}: out of her lane she meets him`);
    assert.ok(X.lineSay < LIP1.from - DIVE.lip, `${s}: her line taught before her lane`);
  }
});

test('up the wall her dives come closer together; the twist\'s second dive comes inside the first\'s wake; Easy never harder', () => {
  const n = all('normal', 'dives'), e = all('easy', 'dives');
  const wall = ridesOf('normal').slice(1, 6).map((d) => d.period);
  assert.ok(wall.every((p, i) => i === 0 || p < wall[i - 1]), `the wall's periods ${wall.join(', ')}`);
  for (const [s, ds] of [['normal', n], ['easy', e]] as const) {
    const [one, second] = L(s).beats.find((b) => b.name === '8 let go early')!.dives!;
    void ds;
    const wakeAt = one.offset + one.tell + one.dive, diveAt = second.offset + second.tell;
    assert.ok(diveAt > wakeAt && diveAt < wakeAt + one.wake.time, `${s}: the second dive at ${diveAt} s is not inside the first wake (${wakeAt}..${wakeAt + one.wake.time})`);
  }
  // (Easy: the same dives, each told longer, its wake wider and longer, its cycle slower; the same flags, at least as many hearts)
  assert.equal(e.length, n.length);
  n.forEach((d, i) => {
    const q = e[i];
    assert.ok(q.tell >= d.tell && q.wake.time >= d.wake.time && q.wake.x1 - q.wake.x0 >= d.wake.x1 - d.wake.x0 && q.period >= d.period && q.width <= d.width, `dive ${i}: Easy harder`);
  });
  assert.deepEqual(all('easy', 'flags'), all('normal', 'flags'));
  assert.ok(all('easy', 'hearts').length >= all('normal', 'hearts').length && all('easy', 'hearts').length === all('easy', 'flags').length);
});

test("the wayside's halfway falls on the rest ledge's calm ground, after every ride before it and before the panel, never mid-ride", () => {
  for (const s of SETTINGS) {
    const st = built(s);
    const flags = (st.checkpoints ?? []).map((c) => ({ ...c, reached: false }));
    assert.ok(flags.length && flags.every((c) => c.order !== undefined), `${s}: the flags carry their order`);
    const bar = new MetBar({ x: st.spawnX, y: st.spawnY }, flags, { x: st.exitTotemX, y: st.exitTotemY });
    // (his way, as a walker goes: each floor in turn, up each wake's middle to its top and across onto the next ledge)
    const way: Array<{ x: number; y: number; ride?: true }> = [];
    const walk = (x0: number, x1: number, y: number) => { for (let x = x0; x <= x1; x += 20) way.push({ x, y }); };
    const up = (d: DiveRow) => { const cx = (d.wake.x0 + d.wake.x1) / 2; for (let y = d.wake.bottom; y >= d.wake.top; y -= 20) way.push({ x: cx, y, ride: true }); };
    const r = ridesOf(s), W = X.wall;
    walk(X.spawn, X.b1[0], Y.low); up(r[0]); walk(X.b1[1], W[0][0], Y.h1); up(r[1]); walk(W[0][1], W[1][0], Y.h2); up(r[2]);
    walk(W[1][1], W[2][0], Y.h3); up(r[3]); walk(W[2][1], W[3][0], Y.h4); up(r[4]); walk(W[3][1], W[4][0], Y.h5); up(r[5]); walk(X.h6, X.panel, Y.h6);
    let half: (typeof way)[number] | undefined;
    for (const q of way) {
      for (const f of flags) if (!f.reached && q.x >= f.x && Math.abs(q.y - f.y) < 60) f.reached = true;
      bar.stood(q);
      if (bar.ratio() >= 0.5) { half = q; break; }
    }
    assert.ok(half, `${s}: never halfway before the panel`);
    assert.ok(!half.ride && half.y === Y.h6 && half.x >= X.h6 && half.x < X.roof[0] && Math.abs(half.x - X.half) <= 60, `${s}: halfway at x ${half.x} y ${half.y}`);
  }
});

test("the game's own checks pass on both settings: the level check, the dives' faults", () => {
  for (const s of SETTINGS) {
    const st = built(s);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
    assert.deepEqual(diveFaults(st.dives ?? [], st.platforms, { width: L(s).width, height: L(s).height }), [], `${s}: the dives`);
    assert.equal(st.dives?.length, 14, `${s}: fourteen dives`);
  }
});
