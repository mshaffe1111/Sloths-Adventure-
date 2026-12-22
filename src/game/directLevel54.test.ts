/**
 * 5-4 "The Leaf Song" (direct/level54.ts): the level as laid; the lead's words verbatim, each in one place; the tune (it never comes home until
 * the last leaf of the last gap, and the leaves stand as high as it goes); no web can be crossed with its leaves shut, by the longest flight he
 * has; the silent web opens for the bell alone, and ringing costs nothing; the second bell's bough is out of any jump's reach; two roads never
 * far apart; three real drops; Easy never harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { APART, LEVEL_54, LINE_IDS_54, LINES_54, MARKS_54, TUNE_54 } from './direct/level54.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { W5_TEACH } from './w5Kit.ts';
import type { W5Pads } from './w5Pads.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-4')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_54.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const web = (sim: RealPlay) => (sim.e as unknown as { w5: { web: W5Pads } }).w5.web;
const group = (sim: RealPlay, id: string) => web(sim).groups.findIndex((g) => g.id === id);
const beat = (s: Setting, name: string) => L(s).beats.find((b) => b.name === name)!;

/** the lead's words for 5-4, verbatim (reference/handoffs/briefs-1222/direct-54.txt): the one place a test holds them */
const WORDS = {
  tree: 'Hands off the silk.', treeDot: "Don't admire it, either.", bell: 'Did you hear that? Something heard that.', hum: 'Hm, hm, hmm.',
  admire: "You're admiring it.", admireDot: "I'm guarding you from it.", shut: "They won't open. Don't look at that silk.", ring: 'Just one little ring.',
  end: 'It bowed. Why did it bow?', endPokey: "It knows where we're going.",
} as const;
type W = keyof typeof WORDS;
const WHO: Record<W, 'Dot' | 'Pokey'> = { tree: 'Pokey', treeDot: 'Dot', bell: 'Dot', hum: 'Pokey', admire: 'Pokey', admireDot: 'Dot', shut: 'Dot', ring: 'Pokey', end: 'Dot', endPokey: 'Pokey' };
const ON: Partial<Record<W, string>> = { bell: 'bell', hum: 'pads:three:heard', ring: 'silk:doorbell', end: 'bow', endPokey: 'bow' };
/** the old 5-4's lines */
const GONE = ['Getting late. Silk lines ahead.', 'Silk way up high. A branch catches misses.', 'Nearly across.', "A bridge, a lovely bridge, I'm not admiring it, nor are you."];

test('the registry: 5-4 is its hand-made file on both settings, the same on every build; its row, journal and clue as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-4 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(withGoals(st).config.targetCount, 1, `${s}: the shrine alone opens the exit`);
  }
  assert.deepEqual([stageSpec(5, 4)?.type, stageSpec(5, 4)?.name, stageSpec(5, 4)?.desc], ['sprint', 'The Leaf Song', 'The web has a tune in it. Listen, then walk.']);
  assert.equal(STAGE_LINES['5-4'], "I rang the Queen's bell. It seemed rude to come without ringing.");
  assert.deepEqual(STAGE_CLUES['5-4'], { title: 'A Bell Far Off', text: "One small ring, far ahead. It didn't sound like a spider's." });
});

test("the words, verbatim, each held in one place, by their speaker and their moment; the old 5-4's lines are gone; the pieces' two lines are the lead's", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as W[]) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_54[k], '5-4', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_54[k], WORDS[k]);
  }
  for (const t of GONE) assert.ok(!rows.some((r) => r[4] === t || r[5] === t), `'${t}' is still a line`);
  assert.equal(W5_TEACH.silkline, 'Shiny ones let go! Green ones hold.');
  assert.equal(W5_TEACH.pads, 'Watch first. They go in order.');
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story, q.on]).sort(), (Object.keys(WORDS) as W[]).map((k) => [WORDS[k], WHO[k], ON[k]]).sort(), `${s}: exactly these lines are laid`);
});

