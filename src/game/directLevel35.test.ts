/**
 * 3-5 "Sleeping Vines" (direct/level35.ts): the level as laid, Matt's words verbatim, the lines said where they are laid, the hunted ground
 * (the border, the lanterns, the curtains hung from roots, the leaves), the heads (one per stretch between lanterns, never two on one
 * screen), Easy never harder, the game's own checks, and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { FLOOR, LEVEL_35, LINES_35, X } from './direct/level35.ts';
import { HUSH } from './hush.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-5')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_35.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];
/** the sideways view is about 1,970 px of world wide (DIRECT-33's stills): two sleeping heads' loops stand further apart than that */
const VIEW_W = 1970;

test('the registry: 3-5 is its hand-made file on both settings, the same stage on every build; its exit is just the shrine', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-5 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
    assert.equal(st.config.targetCount, 1, `${s}: the exit waits on a goal of ${st.config.targetCount}: it must be just the shrine`);
  }
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("Matt's words, verbatim (his answer \"A\", 4:08 PM 12-09), each laid once where the file puts it, as its kind; the name, goal, journal and approved rows kept", () => {
  assert.deepEqual({ ...LINES_35 }, {
    border: "Nope. I'll be right here. In the light. Where the light is.",
    dontMove: "Don't. Move.",
    stops: "It stops at the light! ...Can we live here?",
    pebble: 'It goes where the noise goes. So give it one.',
    curtain: 'In the moss! Hold still!',
    sleepPokey: "It's going back to sleep. Grandma was nearly right.",
    sleepDot: 'Nearly right is a terrible kind of right.',
  });
  assert.deepEqual([stageSpec(3, 5)?.type, stageSpec(3, 5)?.name, stageSpec(3, 5)?.desc], ['stealth', 'Sleeping Vines', 'The old thorn vines are asleep. Do not wake them.']);
  assert.equal(STAGE_LINES['3-5'], "Grandma always said these vines were asleep. Most of them were. I threw a pebble for the one that wasn't.");
  assert.deepEqual(DOT_LINES.filter((r) => r[1] === '3-5').map((r) => r[0]).sort(), ['eng.vine.hit.ground', 'eng.vine.stir.ground', 'hint.3-5.freeze', 'hint.3-5.grandma', 'hint.3-5.two', 'way.3-5']);
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), Object.values(LINES_35).sort(), `${s}: the lines laid`);
    const at = (t: string) => said.find((x) => x.text === t)!;
    assert.ok(at(LINES_35.border).x > X.border - 100 && at(LINES_35.border).x < X.lanterns[0], 'the border line, at the border before the first lantern');
    assert.ok(at(LINES_35.curtain).teach && at(LINES_35.curtain).x < X.c1 && X.c1 - at(LINES_35.curtain).x <= 200, 'the first curtain taught at it');
    assert.ok(at(LINES_35.dontMove).x >= X.leaves4[0][0] && at(LINES_35.dontMove).x <= X.leaves4[0][1], 'the whisper on the first leaves under a listening head (beat 4)');
    assert.equal(at(LINES_35.stops).x, X.stopsAt, 'the light line at the lantern the first chase runs to');
    assert.ok(X.lanterns.includes(X.stopsAt as never) && X.stopsAt > X.leaves5[1] && X.stopsAt - X.leaves5[1] <= 600);
    assert.ok(at(LINES_35.pebble).teach && at(LINES_35.pebble).x < X.gap[0], 'the pebble line before the gap');
    assert.deepEqual([at(LINES_35.border).story, at(LINES_35.dontMove).story, at(LINES_35.stops).story, at(LINES_35.sleepPokey).story, at(LINES_35.sleepDot).story], ['Dot', 'Dot', 'Dot', 'Pokey', 'Dot']);
    assert.ok(at(LINES_35.sleepPokey).x > X.lanterns.at(-1)! && at(LINES_35.sleepDot).x - at(LINES_35.sleepPokey).x >= 3000 && X.exit - at(LINES_35.sleepDot).x >= 1000 && X.exit - at(LINES_35.sleepDot).x <= 1300, 'the end pair past the last lantern, about 12 s of walk apart; her reply 3 s+ on screen before the shrine');
    // (the ruling (C): about 12 s of quick walk, 3,000+ px, after the start's dark card and after each line up to the first wary moment)
    assert.ok(at(LINES_35.border).x >= 3000 && at(LINES_35.curtain).x - at(LINES_35.border).x >= 3000 && at(LINES_35.dontMove).x - at(LINES_35.curtain).x >= 3000, 'the opening lines spaced for their own cards');
  }
});

