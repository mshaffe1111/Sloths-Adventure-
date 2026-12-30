/**
 * CAN HE DROP INTO A ROCK THROUGH ITS EDGE (ENG-BOTS2)? Every level, both settings: at each free end of each solid block 50 px tall or more, he comes down past its top a few px over the end and turns back to it.
 *   air   from 60 px over the top, near the end, falling fast; drifting out or still; the thumb turns inward after 0 to 0.27 s (228 ways)
 *   walk  standing at the very end he takes a step out, and presses back after 1 to 10 frames (40 ways)
 * IN: his feet 40 px and more under the top, his middle 4 px and more inside. Then the same way once more in a new play with the game's own loseLife: after how long is he set back or out, and what did it cost?
 *   npx tsx tools/inspect/edgeFall.ts [--stages 1-1,1-2] [--part i/n] [--setting normal,easy] --out file.jsonl
 */
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
const arg = (k: string, d = '') => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, H = 19, WALL = 50;
interface Way { kind: 'air' | 'walk'; at: number; vx: number; wait: number }
const WAYS: Way[] = []; for (let dx = 4; dx <= 40; dx += 2) for (const vx of [-268, -150, 0]) for (const wait of [0, 2, 4, 8]) WAYS.push({ kind: 'air', at: dx - 52, vx, wait }); for (const at of [-9, -6, -3, 0]) for (let wait = 1; wait <= 10; wait++) WAYS.push({ kind: 'walk', at, vx: 0, wait });
/** plays one way at an end of `q` (side -1: its left end): is he in it? */
function go(r: RealPlay, q: Platform, side: -1 | 1, w: Way, more = 0): { in: boolean; moved: boolean; frames: number } {
  const p = r.p, end = side < 0 ? q.x : q.x + q.width, X = (v: number) => end - side * v; const qx = q.x, qy = q.y; let moved = false;
  if (w.kind === 'air') { r.fly(X(w.at), q.y - 60, -side * w.vx, 900); } else { r.stand(X(w.at), q.y); r.frame({}); r.frame({}); if (!p.grounded) return { in: false, moved: false, frames: 0 }; }
  const x0 = p.x, y0 = p.y; let passed = NaN;
  for (let i = 0; i < 26; i++) {
    const out = i < w.wait; r.frame(out === side < 0 ? { left: true } : { right: true }); moved ||= Math.abs(p.x - x0) + Math.abs(p.y - y0) > 6; if (r.died && !more) return { in: false, moved, frames: i };
    if (p.swim || r.platforms.find((o) => o.id === r.standingOn)?.type === 'drift') return { in: false, moved, frames: i }; // (in the water, or on a log: logbank.ts asks that)
    if (q.broken || Math.abs(q.x - qx) > 1 || Math.abs(q.y - qy) > 1) return { in: false, moved, frames: i };
    const deep = side < 0 ? p.x - q.x : q.x + q.width - p.x; if (Number.isNaN(passed) && p.y > q.y + 6) passed = deep; /* (he comes down past the top over THIS end: whoever walked across a narrow one and off the other is no find) */ if (p.grounded && p.y <= q.y + 6) passed = NaN;
    if (passed <= 6 && deep > 4 && deep < q.width - 4 && p.y > q.y + 40 && p.y - p.height < q.y + q.height - 12 /* (not his hair only, walking on under a low one) */ && !p.climbing && !p.isVineSwinging && !p.hanging && !p.swim) return { in: true, moved, frames: i };
    if (p.grounded && i > 2 && w.kind === 'air') return { in: false, moved, frames: i }; if (deep < -90) return { in: false, moved, frames: i };
  }
  return { in: false, moved, frames: 26 };
}
/** the end is free: nothing solid or floor just beside it at his height, and head room over it */
const free = (all: readonly Platform[], q: Platform, side: -1 | 1): boolean => { const end = side < 0 ? q.x : q.x + q.width, a = side < 0 ? end - 44 : end - 2, b = side < 0 ? end + 2 : end + 44; return !all.some((o) => o !== q && !o.broken && o.x < b && o.x + o.width > a && o.y < q.y + 60 && o.y + Math.max(o.height, 8) > q.y - 110); };
const [part, parts] = arg('part', '1/1').split('/').map(Number), ids = arg('stages') ? arg('stages').split(',') : generateAllLevels().map((c) => c.id), out = arg('out');
const sets = arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>, jobs = ids.flatMap((id) => sets.map((s) => [id, s] as const)).filter((_, i) => i % parts === part - 1);
for (const [id, s] of jobs) {
  setDifficulty(s); const t0 = Date.now(); let r: RealPlay; try { r = new RealPlay(id, 1); } catch (e) { const row = { id, s, error: String(e).slice(0, 160) }; if (out) fs.appendFileSync(out, JSON.stringify(row) + '\n'); console.log(id, s, row.error); continue; }
  const rocks = r.platforms.filter((q) => q.type === 'solid' && !q.broken && q.height >= WALL && q.width >= 60); let ends = 0, dead = 0; const bad: Array<Record<string, unknown>> = [];
  for (const q of rocks) for (const side of [-1, 1] as const) {
    if (!free(r.platforms, q, side)) continue; ends++; let n = 0, air = 0, walk = 0, any = false, firstWay: Way | undefined; const t = r.t;
    for (const w of WAYS) { r.t = t; (r.e as { isGameOver?: boolean }).isGameOver = false; const g = go(r, q, side, w); any ||= g.moved; if (g.in) { n++; if (w.kind === 'air') air++; else walk++; if (!firstWay || (firstWay.kind === 'air' && w.kind === 'walk')) firstWay = w; } } if (!any) dead++;
    if (n) { // (what it costs: a new play, the game's own loseLife)
      const f = new RealPlay(id, 1); delete (f.e as { loseLife?: unknown }).loseLife; f.safe = false; for (let i = 0; i < 5; i++) f.frame({}); const fq = f.platforms.find((o) => o.id === q.id); let after = -1, how = 'not again', to = ''; const e = f.e as { lives?: number };
      if (fq) { const g = go(f, fq, side, firstWay!, 1); if (g.in) { const hp = f.p.hp, lives = e.lives; how = 'HELD'; let px = f.p.x, py = f.p.y; for (let i = 0; i < 20 * 30; i++) { f.frame(i % 60 < 40 ? (side < 0 ? { right: true } : { left: true }) : { press: i % 60 === 40, jump: true }); const inside = f.p.x + H > fq.x + 4 && f.p.x - H < fq.x + fq.width - 4 && f.p.y > fq.y + 8 && f.p.y - f.p.height < fq.y + fq.height; if (Math.hypot(f.p.x - px, f.p.y - py) > 90 || f.p.hp < hp || (e.lives ?? 0) < (lives ?? 0)) { after = i / 30; how = (e.lives ?? 0) < (lives ?? 0) ? 'a life' : f.p.hp < hp ? 'a heart' : 'set back'; to = `${Math.round(f.p.x)},${Math.round(f.p.y)}`; break; } if (!inside && (f.p.grounded || f.p.swim)) { after = i / 30; how = 'out by himself'; to = `${Math.round(f.p.x)},${Math.round(f.p.y)}`; break; } px = f.p.x; py = f.p.y; } } }
      bad.push({ rock: q.id, x: Math.round(side < 0 ? q.x : q.x + q.width), y: Math.round(q.y), w: Math.round(q.width), h: Math.round(q.height), side, n, air, walk, how, after: +after.toFixed(1), to, way: firstWay });
    }
  }
  const row = { id, s, rocks: rocks.length, ends, dead, bad, secs: +((Date.now() - t0) / 1000).toFixed(1) }; if (out) fs.appendFileSync(out, JSON.stringify(row) + '\n'); console.log(`${id} ${s}: ${ends} ends of ${rocks.length} rocks, in at ${bad.length} (walking at ${bad.filter((b) => b.walk).length}); not to be tried ${dead}; ${[...new Set(bad.map((b) => b.how))].map((w) => `${w} ${bad.filter((b) => b.how === w).length}`).join(', ')}; ${row.secs} s`);
}
