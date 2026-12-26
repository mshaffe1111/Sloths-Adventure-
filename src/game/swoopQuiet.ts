/**
 * swoopQuiet — THE QUIET PLACE of 8-6 (ENG-SWIM; the level page, part 8; the lead, 12-24: "YES, as written"). The highest crown, the whole wood under it, the lit window again and nearer, somebody
 * walking up and down in it: eleven steps, a turn, eleven back. If he stands still, his thumb off, so does somebody: the figure stops, and turns to the window. One breath. Then the window is empty. The
 * next thing he sees is a second shadow. Nobody says a word, and he may fly straight on.
 */
import { SKETCH } from './swoopArt.ts';
import { farReady, paintNearWindow } from './swoopFar.ts';
import type { Crest } from './swoop.ts';

export const QUIET = {
  /** he has to stand still so long (s) */
  still: 1.1,
  /** noticed: the figure ends its step and stops, turns to the window, looks for one breath, steps aside (s) */
  stops: 0.45,
  turns: 0.35,
  looks: 1.9,
  goes: 0.5,
  /** eleven steps take so long (s) */
  walk: 5.5,
} as const;
export interface Watcher { still: number; seen: number }
export type InWindow = { at: number; /** 0 from the side, 1 facing us */ turned: number; /** 1 there, 0 gone */ there: number; steps: boolean };
/** where the figure is in the window at time t (across it 0 to 1) */
export function inWindow(t: number, seen: number): InWindow {
  const Q = QUIET, walks = (s: number) => { const u = (((s % (2 * Q.walk)) + 2 * Q.walk) % (2 * Q.walk)) / Q.walk; return u < 1 ? u : 2 - u; };
  if (Number.isNaN(seen) || t < seen) return { at: walks(t), turned: 0, there: 1, steps: true };
  const n = t - seen, a = walks(seen), stops = Math.min(1, n / Q.stops), at = a + (walks(seen + Q.stops * 0.5) - a) * stops * (2 - stops), gone = Math.max(0, Math.min(1, (n - Q.stops - Q.turns - Q.looks) / Q.goes));
  return { at: at + gone * gone * (at < 0.5 ? -0.75 : 0.75), turned: Math.max(0, Math.min(1, (n - Q.stops) / Q.turns)) * (1 - gone), there: gone < 1 ? 1 : 0, steps: n < Q.stops };
}
/** the tree beyond the crown and the window in it, always lit, its sill a little under his feet (sideways the time bar hangs over anything higher) */
export function drawNearWindow(ctx: CanvasRenderingContext2D, c: Crest, t: number, w: Watcher, flat: boolean): void {
  const f = inWindow(t, w.seen), W = 58, H = 88;
  if (!flat && farReady()) return paintNearWindow(ctx, c.x + c.flat[1] + 250, c.y + 10, t, f, f.there && !f.steps && !f.turned && f.at < 0.5 ? -1 : t % (2 * QUIET.walk) < QUIET.walk ? 1 : -1); // (in paint: the same tree as the far one, nearer)
  ctx.save(); ctx.translate(c.x + c.flat[1] + 250, c.y + 34);
  ctx.fillStyle = flat ? SKETCH.far : '#141d2b'; ctx.beginPath(); ctx.moveTo(-104, 1100); ctx.quadraticCurveTo(-88, 90, -122, -150); ctx.quadraticCurveTo(0, -270, 122, -150); ctx.quadraticCurveTo(88, 90, 108, 1100); ctx.fill();
  for (const [r, a] of [[150, 0.08], [112, 0.1], [80, 0.12]] as const) { ctx.fillStyle = `rgba(255, 205, 110, ${a})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  const pane = () => { ctx.beginPath(); ctx.moveTo(-W, H / 2); ctx.lineTo(-W, -H / 2 + 26); ctx.quadraticCurveTo(-W, -H / 2 - 16, 0, -H / 2 - 16); ctx.quadraticCurveTo(W, -H / 2 - 16, W, -H / 2 + 26); ctx.lineTo(W, H / 2); ctx.closePath(); };
  ctx.fillStyle = '#ffd27a'; pane(); ctx.fill();
  if (f.there) {
    ctx.save(); pane(); ctx.clip();
    const u = t % (2 * QUIET.walk) < QUIET.walk ? 1 : -1, bob = f.steps ? Math.abs(Math.sin(t * Math.PI * 2)) * 2.4 : f.turned > 0.9 ? Math.sin(t * 1.9) * 0.8 : 0, side = 1 - f.turned;
    // (tall, wrapped in something long: from the side slim, facing us broad; two points on its head, and nobody says what they are)
    // (and looking out it leans up to the pane)
    ctx.translate(-W * 0.62 + W * 1.24 * f.at, 6 - bob); ctx.translate(0, 50); ctx.scale(1 + 0.16 * f.turned, 1 + 0.16 * f.turned); ctx.translate(0, -50); ctx.fillStyle = '#3d2a1c';
    ctx.beginPath(); ctx.moveTo(-15 - 6 * f.turned, 60); ctx.quadraticCurveTo(-17 - 5 * f.turned, 0, -7 - 6 * f.turned, -16); ctx.lineTo(7 + 6 * f.turned, -16); ctx.quadraticCurveTo(17 + 5 * f.turned, 0, 15 + 6 * f.turned, 60); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3 * u * side, -25, 11, 12.5, 0, 0, 7); ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(3 * u * side + s * (3 + 1 * f.turned), -34); ctx.lineTo(3 * u * side + s * (6.5 + 2.5 * f.turned), -46); ctx.lineTo(3 * u * side + s * 10, -31); ctx.fill(); }
    ctx.restore();
  }
  ctx.strokeStyle = '#2b2018'; ctx.lineWidth = 7; pane(); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -H / 2 - 14); ctx.lineTo(0, H / 2); ctx.stroke();
  ctx.restore();
}
