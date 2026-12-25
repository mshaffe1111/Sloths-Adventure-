/**
 * stuckplay.ts FOR A LEVEL ITS BOT PLAYS (7-3, 7-8): the first-time player (tools/inspect/firsttimer.ts) goes from the start to the door, and every few seconds another thumb has the pad for 3 to 9 s
 * instead of its own. The bot is never helped on (its rescue waits `--wait` seconds): each place where it needed that is named. A suspicion, for the bot may only not know the place. (DIRECT-64)
 *   npx tsx tools/engine/stuckbot.ts 7-8 [normal|easy] [--bot adult] [--runs 12] [--every 12] [--part 1/3] [--wait 120]
 */
import { RealPlay, type Pad } from '../../../../../src/game/realPlay.ts';
import { firstTimer } from '../../../../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../../../../tools/inspect/castBots.ts';
const [id, set = 'normal'] = process.argv.slice(2), arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const runs = +arg('--runs', '12'), every = +arg('--every', '12'), [part, of] = arg('--part', '1/1').split('/').map(Number), bot = arg('--bot', 'adult'), only = arg('--seed', '');
const dice = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const own = RealPlay.prototype.frame, t0 = Date.now(); const where = new Map<string, number>(); let bad = 0, all = 0, taken = 0, helped = 0;
for (const seed of only ? [+only] : Array.from({ length: runs }, (_, k) => k + 1).filter((k) => k % of === part - 1)) {
  const rnd = dice(seed * 977 + 5), took: string[] = []; let f = 0, next = (2 + rnd() * every) * 30, end = -1, kind = '', n = 0, pad: Pad = {}, from = 0, last = '', hi = 0, only0 = 0, seen = 0;
  RealPlay.prototype.frame = function (this: RealPlay, his: Pad = {}) {
    f++;
    if (end < f && f >= next && this.p.grounded && !this.died) { kind = ['left', 'right', 'stand', 'down', 'any', 'any'][Math.floor(rnd() * 6)]; from = f; end = f + Math.round((3 + rnd() * 6) * 30); next = end + every * (0.5 + rnd()) * 30; taken++; n = 0; last = `${Math.round(this.p.x)},${Math.round(this.p.y)}`; const b = `${Math.round(this.p.x / 1000)},${Math.round(this.p.y / 500) / 2}`; where.set(b, (where.get(b) ?? 0) + 1); }
    // (--box x0,x1,y: once he has been there for 8 s, only another thumb, for three minutes: how high and how far he comes)
    const box = arg('--box', ''); if (box && !only0) { const [a, b, y] = box.split(',').map(Number); seen = this.p.grounded && this.p.x > a && this.p.x < b && Math.abs(this.p.y - y) < 4 ? seen + 1 : 0; if (seen > 8 * 30) only0 = f; }
    if (only0 && f > only0) { if (f === only0 + 1) { hi = this.p.y; console.log(`  ${Math.round(f / 30)} s, from ${Math.round(this.p.x)},${Math.round(this.p.y)}`); } if (n-- <= 0) { n = 4 + Math.floor(rnd() * 26); const d = rnd(); pad = { left: d < 0.42, right: d >= 0.42 && d < 0.84, up: rnd() < 0.2, jump: rnd() < 0.6, press: false }; if (pad.jump) pad.press = true; } const z = own.call(this, pad); pad = { ...pad, press: n % 12 === 0 && !!pad.jump }; if (this.p.grounded && this.p.y < hi - 40) { hi = this.p.y; console.log(`  ${((f - only0) / 30).toFixed(1)} s: ${Math.round(this.p.x)},${Math.round(this.p.y)}`); } if (f > only0 + 5400) process.exit(0); return z; }
    if (f > end) return own.call(this, his);
    const c = (f - from) % 45;
    if (n-- <= 0) { n = 4 + Math.floor(rnd() * 22); const d = rnd(); pad = { left: d < 0.4, right: d >= 0.4 && d < 0.8, down: rnd() < 0.15, up: rnd() < 0.15, jump: rnd() < 0.5, press: false }; if (pad.jump) pad.press = true; }
    const q = own.call(this, kind === 'any' ? pad : kind === 'stand' ? {} : kind === 'down' ? { down: true } : { left: kind === 'left', right: kind === 'right', jump: c < 40, press: c === 0 || c === 12 }); pad = { ...pad, press: false };
    if (f === end) took.push(`${Math.round(f / 30)} s ${kind}: ${last} -> ${Math.round(this.p.x)},${Math.round(this.p.y)}`);
    return q;
  };
  const r = firstTimer(id, seed, CAST_BOTS[bot][set as 'normal']!, { cap: 1200, dotSetting: true, rescueAfter: +arg('--wait', '120') }) as { end: string; time: number; rescues: number; rescueWhat: string[]; stuck: object[]; harms: unknown[] };
  all++; helped += r.rescues; if (r.end !== 'shrine' || r.rescues) bad++;
  console.log(`${r.end === 'shrine' && !r.rescues ? 'out ' : '????'} ${id} ${set} ${bot} ${seed}: ${r.end} ${Math.round(r.time)} s, thumb taken ${took.length} times, helped on ${r.rescues}${r.rescues || r.end !== 'shrine' ? `: ${r.rescueWhat.join(' | ')}\n     ${JSON.stringify(r.stuck.slice(-2)).slice(0, 400)}\n     ${took.slice(only ? 0 : -3).join('\n     ')}` : ''}`);
}
console.log(`${id} ${set} ${bot}: ${all} runs, ${bad} not through by itself, thumb taken ${taken} times, ${Math.round((Date.now() - t0) / 1000)} s`);
console.log(`   where the thumb was taken (x, y in thousands): ${[...where].sort().map(([k, v]) => `${k}: ${v}`).join(' | ')}`);
process.exit(0);
