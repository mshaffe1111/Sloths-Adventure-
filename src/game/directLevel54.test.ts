/**
 * 5-4 "The Leaf Song" (direct/level54.ts): the level as laid; the lead's words verbatim, each in one place; the tune (it never comes home until
 * the last leaf of the crux, and the leaves stand as high as it goes); no web can be crossed with its leaves shut, by the longest flight he has;
 * the crux's three webs are silent till each one's own bell is pulled, and ringing costs nothing; the brave way's bough is out of any jump's reach;
 * no straight running (HARDER, 12-22); every web from the third on is over a real drop on Normal and a soft bed on Easy; the game's own checks.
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
import { LEVEL_54, LINE_IDS_54, LINES_54, MARKS_54, TUNE_54 } from './direct/level54.ts';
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
const ON: Partial<Record<W, string>> = { bell: 'bell', hum: 'pads:three:crossed', ring: 'silk:doorbell', end: 'bow', endPokey: 'bow' };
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
  // (the web's own lesson is laid too, once, on the bark before the first web: it comes before the song, never webs later)
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').filter((q) => q.teach).map((q) => [q.text, q.thing, q.x < MARKS_54[s].lips.three.x - 410 && q.x > MARKS_54[s].lips.three.x - 700]), [[W5_TEACH.pads, 'leafPad', true]], s);
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').filter((q) => !q.teach).map((q) => [q.text, q.story, q.on]).sort(), (Object.keys(WORDS) as W[]).map((k) => [WORDS[k], WHO[k], ON[k]]).sort(), `${s}: exactly these lines are laid`);
});

test('the tune: three notes, four, five, the echo, the ding dong, the bell and back again, and home only on the last leaf of the crux; every leaf stands as high as its note', () => {
  for (const s of SETTINGS) {
    const G = all(s, 'pads');
    assert.deepEqual(G.map((g) => g.id), ['three', 'four', 'five', 'echo', 'swing', 'bell', 'back', 'home', 'stair', 'sing', 'along']);
    const notes = (id: string) => G.find((g) => g.id === id)!.at.map((a) => a.n);
    assert.deepEqual(notes('three'), [3, 2, 4]); // so mi la
    assert.deepEqual(G.find((g) => g.id === 'five')!.at.filter((a) => !a.with).map((a) => a.n), [3, 2, 4, 3, 2]); // so mi la so mi
    assert.equal(G.find((g) => g.id === 'five')!.at.filter((a) => a.with).length, 1, 'two leaves open together');
    assert.equal(G.find((g) => g.id === 'echo')!.echo, 'three');
    assert.deepEqual(notes('bell'), [...TUNE_54.bell]);
    assert.deepEqual(notes('four'), [3, 2, 4, 5]); // so mi la, and the high do
    assert.equal(G.find((g) => g.id === 'back')!.echo, 'bell', 'the crux comes back the other way round');
    assert.deepEqual(notes('home'), [3, 4, 2, 1, 0]); // so la mi re do
    assert.deepEqual(notes('sing'), notes('three'), 'the whole song: the first tune he learned');
    assert.deepEqual(notes('along'), notes('home').slice(0, 3), '... and the start of its answer');
    // (the home note, low or high, is on no leaf before the last web)
    for (const g of G) if (!g.echo && g.id !== 'home') { assert.ok(!g.at.some((a) => a.n === 0), `${g.id} has the home note`); }
    for (const g of G) if (!g.echo) for (const a of g.at) for (const b of g.at) if (a.n! > b.n!) assert.ok(a.y < b.y, `${g.id}: a higher note on a lower leaf`);
  }
});

/** his longest flight from a web's lip with every leaf held shut: a full run, a jump, the second jump `b` frames on, and his own leaf held. True if
 *  he is on the far bark (or anything past the lip that is not under it) */
