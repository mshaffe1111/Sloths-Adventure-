/**
 * ENG-WATCH3 job 1: what Dot says and which lesson comes, where, on one tree. Run it from inside a tree (cwd): the live game's, the head's.
 *   npx tsx <this file> --stages 5-9,6-5 --bots adult:normal,kid:easy --seeds 1 --out rows.jsonl [--part i/n]
 * One JSON line a run: every tip as it starts and every lesson as it fires (t, his x, the way he faces, the nearest animal ahead and
 * behind within 150 px of his height), how it ended, and the seconds the old and the new reach disagree on that run's own frames.
 */
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const at = (f: string) => import(pathToFileURL(path.join(process.cwd(), f)).href);
await at('src/game/headlessDom.ts');
const { CAST_BOTS } = await at('tools/inspect/castBots.ts');
const { firstTimer } = await at('tools/inspect/firsttimer.ts');
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const [pi, pn] = arg('--part', '1/1').split('/').map(Number);
const [s0, s1] = arg('--seeds', '1').split('-').map(Number);
const jobs: Array<[string, string, string, number]> = [];
for (const st of arg('--stages', '').split(',')) for (const b of arg('--bots', 'adult:normal,child:normal,kid:easy').split(',')) for (let s = s0; s <= (s1 || s0); s++) jobs.push([st, b.split(':')[0], b.split(':')[1], s]);
const out = arg('--out', 'rows.jsonl');
fs.writeFileSync(out, '');
for (const [k, [stage, bot, setting, seed]] of jobs.entries()) {
  if (k % pn !== pi - 1) continue;
  const ev: Array<Record<string, unknown>> = [];
  let hooked = false, n = 0;
  const sec = { play: 0, left: 0, tipOldOnly: 0, tipNewOnly: 0, cardOldOnly: 0, cardNewOnly: 0, tipOldOnlyLeft: 0, tipNewOnlyLeft: 0 };
  const foes = (e: any) => {
    const p = e.player; let a = Infinity, b = Infinity;
    for (const q of e.enemies) { if (q.defeated || Math.abs(q.y - p.y) >= 150) continue; const u = (q.x - p.x) * p.facing; if (u >= 0) a = Math.min(a, u); else b = Math.min(b, -u); }
    return [Number.isFinite(a) ? Math.round(a) : null, Number.isFinite(b) ? Math.round(b) : null];
  };
  const r = firstTimer(stage, seed, CAST_BOTS[bot][setting], { cap: 1200, dotSetting: true, onFrame: (sim: any, run: any) => {
    const e = sim.e, p = e.player;
    const note = (kind: string, key: string) => ev.push({ kind, key, t: +sim.t.toFixed(1), x: Math.round(p.x), y: Math.round(p.y), f: p.facing, foe: foes(e) });
    if (!hooked) {
      hooked = true;
      const was = e.callbacks.onLesson;
      // (every argument handed on: the head's third says he has hold of the lesson's thing)
      e.callbacks.onLesson = (id: string, ...a: unknown[]) => { note('lesson', id); was(id, ...a); };
    }
    while (n < run.dot.shown.length) note('tip', run.dot.shown[n++].key);
    sec.play++;
    if (p.facing < 0) sec.left++;
    let tO = false, tN = false, cO = false, near = Infinity, ndy = 0;
    for (const q of e.enemies) {
      if (q.defeated) continue;
      const dx = q.x - p.x, dy = q.y - p.y, u = dx * p.facing;
      if (Math.abs(dy) < 400 && Math.abs(dx) < Math.abs(near)) { near = dx; ndy = dy; }
      if (Math.abs(dy) >= 150) continue;
      if (Math.abs(dx - 22) < 190) tO = true;
      if (u < 212 && u > -168) tN = true;
    }
    if (Math.abs(near) < 190 && Math.abs(ndy) < 150) cO = true;
    const L = p.facing < 0;
    if (tO && !tN) { sec.tipOldOnly++; if (L) sec.tipOldOnlyLeft++; }
    if (tN && !tO) { sec.tipNewOnly++; if (L) sec.tipNewOnlyLeft++; }
    if (cO && !tN) sec.cardOldOnly++;
    if (tN && !cO) sec.cardNewOnly++;
  } });
  const S = Object.fromEntries(Object.entries(sec).map(([q, v]) => [q, +(v / 30).toFixed(1)]));
  fs.appendFileSync(out, JSON.stringify({ stage, bot, setting, seed, end: r.end, time: r.time, rescues: r.rescues, hits: r.harms.filter((h: any) => h.kind === 'hit').length, lives: r.harms.filter((h: any) => h.kind === 'life').length, goal: r.goal, sec: S, ev }) + '\n');
}
process.exit(0);
