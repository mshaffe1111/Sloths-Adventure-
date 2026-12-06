// model quick seconds beside a bot's real time, per stage and seed: node ratio.mjs <model log> <bot log> <bot name>
import { readFileSync } from 'node:fs';
const [, , M, B, bot] = process.argv;
const rows = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
const model = new Map(rows(M).map((r) => [`${r.stage}|${r.seed}`, r]));
const out = new Map();
for (const r of rows(B)) { if (r.bot !== bot || r.end !== 'shrine') continue; const m = model.get(`${r.stage}|${r.seed}`); if (!m) continue; const s = out.get(r.stage) ?? []; s.push({ seed: r.seed, model: m.model, bot: r.time, ratio: m.model / r.time, rescues: r.rescues }); out.set(r.stage, s); }
let lo = Infinity, hi = -Infinity;
for (const [st, s] of out) { for (const x of s) if (!/^3-/.test(st)) { lo = Math.min(lo, x.ratio); hi = Math.max(hi, x.ratio); } console.log(`${st} | ${s.map((x) => `seed ${x.seed}: model ${x.model} s, ${bot} ${x.bot} s${x.rescues ? ` (${x.rescues} rescues)` : ''}, ${x.ratio.toFixed(2)}`).join(' | ')}`); }
console.log(`SPREAD (Worlds 1-2) model / ${bot}: ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
