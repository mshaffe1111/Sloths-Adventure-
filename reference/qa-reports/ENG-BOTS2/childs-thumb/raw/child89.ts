/**
 * 8-9's FLOWER BY A CHILD'S THUMB (ENG-BOTS2; the holds first): he leaps in from the bank, by the game's own touch, the little ones wait on their leaf before the hole; then the habits, in the half second after it has him.
 * Is he still in it, and what became of the little ones? `second`: a second flick so long after the first; `call`: he does what he was taught (he calls), and the second flick comes while they run over him.
 *   npx tsx tools/inspect/child89.ts
 */
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { WOOD_FULL_ROW, WOOD_FULL_TOY, WOOD_ONE, woodFullLayout } from '../../src/game/direct/woodVoiceHarness.ts';
import { onChairToy } from '../../src/game/direct/chairsToy.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import type { WoodVoicePiece } from '../../src/game/pieces/woodVoicePiece.ts';
void DIRECT_LEVELS;
const F = WOOD_ONE.floor;
type Way = 'up' | 'right' | 'left';
function into(s: 'normal' | 'easy', bloom: number) {
  return onChairToy(WOOD_FULL_TOY, woodFullLayout, s, () => {
    const r = new RealPlay(WOOD_FULL_TOY, 1); r.useRealInput(undefined, true); r.safe = false; const k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece, W = k.wood, B = WOOD_FULL_ROW.blooms![bloom];
    W.kids.forEach((q, i) => { q.seen = 9; Object.assign(q, { x: B.hole[0] - 160 - 30 * i, to: B.hole[0] - 160, y: F, mode: 'sits', asleep: false }); }); W.warned = true;
    let t = 0; const f = (p: Pad = {}) => { r.frame(p); t += 1 / 30; }; r.stand(B.hole[0] - 90, F); for (let i = 0; i < 6; i++) f(); for (let i = 0; i < 60 && r.p.x < B.hole[0] - 26; i++) f({ right: true });
    const at = t; f({ right: true, jump: true, press: true, up: true }); for (let i = 0; i < 40 && !W.hang; i++) f(i < 6 ? { right: true, jump: true } : { right: true });
    return { r, k, W, B, f, now: () => t - at, hangs: () => !!W.hang };
  });
}
const flick = (q: ReturnType<typeof into>, way: Way) => { const d: Pad = way === 'right' ? { right: true } : way === 'left' ? { left: true } : {}; q.f({ ...d, press: true, jump: true, up: true }); for (let i = 0; i < 4; i++) q.f({ ...d, jump: true }); };
for (const s of ['normal', 'easy'] as const) for (let b = 0; b < WOOD_FULL_ROW.blooms!.length; b++) {
  const probe = into(s, b), had = probe.now(); console.log(`${s}, flower ${b + 1}: it has him ${had.toFixed(2)} s after his flick (${probe.hangs() ? 'yes' : 'NO'})`);
  for (const way of ['up', 'right', 'left'] as const) console.log(`   a second flick ${way}: ${[0.3, 0.45, 0.6, 0.7, 0.85, 1, 1.25].map((d) => { const q = into(s, b); while (q.now() < d - 1e-6) q.f(); const n = q.W.caught; flick(q, way); for (let i = 0; i < 40; i++) q.f(); return `${d} s ${q.hangs() ? 'held' : `OFF, x ${Math.round(q.r.p.x - q.B.x)}${q.W.caught > n ? `, ${q.W.caught - n} dropped` : ''}`}`; }).join('; ')}`);
  for (const [name, pad, secs] of [['left lying, right', { right: true }, 5], ['left lying, left', { left: true }, 5], ['off to look', {}, 2], ['pulls down', { down: true }, 1]] as const) { const q = into(s, b); for (let i = 0; i < secs * 30; i++) q.f(pad as Pad); console.log(`   ${name}, ${secs} s: ${q.hangs() ? 'held' : 'OFF'}`); }
  // (he calls, as he was taught; and flicks once more, so long after he called)
  console.log(`   he calls, and flicks so long after: ${[0.3, 0.7, 1.25, 2, 3].map((d) => { const q = into(s, b); for (let i = 0; i < 20; i++) q.f(); q.f({ punch: true }); for (let i = 0; i < d * 30; i++) q.f(); const n = q.W.caught; flick(q, 'up'); for (let i = 0; i < 30; i++) q.f(); return `${d} s ${q.hangs() ? 'held' : `off, ${q.W.caught - n} dropped`}`; }).join('; ')}`);
}
