/** THE GUARDIANS' BASE (guardian.ts, pieces/guardianPiece.ts, guardianPlay.ts; ENG-W6HERD), on the real engine with the gray watchman, and on a guardian of a few lines made here */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { GUARDIAN_TOY, GUARDIAN_WAY, guardianLayout, guardianWayLayout, WATCHMAN_ROW, WAY_ROW } from './direct/guardianHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { GUARD, guardCard, Guardian, guardianFaults, GUARDIANS, readsFor, type GuardEvent, type GuardHim, type GuardianRow, type GuardRound, type GuardTell } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy, type GuardHand } from './guardianPlay.ts';
import { heartRow } from './heartRow.ts';
import { setIntroCardUp } from './introCard.ts';
import { bubble } from './pieces/guardianPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { endCardAt } from '../components/endCard.ts';
import type { PieceCard } from './stagePiece.types.ts';

const room = (s: Setting, h: GuardHand, o: Parameters<typeof guardianPlay>[4] = {}) => guardianPlay(GUARDIAN_TOY, guardianLayout, s, h, o), way = (s: Setting, h: GuardHand, o: Parameters<typeof guardianPlay>[4] = {}) => guardianPlay(GUARDIAN_WAY, guardianWayLayout, s, h, o);
const hostOf = (sim: { e: unknown }) => (sim.e as { pieceHost: PieceHost }).pieceHost;
const HIM: GuardHim = { x: 100, y: 0, vx: 0, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 };
/** a round that does what the test says */
class Says implements GuardRound { does: ((t: GuardTell) => void) | null = null; agains = 0; gave = 0; blind = false; step(_d: number, _h: GuardHim, t: GuardTell) { const f = this.does; this.does = null; f?.(t); } again() { this.agains++; } given() { this.gave++; } }
const pure = (row: Partial<GuardianRow> = {}, easy = false) => { const R = [new Says(), new Says(), new Says()], g = new Guardian({ ...WATCHMAN_ROW, ...row }, easy, R), all: GuardEvent[] = []; const run = (s: number, up = false, him = HIM) => { for (let i = 0; i < s * 30 - 1e-6; i++) all.push(...g.step(1 / 30, him, up)); return all; }; const miss = () => { let c = ''; g.round && (R[g.i].does = (t) => { c = t.missed(0); }); run(1 / 30); return c; }, got = (n = 1) => { R[g.i].does = (t) => t.got(n); run(1 / 30); }; return { R, g, all, run, miss, got }; };

