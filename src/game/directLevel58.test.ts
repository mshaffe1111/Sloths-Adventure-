/**
 * 5-8 "Where She Stopped" (direct/level58.ts): the level as laid. The lead's words verbatim, each in one place; the design's order; HE ONLY EVER
 * WAITS ON BARK; the wave cut to his own pace; nothing that comes and goes can be leapt while it is away (the lead, 12-22, found by DIRECT-54);
 * the silent walk (no word, no petal, no flag in it); the stump and the album in the shade; Easy never harder; the game's own checks; and a
 * first-timer's play from the rim to the shrine on both settings. Each rule that could go quietly wrong carries its plant.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_HINTS } from './finds.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { stageLine } from './wayside.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_58, LINE_IDS_58, LINES_58, MARKS_58, NEXT_LINE, PACE } from './direct/level58.ts';
import { breathAt, breathOf, crossShare, layMoons, stepThere, type Moon, type MoonRow } from './w5Moon.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { flightReach, PHYS } from './physics.ts';
import { STUMP, W5_TEACH } from './w5Kit.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-8' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_58.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const kinds = (m: MoonRow) => m.steps.map((q) => (q.only === 'light' ? 'l' : q.only === 'shade' ? 's' : 'b')).join('');
const breathing = (s: Setting) => all(s, 'moons').filter((m) => !m.dark && !m.follow);
const inBeat = (s: Setting, n: number) => { const B = MARKS_58[s].beats; return (x: number) => x >= B[n] && x < (B[n + 1] ?? Infinity); };

/** the lead's words for 5-8, verbatim (reference/handoffs/briefs-1222/direct-58.txt, 12-22): the one place a test holds them */
const WORDS = {
  stare: "Anyway! Did I tell you about my cousin's nest?", stare2: "It's a very bad nest. Keep walking.",
  light: 'Dot, did you see that?', light2: 'See what?', here: 'She stopped here.', here2: "And you're not going to.",
} as const;
const WHO: Record<keyof typeof WORDS, 'Dot' | 'Pokey'> = { stare: 'Dot', stare2: 'Dot', light: 'Pokey', light2: 'Dot', here: 'Pokey', here2: 'Dot' };

test('the registry: 5-8 is its hand-made file on both settings, the same stage on every build; its row, journal, clue and the album\'s hint as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-8 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
    assert.equal(withGoals(st).config.targetCount, 1, s);
  }
  assert.deepEqual([stageSpec(5, 8)?.type, stageSpec(5, 8)?.name, stageSpec(5, 8)?.desc], ['sprint', 'Where She Stopped', 'The prettiest valley on the road. Keep walking.']);
  assert.equal(STAGE_LINES['5-8'], 'She told me not to stop, and it was the only place she did.');
  assert.deepEqual([STAGE_CLUES['5-8'].title, STAGE_CLUES['5-8'].text], ['One Grey Thread', 'Fine, strong and grey. Nothing in the valley is grey.']);
  assert.equal(DOT_HINTS.w5_book, "Where She Stopped. Find the stump the light can't reach.");
});

test("the words, verbatim, each held in one place and said by its speaker in road order; the old 5-8's aside is gone (it played in the silent walk)", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    const mine = rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]);
    assert.deepEqual(mine.map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_58[k], '5-8', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_58[k], WORDS[k]);
  }
  assert.deepEqual(rows.filter((r) => r[1] === '5-8').map((r) => r[0]).sort(), Object.values(LINE_IDS_58).sort());
  assert.equal(W5_TEACH.moon, "The flower's breathing. Walk with it.");
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story]), (Object.keys(WORDS) as Array<keyof typeof WORDS>).map((k) => [WORDS[k], WHO[k]]), s);
  assert.equal(stageLine(5, 8), undefined, 'an aside still plays on 5-8');
});

