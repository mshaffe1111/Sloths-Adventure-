/**
 * THE GUARDIANS' BASE, THE HOOKS OF ALL SIX BUILDERS (12-29, joined by ENG-W6HERD; whose each is stands with it in guardian.ts). Every one is off unless a row, a round or a cast asks for it, and every one has a test
 * here that is red when it is dead (tried one by one: reference/methods/guardian.md). No builder's cast is needed: this one does what the test says, in the gray watchman's room.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { engineGuideLine } from './dotLines.ts';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GUARDIAN_TOY, guardianLayout, WATCHMAN_ROW } from './direct/guardianHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { GUARD, Guardian, GUARDIANS, readsFor, type GuardDoes, type GuardEvent, type GuardHim, type GuardianCast, type GuardianRow, type GuardRound, type GuardTell } from './guardian.ts';
import { guardianPlay, guardianToy } from './guardianPlay.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { GameEngine } from './engine.ts';
import { InputEngine, TUG } from './inputEngine.ts';
import { bubble } from './pieces/guardianPiece.ts';
import { RealPlay, type Pad } from './realPlay.ts';

const HIM: GuardHim = { x: 100, y: 0, vx: 0, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 };
type Does = Partial<Omit<GuardRound, 'step' | 'again'>>;
/** a round that does what the test says, once */
class Says implements GuardRound { [k: string]: unknown; does: ((t: GuardTell) => void) | null = null; seen: string[] = []; step(_d: number, _h: GuardHim, t: GuardTell) { this.seen.push('rule'); const f = this.does; this.does = null; f?.(t); } again() {} }
const three = (more: Does[] = []) => [0, 1, 2].map((i) => Object.assign(new Says(), more[i] ?? {})) as unknown as Says[];
const pure = (row: Partial<GuardianRow> = {}, more: Does[] = []) => { const R = three(more), g = new Guardian({ ...WATCHMAN_ROW, ...row }, false, R as unknown as GuardRound[]), all: GuardEvent[] = []; const run = (s: number, him = HIM) => { for (let i = 0; i < s * 30 - 1e-6; i++) all.push(...g.step(1 / 30, him)); }; const says = (f: (t: GuardTell) => void) => { R[g.i].does = f; run(1 / 30); }; return { R, g, all, run, says, up: () => g.word?.word.text ?? null }; };
/** the same three rounds in the real engine, a cast of the test's own round them */
const GRAY = GUARDIANS.watchman;
const real = (cast: Partial<GuardianCast> = {}, more: Does[] = [], setting: Setting = 'normal') => {
  const R = three(more); GUARDIANS.hooks = { rounds: () => R as unknown as GuardRound[], draw() {}, mouth: () => ({ x: 400, y: 300 }), ...cast };
  const lay = (s: Setting): DirectLayout => { const L = guardianLayout(s); return { ...L, beats: L.beats.map((b) => ({ ...b, guardian: { ...WATCHMAN_ROW, cast: 'hooks' } })) }; }, t = guardianToy(GUARDIAN_TOY, lay, setting), e = t.sim.e as unknown as { input: InputEngine; pieceHost: { tug?: boolean; swings?: number } };
  const plays = () => { for (let i = 0; i < 400 && t.q.g.part !== 'plays'; i++) t.sim.frame({}); assert.equal(t.q.g.part, 'plays'); };
  return { ...t, R, e, plays, lay };
};
const WORDS = (add: GuardianRow['words']) => ({ words: [...WATCHMAN_ROW.words, ...add] });

