import { play95 } from './whole95.ts';
const m: Record<string, number> = {}; for (let n = 0; n < 100; n++) for (const k of play95('normal', 'finger', 11 + 7919 * n).where) m[k] = (m[k] ?? 0) + 1;
console.log(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k}: ${n}`).join('  '));