test("the design's order: the rim's chair, the first breath over solid ground, the arch and the dip, the stare, the two flowers over the shade, the dark flower at the lowest place, the wave and the five leaves, the carving, the great flower, the walk", () => {
  for (const s of SETTINGS) {
    const M = MARKS_58[s], B = M.beats;
    assert.deepEqual(Object.keys(B), ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    assert.ok(all(s, 'chairs').length === 1 && all(s, 'chairs')[0].x1 < 700, `${s}: one chair, at the rim`);
    assert.deepEqual([2, 3, 4, 5, 7].map((n) => breathing(s).filter((m) => inBeat(s, n)(m.steps[0].x)).length), [1, 2, 3, 6, 9], `${s}: the flowers a beat`);
    assert.deepEqual(all(s, 'moons').filter((m) => m.dark).map((m) => inBeat(s, 6)(m.x)), [true]);
    assert.deepEqual(all(s, 'moons').filter((m) => m.follow).map((m) => [m.x, m.steps.length]), [[M.flower, 18]]);
    assert.deepEqual(all(s, 'carvings').map((c) => [c.x, c.warn]), [[M.carving, 'look']]);
    assert.deepEqual(all(s, 'pads').map((p) => p.at.length), [5]);
    // (the lowest ground he must stand on is the dark flower's)
    const low = Math.max(...all(s, 'floors').filter((q) => !q.thin && inBeat(s, 6)(q.x0)).map((q) => q.y));
    assert.equal(all(s, 'moons').find((m) => m.dark)!.floor, low);
    const st = generateStage(cfg(), s) as unknown as { enemies: unknown[]; zones?: unknown[] };
    assert.ok(!st.enemies.length && !(st.zones ?? []).length, `${s}: nothing on it hurts but a fall`);
  }
});

/** "the hardest place of 5-8, asked for by Matt's order of 12-22 that levels get harder; the lead, 12-22": the least share of a breath he may set off in */
const HARDEST = 0.2;
test("THE WAVE: the hardest place, late, a flag at its foot and one on its far bank: six steps on Normal there in the light alone with no rest between, each flower opening after the last; he may set off in a fifth of a breath or more, and in no more than a third; Easy may stop on every other step", () => {
  for (const s of SETTINGS) {
    const M = MARKS_58[s], rows = breathing(s).filter((m) => m.onward), st = rows.flatMap((m) => m.steps.map((q) => ({ q, phase: m.phase ?? 0 })));
    assert.equal(st.map((o) => (o.q.only ?? 'both')[0]).join(''), s === 'normal' ? 'llllll' : 'lblblb', s);
    assert.ok(M.crux / L(s).exit.x > 0.7, `${s}: ${(M.crux / L(s).exit.x * 100).toFixed(0)}% through`);
    const flags = all(s, 'flags').map((f) => f.x), foot = Math.max(...flags.filter((x) => x < M.crux)), far = Math.min(...flags.filter((x) => x > M.crux));
    assert.ok(M.crux - foot < 300 && far - st[st.length - 1].q.x < 440, `${s}: flags at ${foot} and ${far}`);
    // (each opens after the one before it: the next one opening is his cue)
    const opens = rows.map((m) => { for (let t = 0; t < breathOf(s); t += 0.01) if (!breathAt(t - 0.01, m.phase ?? 0, s).petal && breathAt(t, m.phase ?? 0, s).petal) return t; return NaN; });
    for (let i = 1; i < opens.length; i++) { const d = (opens[i] - opens[i - 1] + breathOf(s)) % breathOf(s); assert.ok(d > 1 && d < 1.6, `${s}: flower ${i + 1} opens ${d.toFixed(2)} s after the one before it`); }
    if (s === 'easy') continue;
    const laid = layMoons(rows, [], ((i) => () => i++)(1), s), share = crossShare(laid.flatMap((m) => m.steps.map((q) => ({ st: q, phase: m.phase }))), s);
    assert.ok(share >= HARDEST && share <= 1 / 3, `${(share * 100).toFixed(0)}% of a breath`);
  }
});

/** the shade-only steps he would have to wait for on a petal: any that does not follow a bank, an islet or another shade-only step */
const petalWaits = (rows: MoonRow[]) => rows.filter((m) => /[bl]s/.test(kinds(m))).map((m) => `${kinds(m)} at ${m.steps[0].x}`);
test('he only ever waits on bark: every shade-only step comes straight off a bank, an islet or another shade-only step; planted, RED', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(petalWaits(breathing(s)), [], s);
    const planted = structuredClone(breathing(s));
    const at = planted.findIndex((m) => m.steps.length >= 3 && !m.steps[0].only);
    planted[at].steps[1].only = 'shade';
    assert.equal(petalWaits(planted).length, 1, 'the check sees a shade-only step after a petal');
  }
});

