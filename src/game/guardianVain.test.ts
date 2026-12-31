/**
 * WHO TAPS IN VAIN (the lead, 12-31): at a guardian without fists the third tap that nothing answers brings Dot, once a fight: "No fists, Pokey. Not with this one." In the frame, for every one of them; the levels do nothing.
 * It keeps every rule of her card there: it waits its turn, cuts nobody off, is read (her flight and 2.5 s), and never comes while he speaks or his blow is on its way (GuardRound.helpWaits). A tap that does something is
 * none of the three. Asked in the REAL levels, found by their piece.   npx tsx --test src/game/guardianVain.test.ts
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setDifficulty } from './difficulty.ts';
import { GameEngine } from './engine.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GUARD, GUARDIANS } from './guardian.ts';
import { type Game, IDS as ROOMS, knows, on, real, SAY } from './guardianAsk.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { type Pad, RealPlay } from './realPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateAllLevels } from './worldsData.ts';

const IDS = generateAllLevels().filter((l) => l.objectiveType === 'boss_lair' && DIRECT_LEVELS[l.id] && (new RealPlay(l.id, 1).e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((k) => k.kind === 'guardian')).map((l) => l.id), VAIN = 'No fists, Pokey. Not with this one.';
interface Heard { t: number; text: string; who: string; i: number; stood: number; waits: boolean }
/** the view goes with him, as on a phone (the harness leaves the camera out) */
const phone = (sim: RealPlay, width = 844, height = 390) => { const e = sim.e as unknown as { updateCamera: unknown; canvas: { getBoundingClientRect: unknown }; resizeCanvas(): void }; e.canvas.getBoundingClientRect = () => ({ width, height, left: 0, top: 0 }); e.updateCamera = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera.bind(sim.e); e.resizeCanvas(); return sim; };
/** a hand that stands and taps `n` times, `every` s apart, from the moment round `round` plays (`at`: s into it) */
function taps(id: string, round: number, n: number, every: number, secs: number, pad: (q: GuardianPiece, i: number) => Pad = () => ({}), at = 0.5) {
  const sim = phone(new RealPlay(id, 1)), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, g = q.g, host = (sim.e as unknown as { pieceHost: PieceHost }).pieceHost, heard: Heard[] = [], input = (sim.e as unknown as { input: { touchesDown: number } }).input;
  sim.safe = false; sim.p.invincibleTimer = 0; if (round) q.resume(host, [round]); let done = 0, into = -1, was: object | null = null;
  for (let i = 0; i < secs * 30 && g.i === round; i++) { if (g.part === 'plays') into += 1; const now = into >= 0 && done < n && into / 30 >= at + done * every; if (now) done++; sim.p.hp = sim.p.maxHp; const k = { ...pad(q, i), ...(now ? { punch: true } : {}) }; input.touchesDown = now || k.left || k.right ? 1 : 0; const waits = !!g.round.helpWaits; sim.frame(k);
    const w = g.word; if (w && w !== was) { heard.push({ t: i / 30, text: w.word.text, who: w.word.who ?? 'guardian', i: g.i, stood: 0, waits: waits && !!g.round.helpWaits }); } if (w) heard[heard.length - 1].stood += 1 / 30; was = w; }
  return { heard, vain: heard.filter((h) => h.text === VAIN), done, sim, q };
}
/** those at whom a tap does nothing in this round: no fists, and the round has no use for it */
const deaf = (id: string, round: number) => { const T = taps(id, round, 0, 1, 0.1), c = GUARDIANS[T.q.g.row.cast]; return !c.fists && (!T.q.g.rounds[round].tap || T.q.g.row.cast === 'hostess'); }, DEAF = IDS.flatMap((id) => [0, 1, 2].filter((r) => deaf(id, r)).map((r) => [id, r] as const));