test('three people get home in the watchman\'s room and on his way, on both settings, and nobody is stuck', () => {
  for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) for (const go of [room, way]) for (let seed = 1; seed <= 3; seed++) {
    const r = go(s, { ...GUARD_HANDS[w], seed }); assert.ok(r.won, `${s} ${w} ${seed} ${JSON.stringify(r.rounds)}`); assert.ok(r.t < 90, `${r.t}`);
    if (w === 'knows it') assert.ok(r.rounds.every((c) => c.misses === 0), 'who knows it is never caught'); if (s === 'easy' || go === way) assert.equal(r.hp, 5);
  }
});
test('the hand plays each round alone, from its own flag', () => {
  for (const from of [0, 1, 2]) { const r = room('normal', { ...GUARD_HANDS.ordinary, seed: 4 }, { from, one: true }); assert.ok(r.won, `round ${from + 1}`); assert.ok(r.rounds[from].t > 3); for (const k of [0, 1, 2]) if (k !== from) assert.equal(r.rounds[k].t, 0); }
});
test('the rule turns: what was right in the round before is wrong in the next', () => {
  // (round two played by round one's rule: he goes whenever the eyes are shut, and they always are)
  assert.ok(room('normal', { late: 0.1, only: { goes: 1 } }, { from: 1, one: true, most: 12 }).rounds[1].misses > 0);
  // (and round three by round two's: he goes when the wind blows)
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); T.q.resume(hostOf(T.sim), [2]); for (let i = 0; i < 30 * 14; i++) { const r = T.q.g.round as unknown as { wind: number }, go = r.wind > 0.3; T.glass(go); T.sim.frame(go ? (i % 60 < 30 ? { right: true } : { left: true }) : {}); } assert.ok(T.q.g.count[2].misses > 0 && T.q.g.i === 2 && T.q.g.part === 'plays');
});
test('hearts: the first miss of a round is free, then each costs one, the third in a row does not, and none within the safe time', () => {
  const q = pure(); q.run(2); assert.equal(q.miss(), 'free'); assert.equal(q.miss(), 'nothing'); const next = () => { q.run(GUARD.safe); return q.miss(); };
  assert.deepEqual([next(), next(), next(), next()], ['heart', 'heart', 'free', 'heart']); assert.equal(q.g.count[0].hearts, 3);
  q.got(3); q.run(4); assert.equal(q.g.i, 1); assert.equal(q.miss(), 'free', 'the next round\'s first is free again');
  const hard = pure({ firstFree: false }); hard.run(2); assert.equal(hard.miss(), 'heart');
});
test('a heart is really taken in the engine, on Normal alone', () => {
  const runs = { late: 0.1, only: { goes: 1 as const } }; let least = 5;
  room('normal', { late: 0.1 }, { from: 1, one: true, most: 1 });
  room('normal', runs, { from: 1, one: true, most: 20, watch: (sim) => { least = Math.min(least, sim.p.hp); } }); assert.equal(least, 5, 'he runs into the wall and stands: one free miss');
  const jit = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'), easy = guardianToy(GUARDIAN_TOY, guardianLayout, 'easy');
  for (const T of [jit, easy]) for (let i = 0; i < 30 * 14; i++) { T.glass(true); T.sim.frame(Math.floor(i / 20) % 2 ? { right: true } : { left: true }); }
  assert.ok(jit.sim.p.hp < 5, `${jit.sim.p.hp}`); assert.equal(easy.sim.p.hp, 5); assert.ok(easy.q.g.count[0].misses > 0);
});
test('a lost life: the round from its beginning, at its own flag; the rounds before it stay his; the help is said again', () => {
  const T = guardianToy(GUARDIAN_WAY, guardianWayLayout, 'normal'), h = hostOf(T.sim); T.q.resume(h, [1]); T.sim.frame({}); for (let i = 0; i < 60; i++) T.sim.frame({});
  assert.equal(h.flag?.()?.x, WAY_ROW.rounds[1].start); T.q.g.have = 1; T.q.respawn(h); assert.equal(T.q.g.i, 1); assert.equal(T.q.g.have, 0); assert.equal(T.q.g.part, 'opens');
  const q = pure(); q.run(2); for (let i = 0; i < 3; i++) { q.miss(); q.run(GUARD.safe); } q.run(12); const help = () => q.all.filter((e) => e.what === 'word' && e.word.when === 'help').length; assert.equal(help(), 1); q.g.life(); assert.equal(q.R[0].agains, 1); q.run(8); assert.equal(help(), 2);
});
test('his last heart, taken while the round holds him, costs the life (8-10, 12-26): it has let go of him by then', () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'), h = hostOf(T.sim); for (let i = 0; i < 40; i++) T.sim.frame({});
  const R = T.q.g.round as GuardRound & { step: GuardRound['step'] }; let holds = true, hit = false; R.places = (p) => { if (holds) { p.vx = 0; p.vy = 0; } return holds; }; T.q.g['freed' as never] = new Set([0]) as never; T.sim.p.hp = 1;
  R.step = (_d, _h, tell) => { if (!hit) { hit = true; assert.equal(tell.missed(0), 'heart'); } };
  for (let i = 0; i < 20 && !T.sim.died; i++) T.sim.frame({}); assert.ok(T.sim.died, 'he played on with none'); assert.equal(holds, true); assert.equal(T.q.places(h), false);
});
test('a thumb held from one round into the next does nothing till it is lifted', () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'), p = T.sim.p, g = T.q.g; for (let i = 0; i < 60; i++) T.sim.frame({}); g.have = 3; while (g.part !== 'seam' || g.t < 1.1) T.sim.frame({}); let at = NaN;
  for (let i = 0; i < 30 * 5; i++) { T.glass(true); T.sim.frame({ right: true }); if (g.i === 1 && Number.isNaN(at) && Math.abs(p.vx) < 1) at = p.x; } assert.equal(g.i, 1); assert.ok(at > 160 && at < 500, `he stands in the open: ${at}`); assert.ok(Math.abs(p.x - at) < 2, `${p.x} ${at}`); assert.equal(g.count[1].misses, 0);
  for (let i = 0; i < 4; i++) { T.glass(false); T.sim.frame({}); } const x = p.x; for (let i = 0; i < 15; i++) { T.glass(true); T.sim.frame({ right: true }); } assert.ok(p.x > x + 20, 'a new thumb is his own');
});
test('nothing begins under the start card, and it does not wait for ever', () => {
  const q = pure(); q.run(6, true); assert.equal(q.g.part, 'waits'); q.run(0.1); assert.equal(q.g.part, 'opens'); const w = pure(); w.run(GUARD.waits + 1, true); assert.notEqual(w.g.part, 'waits');
  setIntroCardUp(true); try { const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); for (let i = 0; i < 60; i++) T.sim.frame({}); assert.equal(T.q.g.part, 'waits'); assert.equal(T.q.g.word, null); } finally { setIntroCardUp(false); }
});
test('Easy: so many misses, or so long without getting on, and the round ends in his favour; Normal never gives', () => {
  const q = pure({}, true); q.run(2); for (let i = 0; i < GUARD.gives.misses; i++) { assert.equal(q.miss(), 'free'); q.run(GUARD.safe); } assert.ok(q.g.count[0].given && q.R[0].gave === 1); assert.ok(q.all.some((e) => e.what === 'given')); q.run(6); assert.equal(q.g.i, 1);
  const slow = pure({}, true); slow.run(GUARD.gives.secs + 2); assert.ok(slow.g.count[0].given); /* (the lead, 12-30: who only watches has no thumb on the glass, and is there all the same. Till then "a phone that lies on the table wins nothing", and 4-10's round two went on for ever) */ const gone = pure({}, true); gone.run(GUARD.gives.secs + 2, false, { ...HIM, thumb: false }); assert.ok(gone.g.count[0].given, 'no thumb on the glass'); const lies = pure(); lies.run(400, false, { ...HIM, thumb: false }); assert.ok(!lies.g.count[0].given && lies.g.i === 0, 'on Normal the round waits');
  const n = pure(); n.run(2); for (let i = 0; i < 9; i++) { n.miss(); n.run(GUARD.safe); } assert.ok(!n.g.count[0].given); const no = pure({ gives: false }, true); no.run(2); for (let i = 0; i < 9; i++) { no.miss(); no.run(GUARD.safe); } assert.ok(!no.g.count[0].given);
  // (and in the engine: who never understands it, and only ever runs to and fro, is home on Easy)
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'easy'); let i = 0; for (; i < 30 * 150 && T.q.g.part !== 'over'; i++) { T.glass(true); T.sim.frame(Math.floor(i / 16) % 2 ? { right: true } : { left: true }); } assert.equal(T.q.g.part, 'over', JSON.stringify(T.q.g.count)); assert.ok(T.q.g.count.some((c) => c.given));
});
test('without hearts: the row is away, nothing is lost, and it is worth as much', () => {
  let away = true; const r = way('normal', { ...GUARD_HANDS.child, seed: 2 }, { watch: () => { away &&= heartRow.away; } }); assert.ok(r.won && r.hp === 5 && away); assert.ok(r.rounds.reduce((a, c) => a + c.misses, 0) > 0); assert.equal(r.rounds.reduce((a, c) => a + c.hearts, 0), 0);
  assert.equal((r.sim.e as unknown as { runScore: number }).runScore >= GUARD.worth.won + 5 * GUARD.worth.heart, true); guardianToy(GUARDIAN_TOY, guardianLayout, 'normal').sim.frame({}); assert.equal(heartRow.away, false);
});
test('rounds that are places: the next begins when he is there, and not before; his flag is there', () => {
  const T = guardianToy(GUARDIAN_WAY, guardianWayLayout, 'normal'), g = T.q.g; for (let i = 0; i < 40; i++) T.sim.frame({}); g.have = 3; for (let i = 0; i < 30 * 8; i++) T.sim.frame({}); assert.equal(g.part, 'walks'); assert.equal(g.i, 1);
  let x = 0; for (let i = 0; i < 30 * 20 && g.part === 'walks'; i++) { T.glass(true); T.sim.frame({ right: true }); x = T.sim.p.x; } assert.equal(g.part, 'opens'); assert.ok(x >= WAY_ROW.rounds[1].start && x < WAY_ROW.rounds[1].start + 40); assert.equal(hostOf(T.sim).flag?.()?.x, WAY_ROW.rounds[1].start);
});
test('a play cut off goes on in its round; a round there is not, is not', () => {
  const T = guardianToy(GUARDIAN_WAY, guardianWayLayout, 'normal'), h = hostOf(T.sim); for (const bad of [[0], [3], [9], []]) assert.equal(T.q.resume(h, bad), false); assert.equal(T.q.resume(h, [2]), true); T.sim.frame({}); assert.equal(T.q.g.i, 2); assert.ok(Math.abs(T.sim.p.x - WAY_ROW.rounds[2].start) < 5);
});
test('words: each once, never two at once, none in the dark or under closed eyes, and none that comes too late', () => {
  const r = room('normal', { ...GUARD_HANDS.child, seed: 2 }); assert.equal(new Set(r.words).size, r.words.length); assert.equal(r.words.at(-1), 'Good night, little one.');
  const q = pure({ seam: { dark: true }, rounds: WATCHMAN_ROW.rounds.map((k) => ({ ...k, comes: 'set' as const })) }); q.run(0.5); q.R[0].blind = true; q.run(1); const word = () => q.g.word as Guardian['word']; assert.equal(word(), null); q.R[0].blind = false; q.run(0.2); assert.ok(word()); const left = word()!.left; q.R[0].blind = true; q.run(2); assert.equal(word()!.left, left, 'it waits for his eyes'); q.R[0].blind = false;
  q.got(3); let dark = 0; for (let i = 0; i < 30 * 6; i++) { q.run(1 / 30); if (q.g.dims > 0.02) { dark++; assert.equal(q.g.word, null); } } assert.ok(dark > 10); assert.equal(q.g.i, 1);
  const late = pure(); late.run(0.5); late.R[0].blind = true; late.run(GUARD.stale + 1); late.R[0].blind = false; late.run(1); assert.ok(!late.all.some((e) => e.what === 'word'));
});
test('the end: its moments in their order, then won once, with what his hearts are worth', () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'), h = hostOf(T.sim); T.q.resume(h, [2]); for (let i = 0; i < 40; i++) T.sim.frame({}); T.sim.p.hp = 3; T.q.g.have = 3; for (let i = 0; i < 30 * 8; i++) T.sim.frame({ right: true });
  const what = T.q.log.map((l) => (l.e.what === 'moment' ? l.e.name : l.e.what)); assert.deepEqual(what.filter((w) => ['end', 'nods', 'sleeps', 'wins'].includes(w)), ['end', 'nods', 'sleeps', 'wins']); assert.equal((T.sim.e as unknown as { runScore: number }).runScore, GUARD.worth.won + 3 * GUARD.worth.heart); assert.equal(T.q.far(), 1); assert.equal(T.q.ends(), true);
});
test('the windows beside his hearts, and the card', () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'easy'); for (let i = 0; i < 40; i++) T.sim.frame({}); T.q.g.have = 1; const w = T.q.windows()!; assert.deepEqual({ ...w, glows: 0 }, { rounds: 3, round: 0, need: 2, needs: [2, 2, 2], read: 1, glows: 0, plain: true }); assert.equal(guardCard(WATCHMAN_ROW), 'GOOD NIGHT · THE WATCHMAN'); assert.equal(guardCard({ name: 'x', won: 'MUCH BETTER' }), 'MUCH BETTER · X');
});
test('his words are never over his face: over his head, or beside it on the side where Pokey is not', () => {
  const c = new Proxy({ canvas: { clientWidth: 844 }, measureText: (s: string) => ({ width: s.length * 11 }) } as Record<string, unknown>, { get: (o, k) => o[k as string] ?? (() => {}), set: () => true }) as unknown as CanvasRenderingContext2D, head = { x0: 334, x1: 466, y: 200 }, v = (w: number, h: number) => ({ x: 0, y: 0, w, h, zoom: 1 });
  for (const him of [100, 700]) { const b = bubble(c, 'I saw that. Stand still when I look.', { x: 400, y: 90, head }, v(844, 390), 1, him)!; assert.ok(b.x1 < head.x0 || b.x0 > head.x1); assert.equal(b.x0 > head.x1, him < 400); assert.ok(b.x0 >= 0 && b.x1 <= 844); }
  // (sideways, at the left end: never under the lives' badge, nor at the right under the menu; from low down it may go to the edge. "Th... woke up. Not me.", DIRECT-63, 12-30)
  for (const y of [70, 120, 160]) for (const x of [20, 125, 780, 830]) { const b = bubble(c, 'That one woke up. Not me.', { x, y, head: { x0: x - 50, x1: x + 50, y: y + 60 } }, v(844, 390), 1, 400)!; assert.ok(b.x0 >= 116 || b.y0 >= 96, `${x} ${y}: ${b.x0} ${b.y0}`); assert.ok(b.x1 <= 844 && b.y0 >= 56); }
  const up = bubble(c, 'I saw that. Stand still when I look.', { x: 400, y: 400, head: { ...head, y: 480 } }, v(844, 1800), 1, 100)!; assert.ok(up.y1 < 400);
});
test('a row\'s faults are found, each of them; the two of the toy have none', () => {
  const R = WATCHMAN_ROW, f = (d: Partial<GuardianRow>, story?: { won?: string }) => guardianFaults({ ...R, ...d }, story); assert.deepEqual([...f({}), ...guardianFaults(WAY_ROW), ...f({}, { won: 'GOOD NIGHT' }), ...f({ won: 'UPSIDE DOWN' }, { won: '' })], []);
  const bad: Array<[RegExp, Partial<GuardianRow>, { won?: string }?]> = [[/three/, { rounds: R.rounds.slice(0, 2) }], [/more to get on Easy/, { easyNeed: 4 }], [/nothing to get/, { need: 0, easyNeed: 0 }], [/plain sight/, { rounds: R.rounds.map((q) => ({ ...q, comes: 'set' })) }], [/not lie on his way/, { rounds: R.rounds.map((q) => ({ ...q, comes: 'walks' })) }], [/outside its room/, { rounds: R.rounds.map((q) => ({ ...q, start: 9 })) }], [/what has turned/, { words: R.words.filter((w) => w.when !== 'opens') }], [/no help line/, { words: R.words.filter((w) => w.when !== 'help') }],
    [/seam is too short/, { seam: { secs: 0.3 } }], [/said twice/, { words: [...R.words, R.words[0]] }], [/too long to read/, { words: [...R.words, { when: 'won', text: 'x'.repeat(70) }] }], [/over before it is read/, { end: { ...R.end, lasts: 2 } }], [/before the one before/, { end: { moments: [[2, 'a'], [1, 'b']], lasts: 6 } }], [/after the end/, { end: { moments: [[9, 'a']], lasts: 6 } }], [/more than 12/, { end: { moments: [], lasts: 20 } }], [/no hearts/, { hearts: false, easyHearts: true }], [/the talk says/, {}, {}], [/his name alone/, { won: 'UPSIDE DOWN' }, {}], [/his name alone/, { won: 'UPSIDE DOWN' }, { won: 'UPSIDE DOWN' }]];
  for (const [re, d, story] of bad) assert.ok(f(d, story).some((q) => re.test(q)), `${re} ${f(d, story)}`); assert.ok(readsFor('Hm? Oh. You moved.') >= GUARD.reads.least);
});
test('the hand flicks a second time where a small child does', () => {
  const Y = 900, one: GuardRound = { step() {}, again() {} }; let ups = 0;
  GUARDIANS.testHops = { rounds: () => [one, one, one], draw() {}, mouth: () => ({ x: 0, y: 0 }), knows: (g) => ({ jump: g.part === 'plays' && g.t < 0.1 }) };
  const lay = (): DirectLayout => ({ width: 900, height: Y + 300, spawn: { x: 300, floor: Y }, exit: { x: 880, floor: 100 }, gray: true, beats: [{ name: 'hop', x0: 0, x1: 900, floors: [{ x0: 0, x1: 900, y: Y, style: 'moss_stone' }], guardian: { ...WATCHMAN_ROW, cast: 'testHops' } }] }) as DirectLayout;
  try { for (const twice of [undefined, 0.2]) { ups = 0; guardianPlay('8-75', lay, 'normal', { late: 0.1, twice }, { most: 4, watch: (_sim, _q, pad) => { if (pad.press) ups++; } }); assert.equal(ups, twice ? 2 : 1); } } finally { delete GUARDIANS.testHops; }
});
test('the base knows nobody\'s name', () => {
  for (const f of ['guardian.ts', 'pieces/guardianPiece.ts', 'guardianPlay.ts']) { const s = readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''); assert.ok(!/watchman|monarch|golem|'\d-\d/i.test(s), f); }
});
test('a sloppy thumb: a short touch that came to nothing is a tap; one that rests, or walks him, is none; and a clean tap counts once', () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); let taps = 0; T.q.g.round.tap = () => { taps++; }; for (let i = 0; i < 60; i++) T.sim.frame({});
  const touch = (frames: number, pad = {}) => { const was = taps; for (let i = 0; i < frames; i++) { T.glass(true); T.sim.frame(pad); } for (let i = 0; i < 12; i++) { T.glass(false); T.sim.frame({}); } return taps - was; };
  assert.equal(touch(6), 1); assert.equal(touch(11), 1); assert.equal(touch(30), 0, 'a thumb at rest'); assert.equal(touch(9, { right: true }), 0, 'he walked'); T.glass(true); T.sim.frame({ punch: true }); T.sim.frame({}); T.sim.frame({}); T.glass(false); for (let i = 0; i < 15; i++) T.sim.frame({}); assert.equal(taps, 3, 'a clean one, once');
});
test('MY HOOKS IN SHARED FILES, each alive: the level carries the row, the piece is started, the toys have their addresses, the plain windows are drawn', async () => {
  const T = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); assert.equal((T.sim.stage as { guardian?: GuardianRow }).guardian?.cast, 'watchman'); assert.ok(T.q);
  const { toyNumbers } = await import('./threadFixtureStage.ts'); for (const k of [GUARDIAN_TOY, GUARDIAN_WAY, '8-76']) assert.ok(toyNumbers().includes(k), k);
  registerHooks({ load: (url, ctx, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, ctx)) });
  const { PageWindows } = await import('../components/PageWindows.tsx'), { renderToStaticMarkup } = await import('react-dom/server'), { createElement } = await import('react'), count = { rounds: 3, round: 1, need: 3, read: 1, glows: 1 };
  const plain = renderToStaticMarkup(createElement(PageWindows, { count: { ...count, plain: true, needs: [5, 4, 3] } })), hers = renderToStaticMarkup(createElement(PageWindows, { count })), n = (h: string, w: RegExp) => (h.match(w) ?? []).length;
  assert.equal(n(plain, /<i /g), 12); assert.equal(n(plain, /class="read"/g), 6); assert.equal(n(plain, /class="glow"/g), 1); assert.ok(!/background-image/.test(plain)); assert.equal(n(hers, /background-image/g), 9, 'and her pages as ever');
});
test('the end card stands in the upper third and never over whoever\'s head is up there', () => {
  for (const [w, h] of [[844, 390], [932, 430], [390, 844], [360, 740]]) for (const x of [0.12, 0.35, 0.5, 0.65, 0.88]) for (const y of [10, 60, 150, 260]) {
    const head = { x0: x * w - 55, x1: x * w + 55, y0: y }, c = endCardAt(w, h, head); assert.ok(c.top < h / 3 && c.top >= 0); assert.ok(w - c.left - c.right >= 250, `room for the words: ${w} ${x} ${y} ${JSON.stringify(c)}`);
    if (w > h && y < 114) assert.ok(c.left >= head.x1 || w - c.right <= head.x0, `${w} ${x} ${y} ${JSON.stringify(c)}`);
  }
  for (const x0 of [150, 480, 640]) { const c = endCardAt(844, 390, { x0, x1: x0 + 110, y0: 90 }); assert.ok(c.top >= 42, `over the hearts: ${c.top}`); assert.ok(c.left >= 100, 'over the lives'); }
  assert.equal(endCardAt(844, 390, null).align, 'center');
});
test('THE HELP LINE COMES AGAIN in every row, on both settings, as long as he gets nothing: after three more misses or 17 s, a thumb on the glass or none, without end; by turns where the round has two; and it stops the moment he does it (the lead, 12-30: before, three times at the most and only for a row that asked, and nothing at all for who had no thumb there)', () => {
  type Q = ReturnType<typeof pure>; const all = (q: Q) => q.all.flatMap((e) => (e.what === 'word' && e.word.when === 'help' ? [e.word.text] : [])), said = (q: Q) => all(q).length, misses = (q: Q, n: number) => { for (let i = 0; i < n; i++) { q.miss(); q.run(GUARD.safe); } }, OFF = { ...HIM, thumb: false };
  // (by misses)
  const q = pure(); q.run(2); misses(q, 3); q.run(6); assert.equal(said(q), 1); misses(q, 2); assert.equal(said(q), 1); misses(q, 1); q.run(6); assert.equal(said(q), 2);
  // (by the clock, and never 20 s without it: for four minutes, with a thumb and without)
  for (const him of [HIM, OFF]) { const c = pure(); let last = 0, gap = 0, t = 0; for (; t < 240; t += 0.1) { const n = said(c); c.run(0.1, false, him); if (said(c) > n) { gap = Math.max(gap, t - last); last = t; } } gap = Math.max(gap, t - last); assert.ok(gap < 20, `${gap.toFixed(1)} s without it, thumb ${him.thumb}`); assert.ok(said(c) >= 12, `${said(c)}`); }
  // (Easy too, till it is given)
  const e = pure({}, true); e.run(GUARD.gives.secs - 1, false, OFF); assert.equal(said(e), 3);
  // (who gets one in between has done it: from then the clock begins anew, and a line on its way is not said)
  const d = pure(); d.run(1 + GUARD.help.secs - 3); d.got(); d.run(GUARD.help.secs - 1); assert.equal(said(d), 0); d.run(3); assert.equal(said(d), 1);
  const up = pure({ words: pure().g.row.words.map((w) => (w.when === 'help' ? { ...w, who: 'Dot', text: 'Go round the log! He\'s only so long!' } : w)) }); up.run(1 + GUARD.help.secs + 1); assert.equal(up.g.word?.word.when, 'help'); const age = up.g.word!.t; up.got(); const R = GUARD.reads.flies + GUARD.reads.hers - age; assert.ok(up.g.word!.left > 0.4 && up.g.word!.secs > GUARD.reads.flies + GUARD.reads.hers + 0.4, 'a line that would stand longer');
  up.run(R - 0.2); assert.equal(up.g.word?.word.when, 'help', 'she has flown up with it, and he has had 2.5 s to read it (the lead, 12-30)'); up.run(0.3); assert.notEqual(up.g.word?.word.when, 'help', 'and then she stops, as he has done it');
  // (two lines of one round: by turns)
  const two = pure({ words: [...pure().g.row.words, { when: 'help', round: 0, who: 'Dot', text: 'Or like this!' }] }); two.run(80); const L = all(two); assert.ok(L.length >= 4 && L.every((x, i) => i < 2 || x === L[i - 2]) && L[0] !== L[1], L.join(' | '));
  // (a lost life, who had missed so often: said again at once, and then by the clock)
  const l = pure(); l.run(2); misses(l, 3); l.run(6); assert.equal(said(l), 1); l.g.life(); l.run(4); assert.equal(said(l), 2); l.run(GUARD.help.again.secs + 1); assert.equal(said(l), 3);
});
test('ONE CARD FOR ALL GUARDIANS IN THE GAME: who has a line of his own has it over the last picture for GUARD.card, clear of his head, nobody says a word, he is held; and only then is the level won. Who has none is won at once and shows nothing, nor does any other piece (the lead, 12-29)', async () => {
  const run = (won?: string) => {
    const T = guardianToy(GUARDIAN_TOY, (s) => { const L = guardianLayout(s), b = L.beats.find((q) => q.guardian)!; b.guardian = { ...b.guardian!, won }; return L; }, 'normal'), e = T.sim.e as unknown as { callbacks: { onCard?: (c: PieceCard | null) => void }; fightWon: boolean; viewCssW: number }, cards: Array<PieceCard | null> = []; e.callbacks.onCard = (c) => cards.push(c);
    for (let i = 0; i < 40; i++) T.sim.frame({}); assert.equal(T.q.endCard(), null); (T.q.g as unknown as { to(p: string): void }).to('over'); (T.q as unknown as { does(q: readonly GuardEvent[], h: unknown): void }).does([{ what: 'wins' }], (T.sim.e as unknown as { pieceHost: unknown }).pieceHost);
    const at = e.fightWon; let t = 0, held = true, quiet = true; for (; t < 200 && !e.fightWon; t++) { held &&= T.q.holdsHim(); quiet &&= T.q.hushes(); T.sim.frame({ right: true }); } return { at, t: t / 30, cards, held, quiet };
  };
  const his = run('LIGHTS OUT'); assert.equal(his.at, false); assert.ok(Math.abs(his.t - GUARD.card) < 0.1, `${his.t}`); assert.ok(his.held && his.quiet); assert.ok(his.cards.length >= 1 && his.cards.length < 6, `${his.cards.length} times drawn anew`); assert.equal(his.cards[0]!.big, 'LIGHTS OUT'); assert.ok(his.cards[0]!.head!.x1 > his.cards[0]!.head!.x0);
  const none = run(); assert.equal(none.at, true); assert.deepEqual(none.cards, []);
  // (8-10 and the others that are in the game: no piece of theirs has a card)
  const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('./pieces/', import.meta.url); assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && /^\s+endCard\(\)/m.test(readFileSync(new URL(f, dir), 'utf8'))), ['guardianPiece.ts']);
  const { GuardCard } = await import('../components/GuardCard.tsx'), { renderToStaticMarkup } = await import('react-dom/server'), { createElement } = await import('react'), h = renderToStaticMarkup(createElement(GuardCard, { card: { big: 'UPSIDE DOWN', small: 'Crocus Rex', head: { x0: 300, x1: 420, y0: 40 } }, w: 844, h: 390 })); assert.match(h, /<b>UPSIDE DOWN<\/b><span>Crocus Rex<\/span>/); assert.match(h, /left:434px/);
  assert.match(readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), /onCard: \(v\) => setPieceCard\(v\)[\s\S]*pieceCard && screen === 'playing' && !reading && <GuardCard card=\{pieceCard\} \/>/);
});
test('HIS LINE IS SAID ONCE: on the card at the end; the talk after it has his name alone, where the story says so, and everybody else reads as ever (the lead, 12-29)', async () => {
  const { BOSS_STORIES, bossPanels } = await import('./storyBosses.ts'), over = (w: number, k: 'intro' | 'defeat', n: string) => bossPanels(w, k, n)[0].chapter, S = BOSS_STORIES[2], was = S.won;
  try { S.won = ''; assert.equal(over(2, 'defeat', 'Crocus Rex'), 'CROCUS REX'); assert.equal(over(2, 'intro', 'Crocus Rex'), 'BOSS · CROCUS REX'); delete S.won; assert.equal(over(2, 'defeat', 'Crocus Rex'), 'VICTORY · CROCUS REX'); } finally { if (was === undefined) delete S.won; else S.won = was; }
  assert.equal(over(8, 'defeat', 'Night-Wing Monarch'), 'GOOD NIGHT · NIGHT-WING MONARCH');
});