test('the tune: three notes, five, the echo, the ding dong, the bell, and home only on the last leaf of the last gap; every leaf stands as high as its note', () => {
  for (const s of SETTINGS) {
    const G = all(s, 'pads');
    assert.deepEqual(G.map((g) => g.id), ['three', 'five', 'echo', 'swing', 'high', 'bell', 'stair', 'ask', 'home']);
    const notes = (id: string) => G.find((g) => g.id === id)!.at.map((a) => a.n);
    assert.deepEqual(notes('three'), [3, 2, 4]); // so mi la
    assert.deepEqual(G.find((g) => g.id === 'five')!.at.filter((a) => !a.with).map((a) => a.n), [3, 2, 4, 3, 2]); // so mi la so mi
    assert.equal(G.find((g) => g.id === 'five')!.at.filter((a) => a.with).length, 1, 'two leaves open together');
    assert.equal(G.find((g) => g.id === 'echo')!.echo, 'three');
    assert.deepEqual(notes('bell'), [...TUNE_54.bell]);
    assert.deepEqual(notes('ask'), notes('three'));
    assert.deepEqual(notes('home'), [3, 4, 2, 1, 0]); // so la mi re do
    // (the home note, low or high, ends no tune before the last but the second bell's, which nobody needs)
    for (const g of G) if (!g.echo && g.id !== 'home') { assert.ok(!g.at.some((a) => a.n === 0), `${g.id} has the home note`); if (g.id !== 'stair' && g.id !== 'high') assert.notEqual(g.at[g.at.length - 1].n, 5); }
    for (const g of G) if (!g.echo) for (const a of g.at) for (const b of g.at) if (a.n! > b.n!) assert.ok(a.y < b.y, `${g.id}: a higher note on a lower leaf`);
  }
});

/** his longest flight from a web's lip with every leaf held shut: a full run, a jump, the second jump `b` frames on, and his own leaf held. True if
 *  he is on the far bark (or anything past the lip that is not under it) */
function flies(s: Setting, id: string, a: number, b: number, level = false): boolean {
  const lip = MARKS_54[s].lips[id], sim = new RealPlay('5-4', 1);
  sim.safe = false;
  // (planted: the far bark down level with the near one)
  if (level) { const far = sim.platforms.filter((q) => q.x > lip.x + 100 && Math.abs(q.y - lip.y) < 120 && q.width > 200 && q.height > 60).sort((p, q) => p.x - q.x)[0]; far.y = lip.y; }
  sim.stand(lip.x - 240, lip.y);
  let j = -1;
  for (let i = 0; i < 190; i++) {
    const w = web(sim);
    w.st.forEach((q) => { q.on = false; q.t = 0; });
    w.groups.forEach((g) => g.pads.forEach((q) => { sim.platforms.find((z) => z.id === q.plat)!.broken = true; }));
    const p = sim.p;
    if (j < 0 && p.grounded && p.x > lip.x - 12) j = i;
    const u = j < 0 ? -1 : i - j;
    sim.frame({ right: true, press: u === 0 || u === b, jump: u >= 0 && (u < a || u >= b) });
    if (u > 4 && sim.p.grounded) return sim.p.x > lip.x + 100 && sim.p.y < lip.y + 40;
    if (sim.p.y > lip.y + 160) return false;
  }
  return false;
}
test('THE TUNE IS THE ONLY WAY: with the leaves shut, no jump, second jump and glide carries him over the three, the five, the echo or the silent web (planted: with a far bark level with the near one, it does)', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const id of ['three', 'five', 'echo', 'bell']) for (const a of [6, 9, 12]) for (let b = a + 1; b <= a + 13; b += 3) assert.ok(!flies(s, id, a, b), `${s}: '${id}' is flown over (held ${a}, the second jump at ${b})`);
    const over = [6, 9, 12].flatMap((a) => [1, 4, 7, 10, 13].map((d) => flies(s, 'three', a, a + d, true))).filter(Boolean).length;
    assert.ok(over > 0, `${s}: the planted level gap is never flown over: this test sees nothing`);
  });
});

test('RING THE BELL: the silent web stays shut for whoever waits; the line pulled, it plays its tune once and sleeps; rung again it plays again; no heart is ever lost to it', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = new RealPlay('5-4', 1), M = MARKS_54[s], i = () => group(sim, 'bell');
    sim.safe = false;
    sim.stand(M.lips.bell.x - 60, M.lips.bell.y);
    for (let k = 0; k < 30 * 20; k++) { sim.frame(); assert.ok(!web(sim).st[i()].on, `${s}: it woke by itself`); }
    const hp = sim.p.hp;
    for (let ring = 0; ring < 3; ring++) {
      sim.stand(M.doorbell - 6, M.lips.bell.y);
      for (let k = 0; k < 40 && !sim.p.isVineSwinging; k++) sim.frame({ press: k === 2, jump: k >= 2 && k < 12, up: k > 5 });
      assert.ok(sim.p.isVineSwinging, `${s}: a plain hop takes the line`);
      let opened = 0, k = 0;
      const was = web(sim).groups[i()].pads.map(() => false);
      for (; k < 30 * 40 && !(opened === was.length && !web(sim).st[i()].on); k++) {
        sim.frame();
        was.forEach((q, n) => { if (!q && web(sim).at(i(), n).phase === 'open') { was[n] = true; opened++; } });
      }
      assert.equal(opened, 5, `${s}: ring ${ring + 1}: ${opened} leaves opened`);
      assert.ok(!web(sim).st[i()].on, `${s}: asleep again after its one round`);
    }
    assert.equal(sim.p.hp, hp);
  });
});

