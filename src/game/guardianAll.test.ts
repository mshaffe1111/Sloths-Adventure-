/**
 * EVERY GUARDIAN ON THE BASE IS ASKED (ENG-W6HERD, for ENG-W6MUD and the lead, 12-30): the promises the old fights' own tests kept (bossTells.test.ts), now held for every level that is one on guardian.ts, the new ones by themselves:
 *   1. on a fresh phone what Dot or Pokey says for the first time is said, and the page lets it through; who gets nowhere is helped in every round;
 *   2. nobody is hurt by touching him, nor while he only winds up: a heart goes at the frame's own miss alone, and never in the step after his cast said `winds`.
 * A level is found by its row; nobody writes it on a list here.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { engineGuideLine } from './dotLines.ts';
import { GUARDIANS } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { type Pad, RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { setDifficulty } from './difficulty.ts';
import { GUARDIAN_TOY, guardianLayout } from './direct/guardianHarness.ts';
import { GameEngine } from './engine.ts';
import { guardianToy } from './guardianPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateAllLevels } from './worldsData.ts';

/** (S-1, the secret one, is in no world's list) */
const play = (id: string) => (id === THORNBARK_LEVEL.id ? new RealPlay(id, 1, THORNBARK_LEVEL) : new RealPlay(id, 1));
// (asked of the piece: 2-10's row stands inside its ferry, and the stage's own `guardian` is empty there; ENG-W6MUD)
const IDS = [...generateAllLevels(), THORNBARK_LEVEL].filter((l) => (l === THORNBARK_LEVEL || DIRECT_LEVELS[l.id]) && (play(l.id).e as unknown as { pieces?: Array<{ kind: string }> }).pieces?.some((k) => k.kind === 'guardian')).map((l) => l.id);
interface Toy { sim: RealPlay; q: GuardianPiece; /** what came to the page, and whether its filter let it through */ said: Array<{ text: string; through: boolean }> }
const real = (id: string): Toy => {
  const sim = play(id), e = sim.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onGuide: (text: string, s: number, passed?: boolean, o?: object) => void } }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, said: Toy['said'] = [];
  e.callbacks.onGuide = (text, _s, passed, o) => { if (!passed) said.push({ text, through: !!engineGuideLine(text, id, { dot: true, ...o } as never)?.text }); }; sim.safe = false; sim.p.invincibleTimer = 0; return { sim, q, said };
};
/** `fn` on this setting: the engine asks the player's choice as it is made (setDifficulty). withSetting alone turns the swing's dial and leaves the level on Normal: "both settings" was Normal twice here, till 12-30 (ENG-W5H) */
const onSetting = (s: 'normal' | 'easy', fn: () => void) => { setDifficulty(s); try { fn(); } finally { setDifficulty('normal'); } };
const thumb = (sim: RealPlay) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = 1; }, hostOf = (sim: RealPlay) => (sim.e as unknown as { pieceHost: PieceHost }).pieceHost;
/** a hand that walks up to him and stays against him, whatever he does, so long (s): each heart lost, whether the frame had said a miss in that step, and whether he only wound up in the step before */
const against = (T: { sim: RealPlay; q: GuardianPiece }, round: number, secs: number, /** to and fro before him, never still */ paces = false) => {
  const { sim, q } = T, g = q.g, cast = GUARDIANS[g.row.cast], out: Array<{ t: number; miss: boolean; wound: boolean }> = []; let near = 0, stopped = 0, lastX = NaN, n = 0, wound = false, seen = 0, hp = sim.p.hp, late = 0, struck = false; if (round) q.resume(hostOf(sim), [round]);
  for (let i = 0; i < secs * 30 && g.i === round && g.part !== 'over'; i++) {
    const h = cast.mouth(g).head, x = h ? (h.x0 + h.x1) / 2 : cast.mouth(g).x, gap = x - sim.p.x, pad: Pad = Math.abs(gap) < (paces ? 80 : 24) ? (!paces ? {} : Math.floor(i / 12) % 2 ? { right: true } : { left: true }) : gap > 0 ? { right: true } : { left: true }; if (g.part === 'plays') { n++; /* (he stands there; not while something throws him through the air past him: 9-10's lava, the lead 12-30) */ if (Math.abs(gap) < 90 && sim.p.grounded) near++; else if (Math.abs(sim.p.x - lastX) < 1) stopped++; } lastX = sim.p.x;
    wound = !!cast.winds?.(g); thumb(sim); sim.frame(pad); const log = (q as unknown as { log: Array<{ e: { what: string; cost?: string } }> }).log, miss = log.slice(seen).some((q) => q.e.what === 'miss' && q.e.cost === 'heart'); seen = log.length; if (miss) { late = 3; struck = wound; } // (the heart goes a step or two after he said it)
    if (sim.p.hp < hp) out.push({ t: i / 30, miss: late > 0, wound: late > 0 && struck }); late--; hp = sim.p.hp; if (sim.p.hp < 3) sim.p.hp = hp = 5;
  }
  // (as near as he is let, for one nobody gets to: 9-10's Drake sits behind lava, ENG-W5F; and only for him who says so, or a wall in another's way would pass for it)
  return { out, near: near / Math.max(1, n), touched: (GUARDIANS[g.row.cast].outOfReach ? stopped : near) / Math.max(1, n) };
};
test('there is at least one, and each says when he only winds up (GuardianCast.winds)', () => {
  assert.ok(IDS.length > 0, 'no level with a guardian on the base'); for (const id of IDS) { const q = real(id).q; assert.equal(typeof GUARDIANS[q.g.row.cast].winds, 'function', `${id}: his cast does not say when he only winds up. Give it \`winds: (g) => ...\`: true while nothing he does can cost a heart yet`); }
});
/** he who says it stands in the picture and it hangs over him there (GuardianCast.voice): then it never goes to the page. The place it names has to be in the picture too, in the step the line begins (ENG-W5H's three conditions, 12-31) */
const inPicture = (sim: RealPlay, q: GuardianPiece, who: string | undefined) => { const at = q.voiced(who as never), c = (sim.e as unknown as { camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }).camera; return !!at && at.x > c.x && at.x < c.x + c.viewportWidth && at.y > c.y && at.y < c.y + c.viewportHeight; };
/** who does nothing in this round, for sixty seconds of it: the lines that were kept back, and whether he was helped, or the round went on. Whose words hang in the picture is asked with the phone held so, and its camera going */
const listens = (id: string, round: number, held: readonly [number, number] | null) => {
  const { sim, q, said } = real(id), g = q.g, e = sim.e as unknown as { updateCamera(dt: number): void }; if (held) { Object.assign(e, { viewCssW: held[0], viewCssH: held[1], introT: 99 }); (sim.e as unknown as { applyZoom(): void }).applyZoom(); }
  if (round) q.resume(hostOf(sim), [round]); const words: string[] = [], kept: string[] = [], helped = () => words.some((w) => g.row.words.some((r) => r.when === 'help' && r.text === w));
  // (sixty seconds of the round itself: a frame may stand still while he is not where it is played, 2-10's back)
  for (let i = 0, n = 0; i < 30 * 200 && n < 30 * 60 && g.i === round && !helped(); i++) { if (g.part === 'plays') n++; thumb(sim); sim.p.hp = 5; sim.frame({}); if (held) CAMERA.call(e, 1 / 30); const w = g.word?.word; if (w && (w.who ?? 'guardian') !== 'guardian' && !words.includes(w.text)) { words.push(w.text); if (!said.some((q) => q.text === w.text && q.through) && !inPicture(sim, q, w.who)) kept.push(w.text); } }
  return { kept, helped: helped() || g.i !== round };
};
const CAMERA = (GameEngine.prototype as unknown as { updateCamera(dt: number): void }).updateCamera, HELD = [[390, 844], [844, 390]] as const, voices = (id: string) => !!GUARDIANS[real(id).q.g.row.cast].voice;
test('on a fresh phone: what Dot or Pokey says is let through by the page, and who does nothing is helped in every round, on both settings', () => {
  for (const id of IDS) for (const s of ['normal', 'easy'] as const) onSetting(s, () => { assert.equal(real(id).q.g.easy, s === 'easy', `${id}: it is not played on ${s}`); for (const held of voices(id) ? HELD : [null]) for (const round of [0, 1, 2]) {
    const r = listens(id, round, held); assert.deepEqual(r.kept, [], `${id} ${s} round ${round + 1}${held ? `, ${held.join(' x ')}` : ''}: said, and the page keeps it back, nor does it hang in the picture`);
    assert.ok(r.helped, `${id} ${s} round ${round + 1}: sixty seconds of nothing, and no help`);
  } });
});
test('PLANT: a line that hangs over somebody outside the picture is a line kept back, both ways up', () => {
  const id = IDS.find(voices)!, C = GUARDIANS[real(id).q.g.row.cast] as { voice?: unknown }, was = C.voice; assert.ok(was, 'one at least speaks in the picture');
  try { for (const held of HELD) { C.voice = () => ({ x: -9999, y: 0 }); assert.equal(listens(id, 0, held).kept.length, 1, held.join(' x ')); C.voice = () => null; const r = listens(id, 0, held); assert.deepEqual(r, { kept: [], helped: true }, 'nobody in the picture: it goes to the page'); } } finally { C.voice = was; }
});
test('nobody is hurt by touching him, nor while he only winds up: a heart goes at a miss of the round alone', () => {
  let hearts = 0; for (const id of IDS) for (const paces of [false, true]) for (const round of [0, 1, 2]) { const T = real(id), r = against(T, round, 75, paces); hearts += r.out.length; assert.ok(r.touched > 0.1, `${id} round ${round + 1}: the hand never stood against him (${r.touched.toFixed(2)}): is something in its way? If nobody can ever get to him, his cast says outOfReach`); if (GUARDIANS[T.q.g.row.cast].outOfReach) assert.equal(r.near, 0, `${id} round ${round + 1}: his cast says outOfReach, and he was reached`); assert.deepEqual(r.out.filter((q) => !q.miss || q.wound), [], `${id} round ${round + 1}: hurt without a miss, or in a wind-up`); }
  assert.ok(hearts > 0, 'nobody was ever hurt: this test looked at nothing');
});
test('PLANTS: a guardian who hurts by touch, and one who strikes in his wind-up, are both found', () => {
  const toy = () => guardianToy(GUARDIAN_TOY, guardianLayout, 'normal') as unknown as { sim: RealPlay; q: GuardianPiece }, C = GUARDIANS.watchman, winds = C.winds; assert.deepEqual(against(toy(), 0, 40, true).out.filter((q) => !q.miss || q.wound), [], 'as he is he does neither');
  const a = toy(), f = a.sim.frame.bind(a.sim); let k = 0; a.sim.frame = ((p: Pad) => { f(p); if (++k === 300) a.sim.p.hp--; }) as typeof a.sim.frame; assert.ok(against(a, 0, 40, true).out.some((q) => !q.miss), 'a touch that costs a heart');
  try { C.winds = () => true; assert.ok(against(toy(), 0, 40, true).out.some((q) => q.wound), 'a strike in the wind-up'); } finally { C.winds = winds; }
});
test('PLANT: one nobody gets to is asked as near as he is let, and only he: outOfReach said of one who is reached is red', () => {
  const C = GUARDIANS.watchman as { outOfReach?: true }, toy = () => guardianToy(GUARDIAN_TOY, guardianLayout, 'normal') as unknown as { sim: RealPlay; q: GuardianPiece };
  assert.ok(against(toy(), 0, 30).near > 0.1); const T = toy(), p = T.sim.p, f = T.sim.frame.bind(T.sim); T.sim.frame = ((q: Pad) => { f(q); const m = GUARDIANS.watchman.mouth(T.q.g).x - 200; if (p.x > m) p.x = m; }) as typeof T.sim.frame;
  assert.equal(against(T, 0, 30).touched, 0, 'a wall in the way is no standing against him'); try { C.outOfReach = true; T.q.resume(hostOf(T.sim), [0]); const r = against(T, 0, 30); assert.equal(r.near, 0); assert.ok(r.touched > 0.1, 'he says it, and the hand stands as near as it is let'); } finally { delete C.outOfReach; }
});