function flies(s: Setting, id: string, a: number, b: number, level = false): boolean {
  const lip = MARKS_54[s].lips[id], sim = new RealPlay('5-4', 1), dir = id === 'back' ? -1 : 1, room = id === 'back' || id === 'home' || id === 'along' ? 100 : 240;
  sim.safe = false;
  // (planted: the far bark down level with the near one)
  if (level) { const far = sim.platforms.filter((q) => q.x > lip.x + 100 && Math.abs(q.y - lip.y) < 120 && q.width >= 180 && q.height > 60).sort((p, q) => p.x - q.x)[0]; far.y = lip.y; }
  sim.stand(lip.x - dir * room, lip.y);
  let j = -1;
  for (let i = 0; i < 190; i++) {
    const w = web(sim);
    w.st.forEach((q) => { q.on = false; q.t = 0; });
    w.groups.forEach((g) => g.pads.forEach((q) => { sim.platforms.find((z) => z.id === q.plat)!.broken = true; }));
    const p = sim.p;
    if (j < 0 && p.grounded && (p.x - lip.x) * dir > -12) j = i;
    const u = j < 0 ? -1 : i - j;
    sim.frame({ ...(dir > 0 ? { right: true } : { left: true }), press: u === 0 || u === b, jump: u >= 0 && (u < a || u >= b) });
    if (u > 4 && sim.p.grounded) return (sim.p.x - lip.x) * dir > 100 && sim.p.y < lip.y + 40;
    if (sim.p.y > lip.y + 160) return false;
  }
  return false;
}
test('THE TUNE IS THE ONLY WAY: with the leaves shut, no jump, second jump and glide carries him over the three, the four, the five, the echo, any web of the tower or either tune of the whole song (planted: with a far bark level with the near one, it does)', () => {
  for (const s of SETTINGS) played(s, () => {
    // (Easy's moss under the four has a vine out at its far end, met over a floor in the first third: the low road is a way past there)
    for (const id of ['three', 'four', 'five', 'echo', 'bell', 'back', 'home', 'sing', 'along']) if (s === 'normal' || id !== 'four') for (const a of [6, 9, 12]) for (let b = a + 1; b <= a + 13; b += 3) assert.ok(!flies(s, id, a, b), `${s}: '${id}' is flown over (held ${a}, the second jump at ${b})`);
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

test('the crux: each web wakes for its own line and no other, the next one still silent; the way up is over him, never a flight from the road', () => {
  for (const s of SETTINGS) {
    const b = beat(s, '8 ring the bell'), T = MARKS_54[s].tower, lines = all(s, 'silkLines').filter((q) => q.id);
    assert.deepEqual(b.pads!.map((g) => [g.id, g.ring?.line]), [['bell', 'doorbell'], ['back', 'again'], ['home', 'homebell']]);
    assert.deepEqual(lines.map((q) => q.id).sort(), ['again', 'doorbell', 'homebell', 'third']);
    // (the webs one over the other: no leaf of one is a double jump from the web under it)
    const web2 = (id: string) => layDirect(cfg(), L(s), s) && (generateStage(cfg(), s) as unknown as { proto: { w5: { web: { groups: Array<{ id: string; pads: Array<{ x: number; y: number }> }> } } } }).proto.w5.web.groups.find((g) => g.id === id)!.pads;
    for (const [lo, hi] of [['bell', 'back'], ['back', 'home']]) for (const p of web2(lo)) for (const q of web2(hi)) if (Math.abs(p.x - q.x) < 160) assert.ok(p.y - q.y > 190, `${s}: from '${lo}' at ${p.x} up to '${hi}' at ${q.x}: ${p.y - q.y} px`);
    assert.ok(T.R < T.Q && T.R2 < T.R && T.T < T.R2);
  }
  played('normal', () => {
    const sim = new RealPlay('5-4', 1), M = MARKS_54.normal;
    sim.safe = false;
    sim.stand(M.lips.back.x + 60, M.lips.back.y);
    for (let k = 0; k < 30 * 12; k++) { sim.frame(); for (const id of ['bell', 'back', 'home']) assert.ok(!web(sim).st[group(sim, id)].on, `'${id}' woke by itself`); }
  });
});

test('RING IT AGAIN, the brave way: the hidden bough is over any jump from the road, its stair over an open drop, and the level is whole without it', () => {
  for (const s of SETTINGS) {
    const M = MARKS_54[s], b = beat(s, '8b ring it again'), low = b.floors!.find((q) => !q.thin && q.x0 < M.secret.x && q.x1 > M.secret.x)!.y;
    assert.ok(low - M.secret.y > 190, `${s}: ${low - M.secret.y} px over the road: a double jump reaches it`);
    assert.equal(b.pads![0].ring!.line, 'third');
    assert.ok(b.petals!.filter((q) => q.floor < M.secret.y + 30 && Math.abs(q.x - M.secret.x) < 130).length >= 5 && b.hearts!.length >= 1, `${s}: a crown of petals and a heart up there`);
  }
});

test('THE WHOLE SONG, the hardest place: in the last fifth, a flag on the ledge between its tunes, and a climb from there over nothing on Normal, each step narrow and too high for one jump; on Easy a soft stair, no step over 80', () => {
  for (const s of SETTINGS) {
    const M = MARKS_54[s], b = beat(s, '8c the whole song'), at = b.pads!.map((g) => g.at), hard = b.floors!.filter((q) => !q.soft && q.x0 > at[0][2].x && q.x1 < at[1][0].x).sort((p, q) => p.x0 - q.x0);
    assert.equal(hard.length, 3, `${s}: a ledge and two steps between the tunes`);
    assert.ok(b.x0 / L(s).width > 0.8, `${b.x0} of ${L(s).width}`);
    assert.ok(M.flags.some((q) => q.y === hard[0].y && q.x > hard[0].x0 && q.x < hard[0].x1), `${s}: a flag on the ledge`);
    for (let i = 1; i < 3; i++) {
      const up = hard[i - 1].y - hard[i].y, under = b.floors!.filter((q) => q.soft && q.x0 <= hard[i - 1].x1 && q.x1 >= hard[i].x0);
      assert.ok(up > 111 && up <= 150 && hard[i].x1 - hard[i].x0 <= 120, `${s}: step ${i}: ${up} up, ${hard[i].x1 - hard[i].x0} wide`);
      if (s === 'normal') assert.equal(under.length, 0, `step ${i} is over nothing`);
      else assert.ok(under.some((q) => hard[i - 1].y - q.y <= 80 && q.y - hard[i].y <= 80), `step ${i} has its soft one between`);
    }
  }
});

test('NO STRAIGHT RUNNING: from one ask to the next at most 700 px, but for the two named rests; from the third web on a real drop under every web, hop and swing on Normal, a soft bed and a way up on Easy', () => {
  const asks: Array<{ at: number; end: number; what: string }> = L('normal').beats.filter((b) => b.lianas?.length || b.pads?.length || /hop|broken/.test(b.name)).map((b) => ({ at: b.x0, end: b.x1, what: b.name }));
  for (let i = 1; i < asks.length; i++) {
    const run = asks[i].at - asks[i - 1].end;
    assert.ok(run <= (/ring the bell/.test(asks[i].what) ? 1450 : 700), `${run} px from '${asks[i - 1].what}' to '${asks[i].what}'`);
  }
  const drops = (s: Setting) => {
    const F = all(s, 'floors').filter((q) => !q.thin), out: string[] = [];
    for (const b of L(s).beats) for (let x = b.x0 + 5; x < b.x1; x += 10) if (!F.some((q) => x >= q.x0 && x < q.x1) && !out.includes(b.name)) out.push(b.name);
    return out;
  };
  assert.deepEqual(drops('normal'), ['4b the broken bark', '5 five notes', '5b two green ones', '6 the echo', '6b one wide hop, down', '7 a swing onto a note', '8 ring the bell', '8a off the top', '8b ring it again', '8c the whole song']);
  assert.deepEqual(drops('easy'), []);
});

test('flags: at most 2,300 apart, on bark, never on soft ground, one within 900 px before every real drop and one at each crossing of the crux; petals as the game keeps them', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), M = MARKS_54[s];
    let prev = 0;
    for (const q of M.flags) {
      assert.ok(q.x - prev <= 2300, `${s}: ${prev} -> ${q.x}`);
      assert.ok(F.some((z) => !z.soft && z.y === q.y && q.x > z.x0 && q.x < z.x1), `${s}: the flag at ${q.x} stands on no bark`);
      prev = Math.max(prev, q.x);
    }
    for (const id of ['five', 'two', 'echo', 'swing', 'bell', 'sing', 'along']) assert.ok(M.flags.some((q) => q.x <= M.lips[id].x && M.lips[id].x - q.x < 900), `${s}: no flag before '${id}'`);
    for (const id of ['back', 'home']) assert.ok(M.flags.some((q) => q.y === M.lips[id].y && Math.abs(q.x - M.lips[id].x) < 200), `${s}: no flag at '${id}'`);
    const n = generateStage(cfg(), s).collectibles.filter((c) => c.type === 'flower').length;
    assert.ok(n >= 55 && n <= 130, `${s}: ${n} petals`);
  }
});

test('Easy is never harder: the same leaves, lines, lianas, flags and petals (and a row along each long bed), every floor of Normal and a soft one under each of its drops, and a heart by every flag', () => {
  assert.deepEqual([L('easy').width, L('easy').exit], [L('normal').width, L('normal').exit]);
  for (const k of ['flags', 'pads', 'silkLines', 'lianas', 'says'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  // (Easy's petals: every one of Normal's, and over its two long soft beds with a far end that is shut a row that leads back to the vine: the first within 160 px of the
  //  bed's far end, never over 155 px between two, the last within 150 px of the vine)
  const own = all('easy', 'petals').filter((q) => !all('normal', 'petals').some((z) => z.x === q.x && z.floor === q.floor));
  assert.equal(all('easy', 'petals').length - own.length, all('normal', 'petals').length);
  const beds = all('easy', 'floors').filter((q) => q.soft && own.some((z) => z.x >= q.x0 && z.x < q.x1 && z.floor === q.y) && q.x1 - q.x0 > 400);
  assert.equal(beds.length, 2);
  for (const q of beds) {
    const row = own.filter((z) => z.x >= q.x0 && z.x < q.x1).map((z) => z.x).sort((a, b) => a - b);
    const end = Math.min(q.x1, ...all('easy', 'floors').filter((z) => z.soft && z.y < q.y - 150 && z.x0 > q.x0 && z.x0 < q.x1).map((z) => z.x0)); // (or the bank that stands on it)
    assert.ok(end - row[row.length - 1] <= 160 && row.every((z, i) => !i || z - row[i - 1] <= 155), `a bed's petals: ${row}`);
    assert.ok(all('easy', 'climbs').some((c) => row[0] - c.x >= 0 && row[0] - c.x <= 150 && c.bottom === q.y), `no vine at ${row[0]}`);
  }
  assert.equal(own.length, beds.reduce((n, q) => n + own.filter((z) => z.x >= q.x0 && z.x < q.x1).length, 0));
  const key = (q: object) => JSON.stringify(q), easyF = all('easy', 'floors').map(key);
  for (const q of all('normal', 'floors')) assert.ok(easyF.includes(key(q)), `a floor of Normal's is not Easy's: ${key(q)}`);
  assert.ok(all('easy', 'floors').filter((q) => !all('normal', 'floors').map(key).includes(key(q))).every((q) => q.soft));
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) <= 135), `a heart by the flag at ${f.x}`);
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
