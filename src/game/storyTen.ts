/**
 * storyTen — THE TEN CHAIRS, FULL (the ending, "...company."; the lead, 12-24): 7-3's ten friends on their own stone chairs at the Golem's feet, two rows of five, awake, every one looking up at him. ART-W6's
 * carvings as 7-3 draws them (chairArt.ts), nothing of their own but where they sit. Pure of the story's own code: it draws across `w`, on the floor at `floor`.
 */
import { drawChair } from './chairArt.ts';
import { loadFriends } from './friendStone.ts';

/** who sits where, left to right (animalArt.ts's numbers): the back row, on tall columns, and the front row. The two drawn from the side sit at the ends and look in */
const BACK = [2, 6, 3, 8, 7], FRONT = [0, 1, 5, 4, 9];
/** upright (scenes under 800 wide) and sideways: a row's size; how far back it stands; its seat over its own floor (its own px); its outer seats this far in (share of the width) */
const ROWS = {
  upright: [{ who: BACK, k: 1.1, up: 58, seat: 98, in: 0.13 }, { who: FRONT, k: 1.36, up: 0, seat: 40, in: 0.105 }],
  sideways: [{ who: BACK, k: 0.88, up: 34, seat: 84, in: 0.15 }, { who: FRONT, k: 1.04, up: 0, seat: 34, in: 0.1 }],
} as const;
/** all of them */
export const TEN: readonly number[] = [...BACK, ...FRONT];
export const warmTen = (): void => { loadFriends(); };
const rowsOf = (w: number) => (w < 800 ? ROWS.upright : ROWS.sideways);
/** the box all their heads are in, from the middle of the floor (storyFaces.ts keeps them whole) */
export function tenBox(w: number, s: number): readonly [number, number, number, number] {
  const [b, f] = rowsOf(w); return [-(0.5 - f.in) * w * s - 62 * f.k * s, (0.5 - f.in) * w * s + 62 * f.k * s, -(b.up + (b.seat + 82) * b.k) * s, -(f.seat + 8) * f.k * s];
}
/** (`x`, `mouth`): where he speaks, whom they look at */
export function drawTen(ctx: CanvasRenderingContext2D, w: number, floor: number, s: number, x: number, mouth: number, t: number): void {
  if (!loadFriends()) return;
  // (their shade on him: in one evening's light they and he were one colour)
  for (const r of rowsOf(w)) {
    const y = floor - (r.up + (r.seat + 22) * r.k) * s, rx = (0.5 - r.in) * w * s + 70 * r.k * s, ry = 92 * r.k * s;
    ctx.save(); ctx.translate(x, y); ctx.scale(rx / ry, 1); const g = ctx.createRadialGradient(0, 0, ry * 0.35, 0, 0, ry); g.addColorStop(0, 'rgba(14,10,14,0.5)'); g.addColorStop(1, 'rgba(14,10,14,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, ry, 0, 7); ctx.fill(); ctx.restore();
   r.who.forEach((animal, i) => {
    const X = x + (i / 4 - 0.5) * (1 - 2 * r.in) * w * s, F = floor - r.up * s, k = r.k * s, side = X > x + 4 ? -1 : 1, blink = (t + animal * 1.37) % 4.6 < 0.14;
    ctx.save(); ctx.translate(X, F); ctx.scale(k, k);
    for (const [rx, ry, a] of [[52, 8, 0.24], [34, 5, 0.42]] as const) { ctx.fillStyle = `rgba(8,10,12,${a})`; ctx.beginPath(); ctx.ellipse(3, 1, rx, ry, 0, 0, 7); ctx.fill(); }
    ctx.imageSmoothingQuality = 'high';
    // (out and awake, half out of its chair toward him; a breath now and then, no two together)
    drawChair(ctx, 0, -r.seat, animal, 1, blink ? 0 : 1, { x: (x - X) / k, y: (mouth - F) / k + 74 }, { lean: 0.62, side }, 0, 0, { up: 1.2 * Math.sin(t * 1.3 + animal * 2.1) } as never);
    ctx.restore();
   });
  }
}