test('it is asked of the right ones: 2-10, 4-10 and 5-10 have rounds that no tap does anything in; 1-10, 3-10 and 9-10 have none', () => {
  const has = new Set(DEAF.map(([id]) => id)); for (const id of ['2-10', '4-10', '5-10']) assert.ok(has.has(id), id); for (const id of ['1-10', '3-10', '9-10']) assert.ok(!has.has(id), id);
});
test('three taps in vain, and Dot says it: once in the fight, however many more; read to its end; not into his words, nor hers, nor his blow on its way', () => {
  for (const set of ['normal', 'easy'] as const) { setDifficulty(set); try { for (const [id, r] of DEAF) { const T = taps(id, r, 24, 1.2, 45); const read = T.vain.filter((h) => h.stood >= GUARD.reads.flies + 2.5 - 0.05), v = T.vain[T.vain.length - 1]; assert.equal(read.length, 1, `${id} ${set} round ${r + 1}: read ${read.length} times (${T.heard.map((h) => `${h.text} ${h.stood.toFixed(1)}`).join(' | ')})`); assert.ok(T.vain.length <= 2, `${id} ${set} ${r + 1}: begun ${T.vain.length} times`); assert.equal(v.who, 'Dot'); assert.ok(v.stood >= GUARD.reads.flies + 2.5 - 0.05, `${id} ${set} ${r + 1}: it stood ${v.stood.toFixed(1)} s`); const b = T.heard[T.heard.indexOf(T.vain[0]) - 1]; if (b) assert.ok(b.stood >= GUARD.reads.least - 0.05, `${id} ${set} ${r + 1}: it cut off "${b.text}"`); assert.ok(!v.waits, `${id} ${set} ${r + 1}: it began as his blow was on its way`); if (process.env.SAY) console.log(`# ${id} ${set} round ${r + 1}: ${T.heard.slice(0, 7).map((h) => `${h.t.toFixed(0)} s ${h.who}: ${h.text} (${h.stood.toFixed(1)})`).join(" | ")}`); } } finally { setDifficulty('normal'); } }
});
test('two are none, nor are three that lie far apart: a thumb set down anew now and then is not a fist', () => { for (const [id, r] of DEAF) { assert.equal(taps(id, r, 2, 1, 14).vain.length, 0, `${id} ${r + 1}: after two`); assert.equal(taps(id, r, 3, GUARD.vain.within + 1.5, 40).vain.length, 0, `${id} ${r + 1}: far apart`); } });
test('where a tap does something it is never said: his fists are his (1-10, 9-10), the light is thrown (3-10)', () => { for (const id of IDS) for (const r of [0, 1, 2]) if (!DEAF.some(([a, b]) => a === id && b === r) && id !== '5-10') assert.equal(taps(id, r, 14, 1.1, 20).vain.length, 0, `${id} ${r + 1}`); });
test('5-10: a tap that gets him up out of a chair is none of the three; one that nothing comes of is', () => {
  const T = taps('5-10', 0, 0, 1, 6), round = T.q.g.rounds[0] as unknown as { chair: unknown; tap(): boolean };
  const was = round.chair; round.chair = { k: 'has', x: 0, y: 0 }; assert.equal(round.tap(), true, 'held by a chair: the tap gets him out'); round.chair = null; assert.equal(round.tap(), false, 'no chair: nothing comes of it'); round.chair = was;
  for (const [does, want] of [[true, 0], [undefined, 0], [false, 1]] as const) { const U = taps('5-10', 0, 0, 1, 6), r = U.q.g.rounds[0] as unknown as { tap(): boolean | undefined }; r.tap = () => does; for (let i = 0; i < 6; i++) U.q.takesTap(); let n = 0, was: object | null = null; for (let i = 0; i < 25 * 30; i++) { U.sim.p.hp = U.sim.p.maxHp; U.sim.frame({}); const w = U.q.g.word; if (w && w !== was && w.word.text === VAIN) n++; was = w; } assert.equal(n > 0 ? 1 : 0, want, `a tap that answers ${does}`); }
});
test('she says "this one" of one who can be seen: upright, with his head out of the picture, she keeps it; the three taps stay counted, however long; and says it as he comes into it', () => {
  let kept = 0;
  for (const [id, r] of DEAF) { const sim = phone(new RealPlay(id, 1), 390, 844), e = sim.e as unknown as { pieces: Array<{ kind: string }>; pieceHost: PieceHost }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece; if (r) q.resume(e.pieceHost, [r]); sim.safe = false; sim.p.invincibleTimer = 0; sim.frame({}); assert.ok(e.pieceHost.view.h > e.pieceHost.view.w, "upright");
    const seen = () => { const v = e.pieceHost.view, m = q.mouth, h = m.head, x = h ? (h.x0 + h.x1) / 2 : m.x, y = h?.y ?? m.y; return x > v.x && x < v.x + v.w && y > v.y && y < v.y + v.h; }; const calls: string[] = []; let tapped = 0, unseen = 0, on = 0, out = false, begun = false, was: object | null = null;
    for (let i = 0; i < 60 * 30 && q.g.i === r && !begun; i++) { sim.p.hp = sim.p.maxHp; const now = q.g.part === 'plays' && tapped < 3 && i > 150 && i % 24 === 0; /* (the view may go over to him first, and a press only ends that: 2-10) */ if (now) tapped++; /* (three taps on the spot; then he waits there long, and then he goes to him) */ const before = seen(), goes = tapped === 3 && unseen > 12 * 30 && (!before || ++on < 20); /* (on to his back) */ sim.frame({ ...(now ? { punch: true } : {}), ...(goes ? { right: true } : {}) });
      if (tapped === 3 && !before) { unseen++; if (unseen > 8 * 30) out = true; } const w = q.g.word; if (w && w !== was) calls.push(w.word.text); if (w && w !== was && w.word.text === VAIN) { begun = true; if (id === '2-10' && out) assert.ok(calls.some((c) => c.startsWith('Mind')), `${id}: the warning first (${calls.join(' | ')})`); assert.ok(before || seen(), `${id} round ${r + 1}: "this one", and he is not in the picture`); } was = w; }
    if (process.env.SAY) console.log(`# ${id} round ${r + 1}: out of the picture ${(unseen / 30).toFixed(1)} s after the third tap; said ${begun}`); if (out) { kept++; assert.ok(begun, `${id} round ${r + 1}: kept, and then never said`); } }
  assert.ok(kept > 0, 'nobody was ever out of the picture so long: this asked nothing');
});
/** four hands, and what each does `n` steps into the play: three taps and then nothing; a tap every 0.8 s, for ever; for so long only taps, and then he plays it well; short touches that slip (the glass alone knows them), with a crumb of a push */
const FOUR: Record<string, (T: Game, n: number, i: number) => Pad> = {
  'stands still': (_T, n) => (n % 24 === 0 && n <= 72 ? { punch: true } : {}),
  'taps on': (_T, n) => (n % 24 === 0 ? { punch: true } : {}),
  'hits first, then plays well': (T, n, i) => (n < 240 ? (n % 30 === 0 ? { punch: true } : {}) : knows(T, i)),
  'sloppy': (T, n, i) => { const k = n % 34; T.glass(k < 5 + (n % 3)); return n > 400 && n % 170 > 80 ? knows(T, i) : k === 2 && n % 68 < 34 ? { right: true } : k === 0 && n % 102 === 0 ? { punch: true } : {}; },
};
test('ONCE A FIGHT, and at the most once more if she was cut off: counted through the whole fight, in every room of the frame, by four hands, both ways up, on both settings (5-10 said it three times on end to one who hit first and then played well: a cup he catches shortens her line, and that is no cutting off; 12-31)', () => {
  const heard = new Map<string, number>(), least = GUARD.reads.flies + GUARD.reads.hers - 0.1, deaf = new Set(DEAF.map(([id]) => id));
  for (const set of ['normal', 'easy'] as const) for (const id of ROOMS) on(set, id, () => { for (const view of ['upright', 'sideways'] as const) for (const [hand, does] of Object.entries(FOUR)) {
    const T = real(id, 0, view), { sim, q } = T, stood: number[] = []; let n = 0, was: object | null = null;
    for (let i = 0; i < 100 * 30 && q.g.part !== 'over'; i++) { sim.p.hp = sim.p.maxHp; if (q.g.part === 'plays') n++; sim.frame(n ? does(T, n, i) : {}); const w = q.g.word; if (w?.word.text === VAIN) { if (w !== was) stood.push(0); stood[stood.length - 1] += 1 / 30; } was = w; }
    const what = `${id} ${set} ${view}, ${hand}: begun ${stood.length} (${stood.map((s) => s.toFixed(1)).join(', ')} s)`; SAY(what); if (stood.length) heard.set(id, (heard.get(id) ?? 0) + 1);
    assert.ok(stood.length <= 2 && stood.filter((s) => s >= least).length <= 1, what); if (stood.length === 2) assert.ok(stood[0] < least, what); if (!deaf.has(id) && GUARDIANS[q.g.row.cast].fists) assert.equal(stood.length, 0, what);
  } });
  for (const id of deaf) assert.ok(heard.has(id), `${id}: not one of the four heard it, so this counted nothing there`);
});
