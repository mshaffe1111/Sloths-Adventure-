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
import { withSetting } from './settingDials.ts';
import { GUARDIAN_TOY, guardianLayout } from './direct/guardianHarness.ts';
import { guardianToy } from './guardianPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';

const IDS = generateAllLevels().filter((l) => DIRECT_LEVELS[l.id] && generateStage(l, 'normal').guardian).map((l) => l.id);
interface Toy { sim: RealPlay; q: GuardianPiece; /** what came to the page, and whether its filter let it through */ said: Array<{ text: string; through: boolean }> }
const real = (id: string): Toy => {
  const sim = new RealPlay(id, 1), e = sim.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onGuide: (text: string, s: number, passed?: boolean, o?: object) => void } }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, said: Toy['said'] = [];
  e.callbacks.onGuide = (text, _s, passed, o) => { if (!passed) said.push({ text, through: !!engineGuideLine(text, id, { dot: true, ...o } as never)?.text }); }; sim.safe = false; sim.p.invincibleTimer = 0; return { sim, q, said };
};
const thumb = (sim: RealPlay) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = 1; }, hostOf = (sim: RealPlay) => (sim.e as unknown as { pieceHost: PieceHost }).pieceHost;
/** a hand that walks up to him and stays against him, whatever he does, so long (s): each heart lost, whether the frame had said a miss in that step, and whether he only wound up in the step before */
const against = (T: { sim: RealPlay; q: GuardianPiece }, round: number, secs: number, /** to and fro before him, never still */ paces = false) => {
  const { sim, q } = T, g = q.g, cast = GUARDIANS[g.row.cast], out: Array<{ t: number; miss: boolean; wound: boolean }> = []; let touched = 0, n = 0, wound = false, seen = 0, hp = sim.p.hp, late = 0, struck = false; if (round) q.resume(hostOf(sim), [round]);
  for (let i = 0; i < secs * 30 && g.i === round && g.part !== 'over'; i++) {
    const h = cast.mouth(g).head, x = h ? (h.x0 + h.x1) / 2 : cast.mouth(g).x, gap = x - sim.p.x, pad: Pad = Math.abs(gap) < (paces ? 80 : 24) ? (!paces ? {} : Math.floor(i / 12) % 2 ? { right: true } : { left: true }) : gap > 0 ? { right: true } : { left: true }; if (g.part === 'plays') { n++; if (Math.abs(gap) < 90) touched++; }
    wound = !!cast.winds?.(g); thumb(sim); sim.frame(pad); const log = (q as unknown as { log: Array<{ e: { what: string; cost?: string } }> }).log, miss = log.slice(seen).some((q) => q.e.what === 'miss' && q.e.cost === 'heart'); seen = log.length; if (miss) { late = 3; struck = wound; } // (the heart goes a step or two after he said it)
    if (sim.p.hp < hp) out.push({ t: i / 30, miss: late > 0, wound: late > 0 && struck }); late--; hp = sim.p.hp; if (sim.p.hp < 3) sim.p.hp = hp = 5;
  }
  return { out, touched: touched / Math.max(1, n) };
};
test('there is at least one, and each says when he only winds up (GuardianCast.winds)', () => {
  assert.ok(IDS.length > 0, 'no level with a guardian on the base'); for (const id of IDS) { const q = real(id).q; assert.equal(typeof GUARDIANS[q.g.row.cast].winds, 'function', `${id}: his cast does not say when he only winds up. Give it \`winds: (g) => ...\`: true while nothing he does can cost a heart yet`); }
});
test('on a fresh phone: what Dot or Pokey says is let through by the page, and who does nothing is helped in every round, on both settings', () => {
  for (const id of IDS) for (const s of ['normal', 'easy'] as const) withSetting(s, () => { for (const round of [0, 1, 2]) {
    const { sim, q, said } = real(id), g = q.g; if (round) q.resume(hostOf(sim), [round]); const words: string[] = []; let lost = 0;
    for (let i = 0; i < 30 * 60 && g.i === round && !words.some((w) => g.row.words.some((r) => r.when === 'help' && r.text === w)); i++) { thumb(sim); sim.p.hp = 5; sim.frame({}); const w = g.word?.word; if (w && (w.who ?? 'guardian') !== 'guardian' && !words.includes(w.text)) { words.push(w.text); if (!said.some((q) => q.text === w.text && q.through)) lost++; } }
    assert.equal(lost, 0, `${id} ${s} round ${round + 1}: said, and the page keeps it back: ${words.filter((w) => !said.some((q) => q.text === w && q.through)).join(' | ')}`);
    if (g.i === round) assert.ok(words.some((w) => g.row.words.some((r) => r.when === 'help' && r.text === w)), `${id} ${s} round ${round + 1}: sixty seconds of nothing, and no help`);
  } });
});
test('nobody is hurt by touching him, nor while he only winds up: a heart goes at a miss of the round alone', () => {
  let hearts = 0; for (const id of IDS) for (const paces of [false, true]) for (const round of [0, 1, 2]) { const T = real(id), r = against(T, round, 75, paces); hearts += r.out.length; assert.ok(r.touched > 0.1, `${id} round ${round + 1}: the hand never stood against him (${r.touched.toFixed(2)})`); assert.deepEqual(r.out.filter((q) => !q.miss || q.wound), [], `${id} round ${round + 1}: hurt without a miss, or in a wind-up`); }
  assert.ok(hearts > 0, 'nobody was ever hurt: this test looked at nothing');
});
test('PLANTS: a guardian who hurts by touch, and one who strikes in his wind-up, are both found', () => {
  const toy = () => guardianToy(GUARDIAN_TOY, guardianLayout, 'normal') as unknown as { sim: RealPlay; q: GuardianPiece }, C = GUARDIANS.watchman, winds = C.winds; assert.deepEqual(against(toy(), 0, 40, true).out.filter((q) => !q.miss || q.wound), [], 'as he is he does neither');
  const a = toy(), f = a.sim.frame.bind(a.sim); let k = 0; a.sim.frame = ((p: Pad) => { f(p); if (++k === 300) a.sim.p.hp--; }) as typeof a.sim.frame; assert.ok(against(a, 0, 40, true).out.some((q) => !q.miss), 'a touch that costs a heart');
  try { C.winds = () => true; assert.ok(against(toy(), 0, 40, true).out.some((q) => q.wound), 'a strike in the wind-up'); } finally { C.winds = winds; }
});
