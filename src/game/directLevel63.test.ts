/**
 * 6-3 "Root to Root", the slow stampede (direct/level63.ts): the level as laid. The lead's words verbatim, each in one place; the design's nine beats in
 * order; NO DOUBLE JUMP makes a ledge a heron lifts him to or the great breath's bank, flown on the engine, both settings (its plant: a ledge 70 px lower is
 * made); the snail where today's hint says; nothing on stilts higher than 200 px; Easy never harder; the game's own checks; and a first-timer's play from
 * the start to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_HINTS } from './finds.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { stageLine } from './wayside.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CRUX, DOUBLE, HIGH, LEAP, LEVEL_63, LINE_IDS_63, LINES_63, MARKS_63, SEA, SECOND, THIRD } from './direct/level63.ts';
import { HERD, HOP, WHO } from './neighbours.ts';
import type { NeighboursPiece } from './pieces/neighboursPiece.ts';
import { validateAsJudged } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { withGoals } from './goals.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { firstTimer, FT_KID } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-3' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_63.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;

/** the lead's words for 6-3, verbatim (reference/handoffs/briefs-1223/direct-63.txt; arch and breath from his GO, 12-23): the one place a test holds them */
const WORDS = {
  rock: 'That rock yawned at me.', yawn: "I'm not tired. I'm... haaah. Stop that!", turtle: "He'll hold you. He won't hold you long.", heron: 'Down for the fish. Up to swallow.',
  caiman: 'Not the end with the teeth.', arch: 'Low branch! Up and hang!', run: 'Is that... are they RUNNING?', breath: 'She breathes in...', calf: "There's always one who's late.",
} as const;

test("the registry: 6-3 is its hand-made file on both settings, the same stage on every build; its goal, journal and the snail's hint as the lead gave them", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-3 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(withGoals(st).config.targetCount, 1, s);
  }
  assert.deepEqual([stageSpec(6, 3)?.type, stageSpec(6, 3)?.name, stageSpec(6, 3)?.desc], ['sprint', 'Root to Root', 'Everyone here is a stepping stone. Say thank you.']);
  assert.equal(STAGE_LINES['6-3'], 'Went across on backs all afternoon. One of them yawned, so I yawned, and then nobody got anywhere for a while. Best day.');
  assert.equal(DOT_HINTS.w6_snail, "Root to Root, he's taking his time. Check the start too.");
});

test('the words, verbatim, each held in one place and laid once; the old mirror line is gone', () => {
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(DOT_LINES.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_63[k], '6-3', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_63[k], WORDS[k]);
  }
  assert.deepEqual(DOT_LINES.filter((r) => r[1] === '6-3').map((r) => r[0]).sort(), Object.values(LINE_IDS_63).sort());
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => q.text).sort(), Object.values(WORDS).sort(), s);
    assert.equal(all(s, 'says').find((q) => q.text === WORDS.rock)!.story, 'Pokey');
  }
  assert.equal(stageLine(6, 3), undefined, 'an aside still plays on 6-3');
});

test('the nine beats, in the design\'s order, end to end with no hole; gray only from the fifth on', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name), ['1 the rock yawns', '2 turtles', '3 the heron', '4 four asleep', '5 all four, over gray', '6 the low arches', '7 the water trembles', '8 the stampede', '9 five yawns']);
    B.forEach((b, i) => assert.equal(b.x0, i ? B[i - 1].x1 : 0, `${s}: a hole before ${b.name}`));
    assert.equal(B[8].x1, L(s).width);
    B.forEach((b, i) => { for (const w of b.water ?? []) assert.ok(w.kind === 'clear' || i >= 4, `${s}: gray water in ${b.name}, where a miss is still a lesson`); });
  }
});

test('the snail is on the first root, behind him as he starts', () => {
  for (const s of SETTINGS) {
    const f = all(s, 'finds');
    assert.deepEqual(f.map((q) => q.id), ['w6_snail']);
    assert.ok(f[0].x < L(s).spawn.x && MARKS_63[s].banks[0].x1 > L(s).spawn.x, s);
  }
});