test('RING IT AGAIN: the hidden bough is over any jump from the road, its stair opens only for the second line, and the level is whole without it', () => {
  for (const s of SETTINGS) {
    const M = MARKS_54[s], b = beat(s, '7b ring it again'), low = b.floors!.find((q) => !q.thin && q.x1 === b.x1)!.y;
    assert.ok(low - M.secret.y > 190, `${s}: ${low - M.secret.y} px over the road: a double jump reaches it`);
    assert.equal(b.pads![0].ring!.line, 'again');
    assert.ok(all(s, 'stumps').some((q) => q.x === M.secret.x && q.floor === M.secret.y));
  }
});

test('two roads: at least four times, never further apart than APART; a bough ends well short of a real drop', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), boughs = F.filter((q) => q.thin), M = MARKS_54[s];
    const far = new Set<string>();
    for (let x = 5; x < L(s).width; x += 10) {
      const over = boughs.filter((q) => x >= q.x0 && x < q.x1), under = F.filter((q) => !q.thin && x >= q.x0 && x < q.x1);
      if (!over.length || !under.length) continue;
      const d = Math.min(...under.map((q) => q.y)) - Math.max(...over.map((q) => q.y));
      if (d > APART) far.add(L(s).beats.find((b) => x >= b.x0 && x < b.x1)!.name);
    }
    assert.deepEqual([...far], [], s);
    for (const id of ['five', 'echo', 'bell']) for (const q of boughs) assert.ok(q.x1 > M.lips[id].x || M.lips[id].x - q.x1 >= 320 || q.y > M.lips[id].y, `${s}: a bough ends ${M.lips[id].x - q.x1} px before the drop at '${id}'`);
  }
});

test('three real drops (the five, the echo, the bell), each with a flag before it; a floor under everything else; flags at most 2,300 apart, never on soft ground; 90 to 130 petals; flat single road under 35%', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), M = MARKS_54[s], drops: string[] = [];
    for (const b of L(s).beats) for (let x = b.x0 + 5; x < b.x1; x += 10) if (!F.some((q) => x >= q.x0 && x < q.x1) && !drops.includes(b.name)) drops.push(b.name);
    assert.deepEqual(drops, ['4 five notes', '5 the echo', '7 ring the bell'], s);
    for (const id of ['five', 'echo', 'bell']) assert.ok(M.flags.some((q) => q.x < M.lips[id].x && M.lips[id].x - q.x < 900), `${s}: no flag before '${id}'`);
    let prev = 0;
    for (const q of M.flags) {
      assert.ok(q.x - prev <= 2300, `${s}: ${prev} -> ${q.x}`);
      assert.ok(F.some((z) => !z.soft && z.y === q.y && q.x > z.x0 && q.x < z.x1), `${s}: the flag at ${q.x} stands on no bark`);
      prev = q.x;
    }
    assert.ok(M.exit.x - prev < 2000);
    const n = generateStage(cfg(), s).collectibles.filter((c) => c.type === 'flower').length;
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
    let flat = 0;
    for (let x = 5; x < L(s).width; x += 10) { const at = F.filter((q) => x >= q.x0 && x < q.x1); if (new Set(at.map((q) => q.y)).size === 1 && !at.every((q) => q.soft)) flat += 10; }
    assert.ok(flat / L(s).width < 0.35, `${s}: ${(100 * flat / L(s).width).toFixed(1)}%`);
  }
});

test('Easy is never harder: the same road, leaves, lines, flags and petals, and a heart by every flag', () => {
  assert.deepEqual([L('easy').width, L('easy').exit], [L('normal').width, L('normal').exit]);
  for (const k of ['floors', 'flags', 'climbs', 'stumps', 'pads', 'silkLines', 'lianas', 'petals', 'props', 'blooms', 'says'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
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