/** the share of a breath in which he may set off as the first flower does what it does and never stop: every step there as he comes to it */
const walkShare = (rows: MoonRow[], s: Setting, phases = rows.map((m) => m.phase ?? 0)): number => {
  const all = rows.flatMap((m, i) => m.steps.map((q) => ({ q, phase: phases[i] }))), x0 = all[0].q.x, P = breathOf(s), N = Math.round(P / 0.05);
  const there = (o: (typeof all)[number], t: number) => { const b = breathAt(t, o.phase, s); return (b.petal && o.q.only !== 'shade') || (b.bark && o.q.only !== 'light'); };
  let ok = 0;
  for (let i = 0; i < N; i++) if (all.every((o) => [-0.2, 0, 0.25, 0.5].every((u) => there(o, i * 0.05 + 0.75 + (o.q.x - x0) / PACE + u)))) ok++;
  return ok / N;
};
test('the wave is cut to his own walking pace: the first wave of the full ask may be walked without one stop from a third of a breath or more, better than half a breath apart; its last flower begins with shade', () => {
  for (const s of SETTINGS) {
    const seven = breathing(s).filter((m) => inBeat(s, 7)(m.steps[0].x)), first = seven.slice(0, 3);
    const mine = walkShare(first, s), half = walkShare(first, s, first.map((_m, i) => (i * 0.5) % 1));
    assert.ok(mine >= 0.33 && mine > half, `${s}: ${(mine * 100).toFixed(0)}% as laid, ${(half * 100).toFixed(0)}% half a breath apart`);
    assert.ok(kinds(seven[seven.length - 1]).startsWith('s'), `${s}: he lets the light go on without him`);
    // (no wait is long: every run of timed steps may be set off on from 45% of a breath or more, 4.6 s of waiting at most)
    for (const m of breathing(s)) {
      const laid = layMoons([m], [], ((i) => () => i++)(1), s)[0] as Moon;
      let run: Moon['steps'] = [];
      for (const q of [...laid.steps, null]) {
        if (q && (q.petal === undefined || q.bark === undefined)) { run.push(q); continue; }
        if (run.length) { const share = crossShare(run.map((st) => ({ st, phase: m.phase ?? 0 })), s); assert.ok(share >= 0.45, `${s}: ${kinds(m)} at ${m.steps[0].x}: ${(share * 100).toFixed(0)}%`); }
        run = [];
      }
      assert.ok(laid.steps.every((q) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some((t) => stepThere(q, m.phase ?? 0, t, s))));
    }
  }
});

/** the best he can do off a lip onto a ledge `up` px over it: the running jump, the second jump and the leaf held all the way (physics.ts), and OVER
 *  what that table leaves out: his feet over both lips and the engine's late jump. Measured in the real engine, every piece away (DIRECT-58, 12-22):
 *  the table's 552 px on the level is 638 on Normal and 673 on Easy; no drop makes a leap longer than CAP (the leaf's breath: 757 and 773 from 188 up) */
