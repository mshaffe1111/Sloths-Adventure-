/** WORLD 2: HE STANDS ON A DRIFTING LOG BY ITS BANK AND PRESSES ON TO THE BANK (ENG-BOTS2, 12-27): does he get up on it, wait before it, or go into it?  npx tsx tools/inspect/logbank.ts [--stages ...] */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
const i0 = process.argv.indexOf('--stages'), ids = i0 > 0 ? process.argv[i0 + 1].split(',') : generateAllLevels().map((c) => c.id); let all = 0, bad = 0;
for (const id of ids) for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s); const r = new RealPlay(id, 1), logs = r.platforms.filter((q) => q.type === 'drift' && q.drift); if (!logs.length) continue; const p = r.p, got: Record<string, number> = {}, where = new Map<string, number>(); let first = '';
  // (each log, at sixteen moments of its way, from its middle: he presses toward a bank all the time, and never jumps)
  for (const q of logs) for (const right of [true, false]) for (let k = 0; k < 16; k++) { r.t = k * 0.7; r.frame({}); if (q.broken) continue; const D = q.drift!, x = Math.max(D.x0 + 4, Math.min(D.x1 - 4, q.x + q.width / 2)); r.stand(x, q.y); r.frame({}); if (r.standingOn !== q.id) continue; all++; let is = 'waits on the log';
    for (let i = 0; i < 90; i++) { const px = p.x; r.frame(right ? { right: true } : { left: true }); const b = r.inRock(p.x, p.y); if (r.died) { is = first ? 'falls in the river' : 'falls in the river'; break; } if (b && b.id !== q.id && (right ? p.x - b.x : b.x + b.width - p.x) > -12) { is = 'INTO THE BANK'; const w = `${b.id}@${Math.round(right ? b.x : b.x + b.width)}`; where.set(w, (where.get(w) ?? 0) + 1); first ||= `${id} log ${q.id} ${right ? 'right' : 'left'} t ${(k * 0.7).toFixed(1)}: x ${Math.round(px)} to ${Math.round(p.x)}, ${Math.round(p.y - b.y)} under its top`; break; } if (p.grounded && r.standingOn !== q.id && r.platforms.find((o) => o.id === r.standingOn)?.type !== 'drift') { is = 'up on the bank'; break; } }
    got[is] = (got[is] ?? 0) + 1; if (is === 'INTO THE BANK') bad++; }
  console.log(id, s, `${logs.length} logs`, JSON.stringify(got), [...where].map(([w, n]) => `${w} ${n}x`).join(' '), first);
}
console.log(`in all: into the bank ${bad} of ${all}`);
