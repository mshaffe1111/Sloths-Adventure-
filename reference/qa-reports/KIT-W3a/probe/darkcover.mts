// KIT-W3a box l: DARK COVERAGE (the lead's ruling, 3-1.md :17-18): the share of 3-1's descent past the cave mouth that lies inside a dark
// box (the designed lit pockets, glowworms, caps and puffs, are lights INSIDE the dark boxes). Built as dark.test.ts built() builds it
// (generateStage on the readied draft, setLayoutVariant(seed)); box l proved this build equal to the test's (boxl/t30.txt vs d11.txt).
// The descent = from the cave mouth (the stage's top piece + MOUTH px, default 600: the lit arrival, 3-1.md beat 0; box l measured 543 px
// on rolls 1-8) to the lowest piece, the same for the plant; every gap = a y band in it under no dark box, with
// the pieces in that band (x-y) so the brick that lacks its dark can be named. Target 100%. PLANT=1 takes away each roll's first dark
// box: the share must FALL and a gap must be named (D15: the measure is proven), else PLANT MISSED.
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import '../../../../src/game/realPlay.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const DRAFT = '3-1';
if (readied !== DRAFT) readyDraft(DRAFT);
const MOUTH = Number(process.env.MOUTH ?? 600);
function cover(platforms: any[], dark: any[]) {
  const lo = Math.min(...platforms.map((p) => p.y)) + MOUTH, hi = Math.max(...platforms.map((p) => p.y));
  const iv = dark.map((z) => [z.top, z.bottom]).sort((a, b) => a[0] - b[0]);
  let cov = 0, end = lo; const gaps: Array<[number, number]> = [];
  for (const [a, b] of iv) { if (a > end) gaps.push([end, Math.min(a, hi)]); const s0 = Math.max(a, end), s1 = Math.min(b, hi); if (s1 > s0) cov += s1 - s0; end = Math.max(end, b); }
  if (end < hi) gaps.push([end, hi]);
  return { lo, hi, share: (hi - lo) > 0 ? cov / (hi - lo) : 1, gaps: gaps.filter(([a, b]) => b - a > 1) };
}
const rolls = (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number);
let worst = 1, missed = 0;
for (const seed of rolls) for (const d of ['normal', 'easy'] as const) {
  setLayoutVariant(seed);
  let st: any;
  try { st = generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true } as never, d); } catch (e) { console.log(`${d} ${seed}: THROW ${(e as Error).message.slice(0, 160)}`); continue; } finally { setLayoutVariant(null); }
  const dark = (st.zones ?? []).filter((z: any) => z.kind === 'dark');
  if (!dark.length) { console.log(`${d} ${seed}: NO DARK`); worst = 0; continue; }
  const c = cover(st.platforms, dark);
  worst = Math.min(worst, c.share);
  const gapLine = c.gaps.map(([a, b]) => { const ps = st.platforms.filter((p: any) => p.y >= a && p.y <= b); return `y ${Math.round(a)}-${Math.round(b)} (${Math.round(b - a)} px; ${ps.length} pieces${ps.length ? ` x ${Math.min(...ps.map((p: any) => p.x))}-${Math.max(...ps.map((p: any) => p.x + p.width))}` : ''})`; }).join('; ');
  console.log(`${d} ${seed}: ${dark.length} dark boxes, descent y ${Math.round(c.lo)}-${Math.round(c.hi)}, in the dark ${Math.round(100 * c.share)}%${c.gaps.length ? `; GAPS: ${gapLine}` : ''}`);
  if (process.env.PLANT) { const p = cover(st.platforms, dark.slice(1).length ? dark.slice(1) : []); const caught = dark.length > 1 ? p.share < c.share && p.gaps.length > 0 : true; if (!caught) missed++; console.log(`  PLANT (first dark box taken away): ${Math.round(100 * p.share)}% ${caught ? 'CAUGHT' : 'MISSED'}`); }
}
console.log(`DARKCOVER: worst ${Math.round(100 * worst)}% over ${rolls.length * 2} rolls (target 100%)${process.env.PLANT ? `; plants ${missed ? `${missed} MISSED` : 'all CAUGHT'}` : ''}`);
