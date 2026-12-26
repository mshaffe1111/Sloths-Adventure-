/**
 * CAN ANYTHING PUT HIM BACK between two x's of a stage (the lead's ruling, 2026-12-22, DIRECT-58)? He crosses it in the real engine at many
 * rhythms: a run, single jumps, double jumps with the leaf held, half of the crossings turning back again and again. A fault, in words: he
 * fell under the stretch's lowest ground, lost a heart or a life, was set back, never got across, or something he could stand on is gone for
 * good. None: nobody loses a step there, so a flag on it saves nothing. A test HARNESS: no game code imports it.
 */
import '../headlessDom.ts';
import { RealPlay } from '../realPlay.ts';
import { setDifficulty } from '../difficulty.ts';
import type { Platform } from '../types.ts';
import type { Setting } from './lay.ts';

/** a jump every `every` frames (0: he runs), the second press `second` frames after it (0: none; the leaf held from there), `back`: he turns
 *  round for 0.6 s in every 3 */
export interface Crossing { every: number; second: number; back: boolean }
const RHYTHMS: ReadonlyArray<readonly [number, number]> = [[0, 0], [9, 0], [9, 5], [14, 8], [20, 8], [47, 12]];
/** a dozen, honest and quick */
export const CROSSINGS: readonly Crossing[] = RHYTHMS.flatMap(([every, second]) => [false, true].map((back) => ({ every, second, back })));

/** how far under the stretch's lowest ground he has fallen (px); a set-back: this far the wrong way in one frame (px); the most frames a crossing takes */
const FELL = 60, SET_BACK = 120, FRAMES = 1800;

export function putBacks(id: string, setting: Setting, x0: number, x1: number, crossings: readonly Crossing[], spoil?: (sim: RealPlay) => void): string[] {
  const out: string[] = [];
  setDifficulty(setting);
  try {
    for (const c of crossings) {
      const sim = new RealPlay(id, 1);
      sim.safe = false;
      const on = (q: Platform) => q.x < x1 && q.x + q.width > x0;
      const near = sim.platforms.filter(on), top = near.filter((q) => !q.broken && q.x <= x0 && q.x + q.width >= x0).sort((a, b) => a.y - b.y)[0];
      const lowest = Math.max(...near.map((q) => q.y));
      const how = `${c.every ? `a jump every ${c.every} frames${c.second ? `, the second ${c.second} after` : ''}` : 'running'}${c.back ? ', turning back' : ''}`;
      const breaks = near.find((q) => q.type === 'fragile');
      if (breaks) { out.push(`a floor at ${Math.round(breaks.x)} breaks`); break; }
      spoil?.(sim);
      sim.stand(x0, top.y);
      const hp = sim.p.hp, stood = new Set<Platform>();
      let end = 'he never got across', was = sim.p.x, moved = 9, stuck = 0, hop = 0;
      for (let i = 0; i < FRAMES; i++) {
        const turn = c.back && i % 90 > 72;
        // (a runner hops up a ledge that stops him: held against it a fifth of a second)
        stuck = !c.every && !turn && sim.p.grounded && moved < 0.5 ? stuck + 1 : hop > 0 ? stuck : 0;
        if (stuck > 6) { hop = 6; stuck = 0; }
        const k = c.every ? i % c.every : hop > 0 ? 6 - hop-- : -1, go = c.every > 0 || k >= 0;
        sim.frame({ right: !turn, left: turn, press: go && (k === 0 || (c.every > 0 && c.second > 0 && k === c.second)), jump: go && (k < 6 || (c.every > 0 && c.second > 0 && k >= c.second)) });
        for (const q of near) if (!q.broken) stood.add(q);
        const p = sim.p;
        if (p.y > lowest + FELL) { end = `he fell at ${Math.round(p.x)}`; break; }
        if (sim.died || p.hp < hp) { end = `he was hurt at ${Math.round(p.x)}`; break; }
        if (was - p.x > SET_BACK) { end = `he was set back from ${Math.round(was)} to ${Math.round(p.x)}`; break; }
        moved = Math.abs(p.x - was);
        was = p.x;
        if (p.x >= x1) { end = ''; break; }
      }
      const lost = [...stood].find((q) => q.broken);
      if (!end && lost) end = `the floor at ${Math.round(lost.x)} is gone after him`;
      if (end) out.push(`${end} (${how})`);
    }
  } finally {
    setDifficulty('normal');
  }
  return out;
}