test('GuardWord.cuts (ENG-W5G): a word for this very moment takes the place of what is said; any other waits its turn', () => {
  for (const cuts of [true, undefined] as const) { const q = pure(WORDS([{ when: 'cue', cue: 'long', text: 'This is a word that stays up for a good long while.' }, { when: 'cue', cue: 'now', text: 'NOW!', ...(cuts ? { cuts } : {}) }])); q.run(7); q.says((t) => t.cue('long')); q.run(0.5); assert.match(q.up()!, /^This is/); q.says((t) => t.cue('now')); q.run(0.1); assert.equal(q.up() === 'NOW!', !!cuts); }
});
test('GuardTell.cue(name, now) (ENG-W5F): this very moment; and told: that word has been begun', () => {
  const two = WORDS([{ when: 'cue', cue: 'long', text: 'This is a word that stays up for a good long while.' }, { when: 'cue', cue: 'ask', text: 'Well?' }, { when: 'cue', cue: 'ask', text: 'Well then?' }]);
  for (const now of [true, undefined] as const) { const q = pure(two); let told: boolean[] = []; q.run(7); q.says((t) => t.cue('long')); q.run(0.5); q.says((t) => { told.push(t.told('ask')); t.cue('ask', now); }); q.run(0.1); assert.equal(q.up() === 'Well?', !!now); q.says((t) => void told.push(t.told('ask'), t.told('ask', 2), t.told('nobody'))); assert.deepEqual(told, [false, !!now, false, true]); told = []; }
});
test('GuardTell.hush (W8-PITCH-2): what is said is over, and what waits is not said; GuardTell.help (ENG-W5F): the help line, now, and once', () => {
  const two = WORDS([{ when: 'cue', cue: 'a', text: 'The first of two words.' }, { when: 'cue', cue: 'b', text: 'The second of two words.' }]), q = pure(two); q.run(7); q.says((t) => { t.cue('a'); t.cue('b'); }); q.run(0.3); assert.equal(q.up(), 'The first of two words.'); q.says((t) => t.hush()); assert.equal(q.up(), null); q.run(3); assert.ok(!q.g.hasSaid('The second of two words.'));
  // (only the help, for it is wrong from now on; what else is said stays: ENG-W6HERD, for 3-10)
  const only = pure({ words: [{ when: 'help', text: 'Help with this.' }, { when: 'cue', cue: 'a', text: 'Something else.' }] }); only.run(7); only.says((t) => t.help()); assert.equal(only.up(), 'Help with this.'); only.says((t) => t.hush('help')); assert.equal(only.up(), null); only.run(1); only.says((t) => t.cue('a')); only.run(0.5); assert.equal(only.up(), 'Something else.'); only.says((t) => t.hush('help')); assert.equal(only.up(), 'Something else.');
  const h = pure(), said = () => h.all.filter((e) => e.what === 'word' && e.word.when === 'help').length; h.run(7); assert.equal(said(), 0); h.says((t) => t.help()); h.run(0.6); assert.equal(said(), 1); h.says((t) => t.help()); h.run(5); assert.equal(said(), 1);
});
/** from the last one got to the next round (s) */
const turn = (row: Partial<GuardianRow>, more: Does[], him: (t: number) => GuardHim = () => HIM) => { const q = pure({ words: WATCHMAN_ROW.words.filter((w) => w.when !== 'won'), ...row }, more); q.run(8); q.says((t) => t.got(99)); let t = 0; for (; t < 12 && q.g.i === 0; t += 1 / 30) q.run(1 / 30, him(t)); return t; };
test('a seam of its own for one round (ENG-W5F): GuardRoundRow.seam; and GuardRound.brief: who knows the turn has a short one, and a tap ends it', () => {
  const usual = turn({}, []), R = WATCHMAN_ROW.rounds; assert.ok(Math.abs(turn({ rounds: [{ ...R[0], seam: 4 }, R[1], R[2]] }, []) - 4) < 0.2 && usual < 3);
  assert.ok(Math.abs(turn({ seam: { secs: 5 } }, [{ brief: 1 }]) - 1) < 0.15); const tapped = turn({ seam: { secs: 5 } }, [{ brief: 3 }], (t) => ({ ...HIM, swings: t > 0.9 ? 1 : 0 })); assert.ok(tapped > 0.8 && tapped < 1.2, `${tapped}`);
});
test('GuardRound.scene (ENG-W5F): an end he plays himself comes before the row\'s end, with words of its own, and his thumb is his while it is open', () => {
  let steps = 0, over = false; const scene = { get over() { return over; }, open: true, step(_d: number, _h: GuardHim, cue: (n: string) => void, silent: boolean) { if (++steps === 3) cue('last'); if (silent && steps > 60) over = true; } }, q = pure(WORDS([{ when: 'cue', cue: 'last', text: 'One more thing.' }]), [{}, {}, { scene }]);
  q.g.resume(2); q.run(8); q.says((t) => t.got(99)); assert.equal(q.g.part, 'end'); q.run(1); assert.ok(steps > 20); assert.equal(q.up(), 'One more thing.'); const moments = () => q.all.filter((e) => e.what === 'moment').length; assert.equal(moments(), 0); q.run(6); assert.ok(over); q.run(20); assert.ok(moments() > 0); assert.equal(q.g.part, 'over');
  for (const open of [true, false]) { const t = real({}, [{}, {}, { scene: { over: false, open, step() {} } }]); t.q.resume((t.sim.e as unknown as { pieceHost: never }).pieceHost, [2]); t.plays(); t.R[2].does = (k) => k.got(99); t.sim.frame({}); t.sim.frame({}); assert.equal(t.q.g.part, 'end'); assert.equal(t.q.holdsHim(), !open); }
});
test('GuardianCast.steps is before the rule (ENG-W6BASKET), runs after it (W8-PITCH-2, ENG-W5F), each once a step', () => {
  const t = real(); GUARDIANS.hooks.steps = () => void t.R[0].seen.push('steps'); GUARDIANS.hooks.runs = () => void t.R[0].seen.push('runs'); t.plays(); t.R[0].seen.length = 0; t.sim.frame({}); t.sim.frame({}); assert.deepEqual(t.R[0].seen, ['steps', 'rule', 'runs', 'steps', 'rule', 'runs']);
});
/** a finger down at x, then to each [ms, dx, dy], then up: how many tugs, and after which of them the first was told (ENG-W89's test) */
function stroke(x: number, way: ReadonlyArray<readonly [number, number, number]>, reads = true) {
  const i = new InputEngine(), see = (i as unknown as { countTouches: (e: object) => void }).countTouches; i.readTugs = reads; const at = (type: string, t: number, dx: number, dy: number) => see({ type, timeStamp: 1000 + t, touches: [], changedTouches: [{ identifier: 7, clientX: x + dx, clientY: 500 + dy }] }); at('touchstart', 0, 0, 0); let told = -1;
  way.forEach(([t, dx, dy], n) => { at('touchmove', t, dx, dy); if (i.tugs && told < 0) told = n; }); const [t, dx, dy] = way.at(-1) ?? [30, 0, 0]; at('touchend', t + 10, dx, dy); return { n: i.tugs, told };
}
test('a tug down (ENG-W6BASKET): a short stroke straight down, told at once; no steering thumb, no slip; and read only where a cast asks (tugs)', () => {
  const was = globalThis.window.innerWidth; (globalThis.window as { innerWidth: number }).innerWidth = 400;
  assert.deepEqual(stroke(300, [[30, 0, 15], [60, 2, 34], [90, 2, 80]]), { n: 1, told: 1 }); assert.equal(stroke(300, [[TUG.within + 30, 0, 60]]).n, 0); assert.equal(stroke(300, [[60, 30, 34]]).n, 0); assert.equal(stroke(300, [[60, 0, -60]]).n, 0); assert.equal(stroke(300, [[60, 0, 60]], false).n, 0);
  for (let d = 0; d < 8; d++) for (let far = 0; far <= 40; far += 4) { const a = (d * Math.PI) / 4; assert.equal(stroke(90, [[80, Math.cos(a) * far, Math.sin(a) * far]]).n, 0); } (globalThis.window as { innerWidth: number }).innerWidth = was;
  for (const tugs of [true, undefined] as const) { const seen: boolean[] = [], t = real({ ...(tugs ? { tugs } : {}), steps: (_d, host) => void seen.push(!!host.tug) }); t.plays(); assert.equal(t.e.input.readTugs, !!tugs); t.e.input.tugs = 0; t.sim.frame({}); t.sim.frame({}); seen.length = 0; t.e.input.tugs++; t.sim.frame({}); t.sim.frame({}); assert.deepEqual(seen, [true, false]); }
  for (const id of ['1-1', '5-1', '8-1']) { const r = new RealPlay(id, 1); r.frame({}); assert.equal((r.e as unknown as { input: InputEngine }).input.readTugs, false, id); }
});
test('GuardianCast.unstruck (ENG-W6BASKET): the heart goes and he runs on; without it he is thrown, as ever', () => {
  const run = (unstruck: boolean) => { const t = real(unstruck ? { unstruck: true } : {}); t.plays(); const miss = () => { t.R[0].does = (k) => void k.missed(t.sim.p.x + 30); t.sim.frame({ right: true }); }; miss(); for (let i = 0; i < 60; i++) t.sim.frame({ right: i > 40 }); const hp = t.sim.p.hp; miss(); t.sim.frame({ right: true }); return { lost: hp - t.sim.p.hp, vy: t.sim.p.vy, vx: t.sim.p.vx }; }, on = run(true), off = run(false);
  assert.equal(on.lost, 1); assert.equal(off.lost, 1); assert.ok(on.vx > 60 && on.vy >= 0 && Math.abs(on.vy) < 40, JSON.stringify(on)); assert.ok(off.vx < on.vx - 40 || off.vy < -40, JSON.stringify(off));
});
test('GuardianCast.fists (ENG-W5F): his tap is a blow, and the round sees which; without it nobody is struck, and it is the round\'s tap', () => {
  for (const fists of [true, undefined] as const) { let taps = 0, him: GuardHim | null = null; const t = real({ ...(fists ? { fists } : {}) }, [{ tap: () => void taps++ }]); (t.R[0] as unknown as GuardRound).step = (_d, h) => { him = h; }; t.plays(); t.sim.frame({}); const n = him!.swings ?? 0; let blow = false; for (let i = 0; i < 12; i++) { t.sim.frame(i ? {} : { punch: true }); blow ||= !!him!.blow; } assert.equal(him!.swings! > n && blow, !!fists); assert.equal(taps, fists ? 0 : 1); t.sim.frame({ down: true }); for (let i = 0; i < 6; i++) t.sim.frame({ down: true }); assert.equal(him!.ducks, true); }
});
test('GuardRound.tapBegins (W8-PITCH-2): it bites as the finger comes down, `tap` still follows, a flick takes it back; and one sloppy touch is one bite', () => {
  const log: string[] = [], t = real({}, [{ tap: () => void log.push('tap'), tapBegins: () => void log.push('begins'), tapUndone: () => void log.push('undone') }]); t.plays(); t.sim.frame({ punch: true }); assert.equal(log[0], 'begins'); for (let i = 0; i < 12; i++) t.sim.frame({}); assert.deepEqual(log, ['begins', 'tap']);
  log.length = 0; t.sim.frame({ punch: true }); (t.e.input.state as { punchCancel: boolean }).punchCancel = true; for (let i = 0; i < 12; i++) t.sim.frame({}); assert.deepEqual(log, ['begins', 'undone']);
  // (a touch that slips is a tap for a round that only has `tap`, and nothing more for one that has bitten already)
  const slips = (r: Does) => { let n = 0; const q = real({}, [{ ...r, tap: () => void n++ }]); q.plays(); q.glass(false); q.sim.frame({}); q.glass(true); for (let i = 0; i < 6; i++) q.sim.frame({}); q.glass(false); for (let i = 0; i < 8; i++) q.sim.frame({}); return n; }; assert.equal(slips({}), 1); assert.equal(slips({ tapBegins() {} }), 0);
});
test('GuardRound.lifts (ENG-W5G): rising air of the round\'s own carries the open leaf, and only where it says', () => {
  const t = real({}, [{ lifts: (x: number) => x > 500 }]); t.plays(); assert.equal(t.q.lifts(600, 0), true); assert.equal(t.q.lifts(400, 0), false); assert.equal(real().q.lifts(600, 0), false);
});
test('GuardianCast.drifts (DIRECT-64): the painted backdrop goes by for a guardian who says so, and stands for every other', () => {
  const t = real({ drifts: (g) => g.t * 10 }); t.plays(); t.sim.frame({}); assert.ok(t.q.drifts() > 0); assert.equal(real().q.drifts(), 0); const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'); assert.match(src, /renderScenery\(ctx, world\.id, this\.camera\.x - shakeX \+ this\.pieces\.reduce\(\(k, q\) => k \+ \(q\.drifts\?\.\(\) \?\? 0\), 0\)/);
});
test('FocusBox.holds (DIRECT-64): with still both, no flight moves the view; without it, it goes up after him as ever', () => {
  const run = (holds: boolean) => { const t = real({ look: () => ({ x0: 100, x1: 700, y0: 560, y1: 920, foot: 0.8, still: 'both', ...(holds ? { holds: true } : {}) }) as never }); /* (the headless hand runs no camera of its own: the game's) */ const E = t.sim.e as unknown as { updateCamera(d: number): void }; E.updateCamera = (GameEngine.prototype as unknown as typeof E).updateCamera.bind(E); t.plays(); for (let i = 0; i < 90; i++) t.sim.frame({}); const c = (t.sim.e as unknown as { camera: { y: number } }).camera, y = c.y; let most = 0; for (let i = 1; i < 24; i++) { Object.assign(t.sim.p, { y: 900 - 13 * i, vy: -1500, grounded: false }); t.sim.frame({}); most = Math.max(most, Math.abs(c.y - y)); } return most; }; const on = run(true), off = run(false); assert.ok(on < 2, `${on}`); assert.ok(off > 20, `${off}`);
});
test('mouth().mid (ENG-W6LIGHTS): the bubble stands there and not over its own tail; and it comes out of the air at its full size (the lead, 12-29)', () => {
  const sizes: number[] = [], c = new Proxy({ canvas: { clientWidth: 844 }, globalAlpha: 1, measureText: (s: string) => ({ width: s.length * 11 }), scale: (k: number) => void sizes.push(k) } as Record<string, unknown>, { get: (o, k) => o[k as string] ?? (() => {}), set: () => true }) as unknown as CanvasRenderingContext2D, v = { x: 0, y: 0, w: 844, h: 390, zoom: 1 };
  const at = (mid?: number) => { const q = bubble(c, 'Oh.', { x: 400, y: 200, ...(mid === undefined ? {} : { mid }) }, v, 1, 100)!; return Math.round((q.x0 + q.x1) / 2); }; assert.equal(at(), 400); assert.equal(at(520), 520); sizes.length = 0; for (const open of [0.05, 0.3, 1]) bubble(c, 'Oh.', { x: 400, y: 200 }, v, open, 100); assert.ok(sizes.length === 3 && sizes.every((k) => k >= 0.9 && k <= 1), sizes.join());
});
test('the hand can pull down (ENG-W6BASKET), duck (ENG-W5F), and keep its thumb up there after a flick (ENG-W5G)', () => {
  const pads = (d: GuardDoes) => { const all: Pad[] = [], t = real({ knows: (_g, h) => (h.grounded || !d.holds ? d : {}) }); guardianPlay(GUARDIAN_TOY, t.lay, 'normal', { late: 0.1 }, { most: 5, watch: (_s, _q, p) => void all.push(p) }); return all; };
  const pulls = pads({ pull: true }).filter((p) => p.down).length; assert.ok(pulls > 5 && pulls < 20, `${pulls}`); assert.ok(pads({ ducks: true }).filter((p) => p.down).length > 100); const longest = (l: Pad[]) => { let m = 0, n = 0; for (const p of l) m = Math.max(m, (n = p.jump ? n + 1 : 0)); return m; }; assert.ok(longest(pads({ jump: true, holds: true })) > longest(pads({ jump: true })) + 5);
});
test('GuardRound.dotOut (ENG-W6BASKET): a round that draws Dot itself has her alone, and every other leaves her by him', () => { const t = real({}, [{ dotOut: () => true }]), v = (q: ReturnType<typeof real>) => { q.plays(); q.sim.frame({}); return (q.sim.e as unknown as { guideView(o: unknown): { dotOut?: boolean } }).guideView(emptyGuideView()).dotOut; }; assert.equal(v(t), true); assert.equal(v(real()), false); });
test('GuardianCast.wants (ENG-W6BASKET): Dot\'s card is told what it must leave to be seen, and nothing by who does not say', () => {
  const B = { x0: 1, x1: 2, y0: 3, y1: 4 }, told = (t: ReturnType<typeof real>) => { const out: Array<typeof B> = []; t.q.guideWants(out); return out; }; assert.deepEqual(told(real({ wants: () => [B] })), [B]); assert.deepEqual(told(real()), []);
});
test('a word of Dot\'s stands longer by her flight, his own does not, and no turn between two rounds waits for it (ENG-W6BASKET: in the real 5-10 one of hers stood 0.4 s)', () => {
  const words = (who?: 'Dot'): GuardianRow['words'] => [{ when: 'cue', cue: 'x', text: 'The quick one first!', ...(who ? { who } : {}) }], stands = (who?: 'Dot') => { const q = pure({ words: words(who) }, [{}]); q.run(3); q.R[0].does = (t) => t.cue('x'); let s = 0; for (let i = 0; i < 300; i++) { q.run(1 / 30); if (q.g.word) s += 1 / 30; } return s; };
  assert.ok(Math.abs(stands('Dot') - stands() - GUARD.reads.flies) < 0.08, `${stands('Dot')} ${stands()}`);
  const turn = (who?: 'Dot') => { const q = pure({ words: words(who) }, [{}]); q.run(3); q.R[0].does = (t) => { t.cue('x'); t.got(9); }; let s = 0; while (q.g.i === 0 && s < 20) { q.run(1 / 30); s += 1 / 30; } return s; }; assert.ok(Math.abs(turn('Dot') - turn()) < 0.08, `${turn('Dot')} ${turn()}`);
});
test('GuardRoundRow.opens (ENG-W6BASKET): a round may take longer to begin, the first time; after a lost life it does not', () => {
  const begins = (g: Guardian) => { let s = 0; while (g.part !== 'plays' && s < 9) { g.step(1 / 30, HIM); s += 1 / 30; } return s; }, long = pure({ rounds: WATCHMAN_ROW.rounds.map((r, i) => (i ? r : { ...r, opens: 3 })) }), a = begins(long.g), b = begins(pure().g); assert.ok(Math.abs(a - b - (3 - GUARD.opens)) < 0.08, `${a} ${b}`); long.g.life(); assert.ok(Math.abs(begins(long.g) - GUARD.opens) < 0.08);
});
test('GuardWord.after (ENG-W6BASKET): said only if the round has given that cue before, which needs no words of its own', () => {
  const words: GuardianRow['words'] = [{ when: 'cue', cue: 'x', after: 'y', text: 'only then' }], no = pure({ words }, [{}]), yes = pure({ words }, [{}]); for (const q of [no, yes]) q.run(3); no.says((t) => t.cue('x')); yes.says((t) => t.cue('y')); yes.says((t) => t.cue('x')); no.run(0.2); yes.run(0.2); assert.equal(no.up(), null); assert.equal(yes.up(), 'only then');
});
test('beside his head a bubble keeps its side as long as its line is up, and the next one asks again (ENG-W6BASKET: it jumped to and fro in the real 5-10)', () => {
  const c = { save() {}, restore() {}, beginPath() {}, fill() {}, stroke() {}, roundRect() {}, translate() {}, scale() {}, moveTo() {}, lineTo() {}, closePath() {}, fillText() {}, measureText: (t: string) => ({ width: t.length * 9 }), canvas: { clientWidth: 844 } } as unknown as CanvasRenderingContext2D, v = { x: 0, y: 0, w: 844, h: 390, zoom: 1 } as never, m = { x: 422, y: 70, head: { x0: 350, x1: 494, y: 90 } }, keeps = { side: 0 };
  const at = (him: number, k = keeps) => Math.sign(((q) => (q!.x0 + q!.x1) / 2)(bubble(c, 'Everybody at once.', m, v, 1, him, k)) - 422); assert.equal(at(200), 1); assert.equal(at(700), 1, 'it stays'); assert.equal(at(700, { side: 0 }), -1, 'the next line'); assert.match(readFileSync(new URL('./pieces/guardianPiece.ts', import.meta.url), 'utf8'), /host\.player\.x, this\.beside\)/);
});
test('GuideView.met (ENG-W6BASKET): in a guardian\'s level the page\'s own help for a second death, for to and fro and for kicks in the air keeps quiet; everywhere else it is as it was', () => {
  const met = (e: unknown) => (e as { guideView(o: unknown): { met?: boolean } }).guideView(emptyGuideView()).met; const t = real(); t.plays(); assert.equal(met(t.sim.e), true); assert.equal(met(new RealPlay('5-2', 1).e), false);
  const page = readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8'); for (const w of ['v\\.met \\? null : run\\.struggle\\.death', 'v\\.met \\? null : run\\.struggle\\.kick', 'v\\.met \\? null : run\\.struggle\\.step']) assert.match(page, new RegExp(w));
});
test("GuardianRow.mercies 'hers' (ENG-W6BASKET): every miss costs a heart but the one the cast itself gives away; unset, the frame's own mercies are as they were", () => {
  const cost = (row: Partial<GuardianRow>) => { const q = pure(row), out: string[] = []; q.run(3); for (const soft of [false, false, true, false, false, false]) { q.says((t) => t.missed(0, soft)); const m = q.all.filter((e) => e.what === 'miss').at(-1) as { cost: string }; out.push(m.cost); q.run(1.5); } return out; };
  assert.deepEqual(cost({ mercies: 'hers' }), ['heart', 'heart', 'free', 'heart', 'heart', 'heart']); assert.deepEqual(cost({}), ['free', 'heart', 'free', 'heart', 'free', 'heart']);
});
test('WHO ASKS FOR NOTHING HAS NOTHING: the watchman, his rounds and his row use none of it', () => { const t = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); for (const k of ['steps', 'runs', 'tugs', 'unstruck', 'fists', 'drifts', 'wants'] as const) assert.equal(GRAY[k], undefined, k); for (const r of t.q.g.rounds) for (const k of ['brief', 'scene', 'lifts', 'tapBegins', 'tapUndone'] as const) assert.equal((r as GuardRound)[k], undefined, k); assert.equal(GUARD.help.again.secs, 17); assert.equal(t.q.wantsTugs, false); assert.equal(t.q.drifts(), 0); });
test("what Pokey says of its own goes from the page's queue as it goes from here: cut short, it is not kept for the next help's place (S-1, W8-PITCH-2, 12-30)", () => {
  const t = real(), log: string[] = [], h = t.e.pieceHost as unknown as { says?: (s: string, w: string) => void; passTip?: (s: string) => void }; Object.assign(h, { says: (s: string) => void log.push(`+${s}`), passTip: (s: string) => void log.push(`-${s}`) });
  (t.q.g.row as { words: GuardianRow['words'] }).words = [{ when: 'cue', cue: 'one', who: 'Pokey', text: 'One long thought of his own, all of it.' }, { when: 'cue', cue: 'two', who: 'Pokey', text: 'Two.' }]; t.plays(); const cue = (c: string) => { t.R[0].does = (g) => g.cue(c); t.sim.frame({}); }, run = (s: number) => { for (let i = 0; i < s * 30; i++) t.sim.frame({}); };
  cue('one'); run(0.5); assert.deepEqual(log, ['+One long thought of his own, all of it.']); (t.q.g as unknown as { goes(i: number, how: string): void }).goes(1, 'stays'); run(0.2); assert.deepEqual(log.slice(1), ['-One long thought of his own, all of it.']);
  for (let i = 0; i < 400 && t.q.g.part !== 'plays'; i++) t.sim.frame({}); t.R[1].does = (g) => g.cue('two'); run(6); assert.deepEqual(log.slice(2), ['+Two.', '-Two.']);
});
test("a guardian's help by Dot or Pokey goes to the page as help: asked for again it is no repeat there; any other word of theirs is (W8-PITCH-2, 12-30: the second and third time were never seen)", () => {
  const t = real(), sent: unknown[][] = [], h = t.e.pieceHost as unknown as { says?: (...a: unknown[]) => void }; h.says = (...a) => void sent.push(a);
  (t.q.g.row as { words: GuardianRow['words'] }).words = [{ when: 'help', who: 'Pokey', text: 'Like so.' }, { when: 'cue', cue: 'one', who: 'Pokey', text: 'Hm.' }]; t.plays(); t.R[0].does = (g) => { g.help(); g.cue('one'); }; for (let i = 0; i < 200; i++) t.sim.frame({}); assert.deepEqual(sent, [['Like so.', 'Pokey', true, 3000], ['Hm.', 'Pokey', undefined, 3000]]); /* (and each waits its turn three seconds at the most: ENG-W5F) */
  const o = { who: 'Pokey' as const, laid: true, dot: false }; assert.equal(engineGuideLine('Like so.', 'S-1', { ...o, lost: { key: 'engine:Like so.' } })?.failed, true); assert.equal(engineGuideLine('Hm.', 'S-1', o)?.failed, undefined);
});
/** a file that speaks to the page itself, notes left out */
const speaks = (src: string) => /\.\s*says\s*(\?\.)?\s*\(/.test(src.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, ''));
test("NOBODY SPEAKS PAST THE FRAME (the lead, 12-30): no guardian's cast, nor any file it is made of, calls host.says: the frame wipes such a line in the next step, and six of Dot's hints in 2-10 were never seen. A word of the row, `when: 'cue'`, is what is heard", () => {
  const dir = new URL('./', import.meta.url), read = (f: URL) => readFileSync(f, 'utf8'), casts = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.ts$/.test(f) && !/\.test\.ts$/.test(f)).map((f) => new URL(f, dir)).filter((f) => /^GUARDIANS\.\w+\s*=/m.test(read(f)));
  assert.ok(casts.length > 1, 'the casts are not found'); const frame = /\/(guardian|pieces\/guardianPiece|stagePiece\.types|engine)\.ts$/;
  const bad = casts.flatMap((f) => [f, ...[...read(f).matchAll(/from '(\.[^']+\.ts)'/g)].map((m) => new URL(m[1], f)).filter((g) => !frame.test(g.pathname))]).filter((f) => speaks(read(f))).map((f) => f.pathname.split('/src/game/')[1]);
  assert.deepEqual([...new Set(bad)], [], "speaks past the frame: make it a word of the row, { when: 'cue', cue: <name>, who: 'Dot', text }, and call tell.cue(<name>)");
  for (const q of ["host.says?.('Hop!', 'Dot')", "h.says('Hop!', 'Dot')"]) assert.equal(speaks(`const C = { runs(host) { ${q}; } };`), true, q);
  assert.equal(speaks("const C = {}; // never host.says('x')\n/* host.says('x') */ says('x');"), false);
});
test("what Dot says stands longer by the time she takes to fly in; the guardian's own word does not (12-30: whole for 1.2 s on the real page)", () => {
  for (const who of ['Dot', undefined] as const) { const text = 'Let him chase it! Not you!', q = pure(WORDS([{ when: 'cue', cue: 'one', text, ...(who ? { who } : {}) }])); q.run(7); q.says((t) => t.cue('one')); q.run(0.2); assert.ok(Math.abs(q.g.word!.secs - readsFor(text) - (who ? GUARD.reads.flies : 0)) < 1e-9, String(who)); }
});