const OVER = 125, CAP = 800;
const leap = (up: number): number => Math.min(CAP, OVER + Math.max(...[1 / 30, 1 / 60].map((dt) => flightReach(up, { v0: PHYS.jumpV, vx: PHYS.maxRun, dbl: true, dt, glide: true }))));
/** the crossings (a flower's run, the dark flower's, a web) he could leap whole with everything that comes and goes away, lip to far ledge */
/** flowers whose steps go on from one another's with no bark between are one crossing */
const together = (rows: MoonRow[]): MoonRow[][] => {
  const out: MoonRow[][] = [];
  for (const m of rows) { const last = out[out.length - 1]?.at(-1); if (last && !last.dark && !m.dark && m.steps[0].x - last.steps[last.steps.length - 1].x < 200) out[out.length - 1].push(m); else out.push([m]); }
  return out;
};
const leapt = (lay: DirectLayout): string[] => {
  const hard = lay.beats.flatMap((b) => b.floors ?? []).filter((f) => !f.soft);
  const runs = [...together(lay.beats.flatMap((b) => b.moons ?? []).filter((m) => !m.follow)).map((g) => ({ n: `${g[0].dark ? 'dark' : g.map(kinds).join('')} at ${g[0].x}`, xs: g.flatMap((m) => m.steps.map((q) => q.x)) })), ...lay.beats.flatMap((b) => b.pads ?? []).map((p) => ({ n: `web ${p.id}`, xs: p.at.map((q) => q.x) }))];
  // (beat 4's two roads over the drop are two ways to do it, each an ask: its low one's shelves stand under the light's)
  const four = (x: number) => x > MARKS_58.normal.beats[4] && x < MARKS_58.normal.beats[5] - 100;
  return runs.filter((q) => !four(q.xs[0])).flatMap(({ n, xs }) => {
    const a = Math.min(...xs) - 48, z = Math.max(...xs) + 48;
    // (over solid ground near under it a run is not a crossing: he may walk under it)
    if (hard.some((f) => !f.thin && f.x0 < (a + z) / 2 && f.x1 > (a + z) / 2)) return [];
    const from = hard.filter((f) => f.x1 <= a + 2 && f.x1 > a - 200), to = hard.filter((f) => f.x0 >= z - 2 && f.x0 < z + 200);
    assert.ok(from.length && to.length, `${n}: no lip or no far ledge found`);
    return from.some((f) => to.some((t) => t.x0 - f.x1 < leap(f.y - t.y))) ? [n] : [];
  });
};
test('nothing that comes and goes can be leapt while it is away: no run over a drop, not the dark flower, neither web; planted (a web\'s far bank level with its near one, and nearer), RED', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(leapt(L(s)), [], s);
    const P = structuredClone(L(s)), web = P.beats.flatMap((b) => b.pads ?? []).find((p) => p.id === 'five')!;
    const lip = web.at[0].x - 66, far = P.beats.flatMap((b) => b.floors ?? []).find((f) => f.x0 === lip + 584)!, near = P.beats.flatMap((b) => b.floors ?? []).find((f) => f.x1 === lip)!;
    far.y = near.y;
    far.x0 = web.at[4].x + 50;
    assert.deepEqual(leapt(P), ['web five'], 'the check sees a web he can leap');
  }
});

test('the crux: a flag within 5 s before it, then on Normal three steps in the light alone with nothing between to wait on; he may set off to walk them in a fair share of a breath; Easy has a whole step among them', () => {
  for (const s of SETTINGS) {
    const M = MARKS_58[s], two = breathing(s).filter((m) => m.steps[0].x > M.crux && m.steps[0].x < M.crux + 640).slice(0, 2);
    assert.deepEqual(two.map(kinds), s === 'normal' ? ['ll', 'l'] : ['lb', 'l']);
    assert.ok(all(s, 'flags').some((f) => f.x < M.crux && M.crux - f.x < 5 * PHYS.maxRun), `${s}: no flag near before it`);
    const share = walkShare(two, s);
    assert.ok(share >= 0.2 && share <= 0.75, `${s}: he may set off in ${(share * 100).toFixed(0)}% of a breath`);
  }
});

test('he walks on: from the lip to the far ground nothing is said, laid to pick or saved; the last line is said well before it; every step touches the next', () => {
  for (const s of SETTINGS) {
    const M = MARKS_58[s], end = M.lip + 1800, inside = (x: number) => x > M.lip - 40 && x < end;
    for (const k of ['petals', 'flags', 'says', 'hearts'] as const) assert.deepEqual((all(s, k) as Array<{ x: number }>).filter((q) => inside(q.x)), [], `${s}: ${k} in the walk`);
    const last = Math.max(...all(s, 'says').map((q) => q.x));
    assert.ok(M.lip - last >= 450, `${s}: the last line is too near the walk`);
    // (and clear of the moment the piece closes every card, 260 px before the flower for 0.3 s: a line inside it is never said)
    assert.ok(last >= M.flower - 260 + 0.3 * PHYS.maxRun + 20, `${s}: the last line falls where cards are closed`);
    // (a line right after another: far enough on that the first has been read, or it is dropped unsaid)
    const says = all(s, 'says').map((q) => q.x);
    for (let i = 1; i < says.length; i++) assert.ok(says[i] - says[i - 1] >= NEXT_LINE, `${s}: line ${i} is ${says[i] - says[i - 1]} px after the one before it`);
    const st = all(s, 'moons').find((m) => m.follow)!.steps;
    for (let i = 1; i < st.length; i++) assert.equal(st[i].x - st[i - 1].x, 100);
  }
});