test("played: each of 3-5's lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-5', 1, cfg());
      for (const line of all(s, 'says').sort((a, b) => a.x - b.x)) { sim.stand(line.x - 20, FLOOR); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const line of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === line.text);
        assert.equal(said.length, 1, `${s}: "${line.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - line.x) < 30, `${s}: "${line.text}" said at x ${Math.round(said[0].x)}, laid at ${line.x}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('the ten beats in order, end to end with no hole, both settings the same stretches; one floor, water only under the gap', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, X.width);
    assert.deepEqual(B.map((b) => [b.x0, b.x1, b.name]), L('normal').beats.map((b) => [b.x0, b.x1, b.name]));
    assert.ok(all(s, 'floors').every((f) => f.y === FLOOR), `${s}: every floor on the one line (the water's only under the lowest floor)`);
    assert.equal(L(s).waterY, FLOOR + 50);
  }
});

test('the hunted ground: the border before every head; a lantern between every two heads, their sleeping loops more than a view apart; every curtain hangs from a root right over it; every chase has its next lantern within 600 px of its leaves', () => {
  for (const s of SETTINGS) {
    const rails = all(s, 'rails');
    assert.ok(rails.every((r) => r.pts[0].x > X.border), `${s}: a rail before the border`);
    for (let i = 1; i < rails.length; i++) {
      const [a, b] = [rails[i - 1], rails[i]];
      assert.ok(b.loop![0] - a.loop![1] > VIEW_W, `${s}: heads ${i} and ${i + 1} sleep ${b.loop![0] - a.loop![1]} px apart`);
      assert.ok(X.lanterns.some((l) => l > a.pts.at(-1)!.x && l < b.pts[0].x), `${s}: no lantern between heads ${i} and ${i + 1}`);
    }
    const roots = all(s, 'roots');
    for (const c of all(s, 'curtains')) {
      const r = roots.find((q) => q.bare && c.x - HUSH.curtain.w / 2 >= q.x0 && c.x + HUSH.curtain.w / 2 <= q.x1);
      assert.ok(r && r.up >= HUSH.curtain.h && r.up - HUSH.curtain.h <= 20, `${s}: the curtain at ${c.x} hangs from nothing (or a root far over it)`);
    }
    for (const [x0, x1] of [X.leaves5, X.leaves9]) {
      const next = X.lanterns.find((l) => l > x1)!;
      assert.ok(next - x1 <= 600, `${s}: the chase at ${x0}-${x1}: its lantern at ${next}`);
    }
  }
});

test('Easy is never harder in any number: the same heads, lanterns, leaves and hearts; as many curtains or more', () => {
  const N = L('normal'), E = L('easy');
  for (const k of ['rails', 'lanterns', 'leaves', 'flags', 'floors'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of [...all('easy', 'lanterns'), ...all('easy', 'flags')]) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260), `Easy: no heart by the checkpoint at ${c.x}`);
  assert.ok(all('easy', 'curtains').length > all('normal', 'curtains').length, 'Easy has the extra curtain in the climax (the run home)');
  for (const c of all('normal', 'curtains')) assert.ok(all('easy', 'curtains').some((q) => q.x === c.x), `Easy lacks the curtain at ${c.x}`);
  assert.deepEqual(E.border, N.border);
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st, { rooms: false }).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test('played: every bot reaches the shrine on its own feet, both settings, no rescue', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1, 2]) {
      setDifficulty(s);
      const r = firstTimer('3-5', seed, { ...who, setting: s }, { cap: 600 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