/** how many double jumps of 66 land him on `bank`, taken at the far edge of the back he stands on: the second press at every frame that could matter */
function doubles(s: Setting, who: { herd: number } | { row: number }, bank: { x0: number; up: number }, lower = 0): number {
  setDifficulty(s);
  try {
    const r = new RealPlay('6-3', 1), p = r.p;
    r.safe = false;
    const w = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'neighbours') as unknown as NeighboursPiece;
    const back = () => { if ('row' in who) return w.rows[who.row].b; const l = w.herds[who.herd].lines; const last = l[l.length - 1].b; return last[last.length - 1]; };
    if (lower) for (const q of (r.e as unknown as { platforms: Array<{ x: number; y: number }> }).platforms) if (Math.abs(q.x - bank.x0) < 2 && Math.abs(q.y - (SEA - bank.up)) < 2) q.y += lower;
    let made = 0;
    for (let k = 6; k < 28; k++) for (const off of [40, 20, 4]) {
      const b = back(), left = b.x - b.w / 2, edge = b.x + b.w / 2;
      // (she lies where she would throw him from, up, and holds still: only his own legs are asked)
      const plat = 'row' in who ? w.rows[who.row].plat : null;
      p.x = left + 14; p.y = SEA - WHO[b.who].up - 2; p.vx = p.vy = 0; p.grounded = false; p.swim = undefined; p.hanging = false; p.hp = p.maxHp;
      const floor = { id: 777000, x: left, y: SEA - WHO[b.who].up, width: b.w, height: 40, type: 'solid', style: 'log' } as never;
      const plats = (r.e as unknown as { platforms: unknown[] }).platforms;
      if (plat) plat.broken = true;
      plats.push(floor);
      let j = -1;
      for (let i = 0; i < 80; i++) {
        const pad: { right: true; press?: true; jump?: boolean } = { right: true };
        if (j < 0 && p.grounded && p.x > edge - 12 - off) { j = 0; pad.press = true; pad.jump = true; } else if (j >= 0) { j++; pad.jump = j !== k - 1; if (j === k) pad.press = true; }
        r.frame(pad);
        if (p.grounded && p.x > bank.x0 - 20 && p.y < SEA - bank.up + lower + 6) { made++; break; }
        if (p.y > SEA + 10) break;
      }
      plats.splice(plats.indexOf(floor), 1);
    }
    return made;
  } finally { setDifficulty('normal'); }
}

test('no double jump makes a ledge a heron lifts him to, nor the great breath\'s bank: 66 flown at each, both settings', () => {
  for (const s of SETTINGS) {
    const m = MARKS_63[s], rows = all(s, 'neighbours');
    assert.ok(HIGH.ledge - WHO.heron.up >= DOUBLE && HIGH.bank - WHO.manatee.up >= DOUBLE);
    assert.equal(m.herons.length, 4);
    for (const h of m.herons) assert.equal(doubles(s, { row: rows.findIndex((q) => q.x === h.row.x) }, h.ledge), 0, `${s}: the heron at x ${h.row.x} is skipped`);
    assert.equal(doubles(s, { herd: 3 }, m.crux.bank), 0, `${s}: the great breath is skipped`);
    // (the plant: the same flight does make a ledge 70 px lower, so a skip would be seen)
    assert.ok(doubles(s, { row: rows.findIndex((q) => q.x === m.herons[0].row.x) }, { x0: m.herons[0].ledge.x0, up: m.herons[0].ledge.up }, 70) > 0, `${s}: the flight cannot tell`);
  }
});

