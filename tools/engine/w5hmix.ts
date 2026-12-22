// HOW MUCH A MIX OF MOON STEPS ASKS (ENG-W5H, for the level builder): for a run of steps over a drop (b both, l light only, s shade only; one
// flower), the share of a breath in which he may set off from the rest before it and be across (w5Moon.ts crossShare, the maker's own rule), the longest he waits for that, and the meter's bits for such a window (tools/difficulty/score.ts
// windowBits, the same formula: log2(period / window + 1)). Rules only, no flight: w5Moon.test.ts flies the hops, moonRow.test.ts the bots.
//   npx tsx tools/engine/w5hmix.ts
import { breathOf, crossShare, MOON5_CHILD, stepThere, type MoonStep } from '../../src/game/w5Moon.ts';
import { windowBits } from '../difficulty/score.ts';
const { beat: BEAT, first: FIRST, before: BEFORE, stay: AFTER } = MOON5_CHILD;
const step = (k: string): MoonStep => ({ x: 0, y: 0, w: 96, ...(k === 'l' ? { only: 'light', petal: 1 } : k === 's' ? { only: 'shade', bark: 1 } : { petal: 1, bark: 2 }) }) as MoonStep;
export function mix(kinds: string, s: 'normal' | 'easy', phases: number[] = []): { share: number; wait: number; bits: number } {
  const P = breathOf(s), N = Math.round(P / 0.05), ok: boolean[] = [];
  for (let i = 0; i < N; i++) {
    const t = i * 0.05;
    ok.push([...kinds].every((k, j) => { for (let u = -BEFORE; u <= AFTER + 1e-9; u += 0.05) if (!stepThere(step(k), phases[j] ?? 0, t + FIRST + j * BEAT + u, s)) return false; return true; }));
  }
  let wait = 0, w = 0;
  for (let i = 0; i < 2 * N; i++) { w = ok[i % N] ? 0 : w + 0.05; wait = Math.max(wait, w); }
  const share = crossShare([...kinds].map((k, j) => ({ st: step(k), phase: phases[j] ?? 0 })), s);
  return { share, wait: share ? wait : Infinity, bits: share ? windowBits(P, share * P) : Infinity };
}
if (process.argv[1]?.endsWith('w5hmix.ts')) for (const k of ['b', 'l', 's', 'll', 'ss', 'ls', 'sl', 'lll', 'lls', 'lsl', 'sls', 'lssl', 'll/ss']) {
  const [a, b] = k.split('/'), ph = b ? [...[...a].map(() => 0), ...[...b].map(() => 0.5)] : [];
  const kinds = b ? a + b : a;
  console.log(k.padEnd(6), ...(['normal', 'easy'] as const).map((s) => { const m = mix(kinds, s, ph); return `${s}: sets off in ${(m.share * 100).toFixed(0)}% of a breath, waits ${m.wait === Infinity ? 'for ever' : `${m.wait.toFixed(1)} s`} at most, ${m.bits.toFixed(1)} bits  `; }));
}