test('the shade under the two flowers: the stump gives its petal to a player who stands still by it, and the album lies in the fern beside it; neither is on the road', () => {
  for (const s of SETTINGS) played(s, () => {
    const M = MARKS_58[s], q = all(s, 'stumps')[0], find = all(s, 'finds')[0];
    assert.deepEqual([all(s, 'stumps').length, all(s, 'finds').length, find.id, q.x], [1, 1, 'w5_book', M.stump]);
    assert.ok(find.floor === q.floor && Math.abs(find.x - q.x) < 260 && q.floor > Math.max(...breathing(s).filter((m) => inBeat(s, 5)(m.x)).flatMap((m) => m.steps.map((z) => z.y))) + 100, `${s}: under the light's steps`);
    const id = (generateStage(cfg(), s) as unknown as { proto: { w5: { stumps: Array<{ petalId: number }> } } }).proto.w5.stumps[0].petalId;
    const sim = new RealPlay('5-8', 1);
    sim.stand(q.x - STUMP.reach + 10, q.floor);
    sim.frame({ right: true });
    const petal = () => sim.collectibles.find((c) => c.id === id)!;
    assert.ok(!petal().collected);
    sim.wait(2.5);
    for (let i = 0; i < 24; i++) sim.frame({ right: i < 14, left: i >= 14 });
    assert.ok(petal().collected, `${s}: the stump's petal`);
  });
});

test('flags: at most 2,300 px apart but over the walk, which nothing can drop him from (3,700, the lead, 12-22: solid ground, then a walk whose every step holds him, and a CHECKPOINT! would break its silence); a trail of 90 to 130 petals, never 2,080 px without one', () => {
  for (const s of SETTINGS) {
    const M = MARKS_58[s], xs = [L(s).spawn.x, ...all(s, 'flags').map((f) => f.x), L(s).exit.x];
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= (xs[i - 1] < M.lip && xs[i] > M.lip ? 3700 : 2300), `${s}: ${xs[i - 1]} -> ${xs[i]}`);
    const p = all(s, 'petals').map((q) => q.x).sort((a, b) => a - b);
    assert.ok(p.length >= 90 && p.length <= 130, `${s}: ${p.length} petals`);
    for (let i = 1; i < p.length; i++) assert.ok(p[i] - p[i - 1] < 2080, `${s}: bare from ${p[i - 1]}`);
  }
});

/** the hard ground he may run on without doing a thing: floors that touch, end to end (a crumbling shelf, a step that comes and goes and a gap are asks) */
const plain = (s: Setting): Array<[number, number, number]> => {
  const out: Array<[number, number, number]> = [];
  for (const f of all(s, 'floors').filter((q) => !q.crumble && !q.soft).sort((a, b) => a.x0 - b.x0)) {
    const last = out[out.length - 1];
    if (last && f.x0 <= last[1] && Math.abs(f.y - last[2]) < 110) [last[1], last[2]] = [Math.max(last[1], f.x1), f.y];
    else out.push([f.x0, f.x1, f.y]);
  }
  return out;
};
test('no straight running on Normal (the lead, 12-22): from the first real gap on, never over 700 px of plain ground between two things he must do, but the place she stopped, which is a rest', () => {
  const B = MARKS_58.normal.beats, long = plain('normal').filter(([a, z]) => z - Math.max(a, B[3]) > 700 && a < MARKS_58.normal.lip).map(([a]) => a);
  assert.ok(long.every((a) => a > B[8] - 400), `plain ground from ${long.join(', ')}`);
});

test('Easy is never harder: every ledge, flag, leaf and pot of Normal, and floors under the drops Normal leaves open; no step comes and goes that Normal has whole; its hops no longer; a heart by every flag', () => {
  for (const k of ['flags', 'pads', 'steam', 'says', 'chairs', 'carvings'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  const timed = (s: Setting) => breathing(s).flatMap((m) => m.steps).filter((q) => q.only).length;
  assert.ok(timed('easy') < timed('normal'));
  const under = (s: Setting) => all(s, 'floors').filter((q) => !q.thin && !q.crumble).reduce((a, q) => a + q.x1 - q.x0, 0);
  assert.ok(under('easy') > under('normal') + 3000);
  assert.ok(!all('easy', 'floors').some((q) => q.crumble), 'nothing crumbles on Easy');
  const n = breathing('normal'), e = breathing('easy');
  assert.equal(e.length, n.length);
  e.forEach((m, i) => { for (let k = 1; k < m.steps.length; k++) assert.ok(m.steps[k].x - m.steps[k - 1].x <= n[i].steps[k].x - n[i].steps[k - 1].x); });
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) <= 100), `a heart by the flag at ${f.x}`);
});

test("the game's own checks pass on both settings: the level check, and every petal kept by the petal rules", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
  }
});