test('the stampede: three herds, a mud bank with a flag between each; the arch in the first, the tired calf in the second, all of it at once in the third; Easy is never harder', () => {
  const own = (l: { backs: ReadonlyArray<string | object> }, k: 'late' | 'tired') => l.backs.filter((q) => typeof q === 'object' && k in q).length;
  assert.deepEqual([CRUX.normal.lines.length, own(CRUX.normal.lines[1], 'late')], [2, 1]);
  assert.deepEqual([own(SECOND.normal.lines[0], 'late'), own(SECOND.normal.lines[0], 'tired')], [0, 1]);
  assert.deepEqual([own(THIRD.normal.lines[0], 'late'), own(THIRD.normal.lines[0], 'tired')], [1, 2], 'the third asks for both at once, and for the tired one twice (the lead, 12-23: harder by looking)');
  for (const q of [SECOND, THIRD]) assert.ok(q.easy.hold >= q.normal.hold && q.easy.gap <= q.normal.gap && q.easy.lines[0].backs.length <= q.normal.lines[0].backs.length && q.easy.lines[0].by <= q.normal.lines[0].by);
  for (const s of SETTINGS) {
    const m = MARKS_63[s], rings = all(s, 'rings').filter((q) => q.at === 'herd');
    assert.deepEqual(rings.map((q) => q.herd), [2, 3], `${s}: the otter once in each of the last two`);
    assert.deepEqual([m.second.mud.x0, m.third.mud.x0], [m.crux.plan.x1, m.second.plan.x1]);
    for (const q of [m.second.mud, m.third.mud]) assert.ok(all(s, 'flags').some((f) => f.x > q.x0 && f.x < q.x1), `${s}: a flag on the mud bank at x ${q.x0}`);
    // (they keep running: each herd strolls 260 px or more under him)
    for (const q of [m.crux.plan, m.second.plan, m.third.plan]) assert.ok(q.lines.reduce((a, l) => a + l.by, 0) >= 260, `${s}: ${q.lines.map((l) => l.by)}`);
  }
  assert.ok(CRUX.easy.hold >= CRUX.normal.hold && CRUX.easy.gap <= CRUX.normal.gap);
  CRUX.easy.lines.forEach((l, i) => assert.ok(l.backs.length <= CRUX.normal.lines[i].backs.length && l.by <= CRUX.normal.lines[i].by));
  assert.ok(CRUX.normal.gap <= HERD.gapMost);
  const N = all('normal', 'neighbours'), E = all('easy', 'neighbours');
  assert.deepEqual(E.map((q) => [q.who, q.hold, q.yawns, q.high]), N.map((q) => [q.who, q.hold, q.yawns, q.high]), 'Easy has the same neighbours (its own times are the piece\'s)');
  assert.ok(HOP.easy < HOP.normal);
  assert.ok(L('easy').width < L('normal').width);
  assert.ok(all('easy', 'hearts').length > all('normal', 'hearts').length);
  assert.deepEqual(all('easy', 'flags').length, all('normal', 'flags').length);
});

test('the hard leap over gray: three of them, LEAP across and up, a flag close before the first and the second pair', () => {
  const piers = all('normal', 'water').flatMap((q) => (q.kind === 'gray' ? q.roots ?? [] : [])).filter((q) => q.up > 100), ups = piers.map((q) => q.up);
  assert.deepEqual(ups, [WHO.manatee.up + LEAP.up, WHO.manatee.up + LEAP.up, WHO.manatee.up + 2 * LEAP.up]);
  const backs = all('normal', 'neighbours').filter((q) => q.who === 'manatee').map((q) => q.x + WHO.manatee.w / 2);
  for (const q of piers.slice(0, 2)) assert.ok(backs.some((x) => Math.abs(q.x0 - x - LEAP.across) <= 1), `the pier at x ${q.x0} is ${LEAP.across} px off a manatee`);
  assert.equal(piers[2].x0 - piers[1].x1, LEAP.across);
  for (const q of [piers[0], piers[1]]) assert.ok(all('normal', 'flags').some((f) => f.x < q.x0 && q.x0 - f.x < 1200), `a flag before the leap at x ${q.x0}`);
});

test('flags: never 2300 px or more apart, the stampede too (the lead, 12-23: "2,300 is the stage rule and it holds in 6-3 too"); a flag a second before it', () => {
  for (const s of SETTINGS) {
    const f = [0, ...all(s, 'flags').map((q) => q.x).sort((a, b) => a - b)], c = MARKS_63[s].crux;
    f.slice(1).forEach((x, i) => assert.ok(x - f[i] < 2300, `${s}: ${x - f[i]} px from ${f[i]} to ${x}`));
    assert.ok(c.lip - c.flag.x <= 285, `${s}: ${c.lip - c.flag.x} px from the flag to the first back`);
  }
});

test("the game's own check passes on both settings, all of it reached", () => {
  for (const s of SETTINGS) assert.deepEqual(validateAsJudged(generateStage(cfg(), s)).errors, [], s);
});

test('its petals keep every petal rule on both settings: none on a jump\'s arc, in a clump or a solid row, six on a screen at most', () => {
  for (const s of SETTINGS) assert.deepEqual(pickupCheck(generateStage(cfg(), s)), [], s);
});

test('a first-timer plays it from the start to the shrine, both settings, never lifted on, never under 2:00', () => {
  for (const s of SETTINGS) {
    const r = firstTimer('6-3', 1, { ...FT_KID, setting: s }, { cap: 400, dotSetting: true, realInput: true, taps: true });
    assert.deepEqual([r.end, r.rescues], ['shrine', 0], `${s}: ${r.end} at ${Math.round(r.time)} s`);
    assert.ok(r.time >= 120, `${s}: ${Math.round(r.time)} s`);
  }
});
