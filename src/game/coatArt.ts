/**
 * coatArt — how the mud, the humps and who sleeps in a coat look (ENG-W9HEAT for 9-6; mudCoat.ts has the rule). GRAY: plain shapes, each with a face; mud is brown, for mud is what it is about. The
 * spotted shorts are a stand-in (the lead, 12-25). Every picture is made once and stamped.
 *   a hump     two ears and a wet nose out of the ash, a little steam; it shivers; out he pops, arms wide, pink and panting
 *   asleep     a loaf of a cat with Pokey's coat pulled over him, his ears in the coat's ears: a sloth's, round, at the sides; he smiles
 */
import type { PlayerState } from './types.ts';
import { OWN, drawPaintedHim, drawStoryHim, shadowOf } from './heatArt.ts';
import { HURT_TIME } from './heroEvents.ts';
import { flipPose } from './heroSprite.ts';
import { stdFlip } from './heroStandard.ts';
import { coatPainted, mudOver, paintCoat, paintHunter, paintMud, paintPaw, paintShorts, paintSleeper, paintTired } from './coatPaint.ts'; // (ART-W6: in paint)
import { COAT, HELP, HUNTER, bedOf, type HunterKind, type HunterRow, type HunterRun, type PuddleRow } from './mudCoat.ts';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2, K = 1.5;
const FUR = '#9a8f8a', DARK = '#6c625f', LINE = '#4d4648', HOT = '#e2776b', MUD = '#7a5233', MUDDARK = '#573822', MUDLIGHT = '#a27a52', ASH = '#a9a9b0', ASHDARK = '#8a8a93';
const made: Record<string, HTMLCanvasElement> = {};
/** a picture w by h world px, its own 0, 0 at (ox, oy) in it */
interface Pic { c: HTMLCanvasElement; w: number; h: number; ox: number; oy: number }
const pics: Record<string, Pic> = {};
function pic(name: string, w: number, h: number, ox: number, oy: number, paint: (g: G) => void): Pic {
  const have = pics[name];
  if (have) return have;
  const c = made[name] ?? (made[name] = document.createElement('canvas'));
  c.width = Math.ceil(w * K); c.height = Math.ceil(h * K);
  const g = c.getContext('2d')!;
  g.scale(K, K); g.translate(ox, oy); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = LINE;
  paint(g);
  return (pics[name] = { c, w, h, ox, oy });
}
const put = (ctx: G, p: Pic, x: number, y: number, sx = 1, sy = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy); ctx.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); ctx.restore(); };
const oval = (g: G, x: number, y: number, a: number, b: number, fill: string, line = true, turn = 0) => { g.beginPath(); g.ellipse(x, y, a, b, turn, 0, TAU); g.fillStyle = fill; g.fill(); if (line) g.stroke(); };
const size = (who: HunterKind) => (who === 'big' ? 1.5 : 1);

/** a cat's head, its middle at 0, 0, 25 px round: hot (tongue out), glad (eyes shut), shy (looking aside) */
function head(g: G, mood: 'wants' | 'hot' | 'glad' | 'shy' | 'tired' | 'sad' | 'smile', ears: 'own' | 'coat') {
  if (ears === 'own' && mood === 'sad') for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 16, -19); g.lineTo(d * 45, -14); g.lineTo(d * 27, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 23, -14); g.lineTo(d * 38, -12); g.lineTo(d * 28, -3); g.closePath(); g.fillStyle = HOT; g.fill(); } // (they hang)
  else if (ears === 'own') for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 24, -8); g.lineTo(d * 22, -34); g.lineTo(d * 5, -23); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 19, -14); g.lineTo(d * 19, -26); g.lineTo(d * 11, -21); g.closePath(); g.fillStyle = HOT; g.fill(); }
  oval(g, 0, 0, 27, 23, FUR);
  if (mood !== 'glad') { g.globalAlpha = mood === 'shy' ? 0.45 : 0.75; oval(g, -17, 6, 8, 6, HOT, false); oval(g, 17, 6, 8, 6, HOT, false); g.globalAlpha = 1; }
  if (ears === 'coat') {
    // (the coat's hood: brown over his brow, and the round ears of a sloth low at its sides)
    g.beginPath(); g.moveTo(-29, 5); g.bezierCurveTo(-34, -34, 34, -34, 29, 5); g.bezierCurveTo(20, -12, -20, -12, -29, 5); g.fillStyle = MUD; g.fill(); g.stroke();
    for (const d of [-1, 1]) { oval(g, d * 31, -5, 9, 10, MUD); oval(g, d * 31, -4, 4.5, 5.5, MUDLIGHT, false); }
  }
  oval(g, 0, 8, 13, 9, '#d8cfc8', false);
  g.beginPath(); g.moveTo(-5, 2); g.lineTo(5, 2); g.lineTo(0, 7); g.closePath(); g.fillStyle = LINE; g.fill();
  g.lineWidth = 2.4; g.beginPath();
  if (mood === 'hot') { g.moveTo(-14, -8); g.lineTo(-7, -4); g.lineTo(-14, -1); g.moveTo(14, -8); g.lineTo(7, -4); g.lineTo(14, -1); g.stroke(); g.beginPath(); g.ellipse(0, 12, 6, 5, 0, 0, TAU); g.fillStyle = LINE; g.fill(); oval(g, 3, 18, 4.5, 8, '#e58a94'); }
  else if (mood === 'glad') { g.arc(-10, -5, 5, 0.1, Math.PI - 0.1); g.moveTo(15, -4.5); g.arc(10, -5, 5, 0.1, Math.PI - 0.1); g.moveTo(-8, 9); g.quadraticCurveTo(-4, 15, 0, 9); g.quadraticCurveTo(4, 15, 8, 9); g.stroke(); }
  else if (mood === 'wants') { for (const x of [-10, 10]) { oval(g, x, -6, 7.5, 8, '#ffffff'); oval(g, x + 3, -5, 4.2, 5, LINE, false); oval(g, x + 4.4, -7.4, 1.5, 1.5, '#ffffff', false); } g.beginPath(); g.moveTo(-18, -17); g.quadraticCurveTo(-11, -23, -4, -18); g.moveTo(4, -18); g.quadraticCurveTo(11, -23, 18, -17); g.moveTo(-3, 12); g.quadraticCurveTo(1, 9, 5, 12); g.stroke(); }
  else if (mood === 'tired') { g.moveTo(-15, -4); g.lineTo(-6, -4); g.moveTo(6, -4); g.lineTo(15, -4); g.moveTo(-5, 12); g.quadraticCurveTo(0, 9, 5, 12); g.stroke(); oval(g, 5, 15, 3.5, 5, '#e58a94'); }
  else if (mood === 'smile') { oval(g, -9, -5, 5.5, 5.5, '#ffffff'); oval(g, 11, -5, 5.5, 5.5, '#ffffff'); oval(g, -12, -4, 2.6, 2.6, LINE, false); oval(g, 8, -4, 2.6, 2.6, LINE, false); g.beginPath(); g.moveTo(-10, 9); g.quadraticCurveTo(-1, 19, 9, 9); g.moveTo(-16, -13); g.quadraticCurveTo(-10, -17, -4, -13); g.moveTo(5, -13); g.quadraticCurveTo(11, -17, 17, -13); g.stroke(); }
  else if (mood === 'sad') { oval(g, -10, -4, 5.5, 5.5, '#ffffff'); oval(g, 10, -4, 5.5, 5.5, '#ffffff'); oval(g, -10, -1, 2.4, 2.4, LINE, false); oval(g, 10, -1, 2.4, 2.4, LINE, false); g.beginPath(); g.moveTo(-18, -10); g.lineTo(-6, -15); g.moveTo(18, -10); g.lineTo(6, -15); g.moveTo(-7, 14); g.quadraticCurveTo(0, 8, 7, 14); g.stroke(); }
  else { oval(g, -9, -5, 5, 5, '#ffffff'); oval(g, 11, -5, 5, 5, '#ffffff'); oval(g, -12, -4, 2.2, 2.2, LINE, false); oval(g, 8, -4, 2.2, 2.2, LINE, false); g.beginPath(); g.moveTo(-5, 12); g.lineTo(5, 11); g.stroke(); }
  g.lineWidth = 3;
}
const ash = () => pic('ash', 130, 34, 65, 28, (g) => { g.beginPath(); g.moveTo(-62, 4); g.bezierCurveTo(-46, -8, -36, -26, 0, -24); g.bezierCurveTo(34, -26, 48, -8, 62, 4); g.closePath(); g.fillStyle = ASH; g.fill(); g.strokeStyle = ASHDARK; g.stroke(); g.fillStyle = ASHDARK; for (const [x, y] of [[-34, -6], [-12, -14], [16, -10], [36, -4], [2, -4]] as const) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } });
/** what is seen of him while he hides: his ears and brow */
const peek = () => pic('peek', 70, 50, 35, 44, (g) => { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 25, -6); g.lineTo(d * 23, -36); g.lineTo(d * 5, -23); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 20, -14); g.lineTo(d * 20, -27); g.lineTo(d * 11, -21); g.closePath(); g.fillStyle = HOT; g.fill(); } oval(g, 0, -2, 27, 21, FUR); g.beginPath(); g.moveTo(-15, -12); g.lineTo(-6, -11); g.moveTo(15, -12); g.lineTo(6, -11); g.stroke(); });
const popped = () => pic('popped', 124, 110, 62, 104, (g) => {
  g.beginPath(); g.moveTo(-24, 4); g.bezierCurveTo(-30, -36, -20, -48, 0, -48); g.bezierCurveTo(20, -48, 30, -36, 24, 4); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -16, 14, 18, '#d8cfc8', false);
  for (const d of [-1, 1]) { g.lineWidth = 16; g.strokeStyle = LINE; g.beginPath(); g.moveTo(d * 20, -34); g.quadraticCurveTo(d * 42, -34, d * 48, -56); g.stroke(); g.lineWidth = 10; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; oval(g, d * 49, -60, 9, 8, FUR); }
  g.translate(0, -62); head(g, 'hot', 'own');
});
/** half out of the ash, all eyes, looking to the right: may he have it? His paws on the edge */
const begs = () => pic('begs', 80, 104, 40, 98, (g) => { g.beginPath(); g.moveTo(-26, 4); g.bezierCurveTo(-30, -34, -20, -46, 0, -46); g.bezierCurveTo(20, -46, 30, -34, 26, 4); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 2, -18, 14, 18, '#d8cfc8', false); g.save(); g.translate(2, -56); head(g, 'wants', 'own'); g.restore(); oval(g, -15, -22, 8, 6, FUR); });
/** he sits, and looks over to the right: there (the arm that points is drawn over him) */
const shows = () => pic('shows', 104, 116, 52, 110, (g) => { g.beginPath(); g.moveTo(-32, 3); g.bezierCurveTo(-36, -34, -20, -52, 0, -52); g.bezierCurveTo(20, -52, 36, -34, 32, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -18, 15, 18, '#d8cfc8', false); g.save(); g.translate(3, -60); head(g, 'wants', 'own'); g.restore(); });
const putsOn = () => pic('puts', 100, 104, 50, 98, (g) => { g.beginPath(); g.moveTo(-34, 4); g.bezierCurveTo(-38, -40, -22, -52, 0, -52); g.bezierCurveTo(22, -52, 38, -40, 34, 4); g.closePath(); g.fillStyle = MUD; g.fill(); g.stroke(); oval(g, -14, -18, 9, 7, MUDDARK, false, 0.4); oval(g, 17, -30, 7, 5, MUDLIGHT, false); g.translate(0, -58); head(g, 'glad', 'coat'); });
/** him on his feet, on all fours, looking right: with the coat over his back, or without */
const walks = (coat: boolean) => pic(coat ? 'walks' : 'back', 134, 102, 62, 96, (g) => { for (const x of [-34, -16, 14, 30]) { g.fillStyle = FUR; g.beginPath(); g.roundRect(x - 7, -26, 14, 27, 6); g.fill(); g.stroke(); } oval(g, -4, -36, 44, 22, FUR); g.lineWidth = 9; g.strokeStyle = LINE; g.beginPath(); g.moveTo(-44, -40); g.quadraticCurveTo(-60, -56, -48, -72); g.stroke(); g.lineWidth = 5; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; if (coat) { g.beginPath(); g.moveTo(-44, -30); g.bezierCurveTo(-46, -66, 24, -66, 26, -34); g.bezierCurveTo(10, -24, -8, -34, -22, -24); g.bezierCurveTo(-30, -20, -36, -26, -44, -30); g.fillStyle = MUD; g.fill(); g.stroke(); } g.translate(36, -54); head(g, coat ? 'shy' : 'shy', 'own'); });
const sits = () => pic('shy', 104, 116, 52, 110, (g) => { g.beginPath(); g.moveTo(-32, 3); g.bezierCurveTo(-36, -34, -20, -52, 0, -52); g.bezierCurveTo(20, -52, 36, -34, 32, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -18, 15, 18, '#d8cfc8', false); g.save(); g.translate(0, -60); head(g, 'shy', 'own'); g.restore(); /* (a paw at his neck) */ g.lineWidth = 15; g.beginPath(); g.moveTo(22, -28); g.quadraticCurveTo(44, -34, 29, -50); g.stroke(); g.lineWidth = 9; g.strokeStyle = FUR; g.stroke(); });
/** he smiles, a paw on his heart, looking to the left */
const smiles = () => pic('smile', 104, 116, 52, 110, (g) => { g.beginPath(); g.moveTo(-32, 3); g.bezierCurveTo(-36, -34, -20, -52, 0, -52); g.bezierCurveTo(20, -52, 36, -34, 32, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -18, 15, 18, '#d8cfc8', false); g.save(); g.translate(0, -60); head(g, 'smile', 'own'); g.restore(); g.lineWidth = 15; g.beginPath(); g.moveTo(26, -32); g.quadraticCurveTo(30, -16, 5, -24); g.stroke(); g.lineWidth = 9; g.strokeStyle = FUR; g.stroke(); });
/** no mud: his ears hang, his two empty paws before him */
const sadly = () => pic('sad', 110, 116, 55, 110, (g) => { g.beginPath(); g.moveTo(-32, 3); g.bezierCurveTo(-36, -34, -20, -50, 0, -50); g.bezierCurveTo(20, -50, 36, -34, 32, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -16, 15, 17, '#d8cfc8', false); g.save(); g.translate(0, -54); head(g, 'sad', 'own'); g.restore(); for (const d of [-1, 1]) { g.lineWidth = 14; g.strokeStyle = LINE; g.beginPath(); g.moveTo(d * 26, -28); g.quadraticCurveTo(d * 30, -14, d * 13, -15); g.stroke(); g.lineWidth = 8; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; } });
/** the coat off him, held up by its hood: round ears, two short arms, it drips */
const coat = () => pic('coat', 60, 76, 30, 8, (g) => { for (const d of [-1, 1]) { oval(g, d * 15, 6, 7, 7, MUD); oval(g, d * 15, 6, 3.4, 3.6, MUDLIGHT, false); } g.beginPath(); g.moveTo(-13, 2); g.bezierCurveTo(-8, -5, 8, -5, 13, 2); g.lineTo(15, 20); g.lineTo(27, 34); g.lineTo(18, 41); g.lineTo(15, 36); g.lineTo(18, 60); g.quadraticCurveTo(0, 66, -18, 60); g.lineTo(-15, 36); g.lineTo(-18, 41); g.lineTo(-27, 34); g.lineTo(-15, 20); g.closePath(); g.fillStyle = MUD; g.fill(); g.stroke(); oval(g, -5, 30, 5, 4, MUDDARK, false); oval(g, 7, 46, 4, 3, MUDDARK, false); });
/** glad: his paws cupped before him, low: step on */
const cups = () => pic('cups', 116, 116, 58, 110, (g) => { g.beginPath(); g.moveTo(-32, 3); g.bezierCurveTo(-36, -34, -20, -50, 0, -50); g.bezierCurveTo(20, -50, 36, -34, 32, 3); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -18, 15, 17, '#d8cfc8', false); g.save(); g.translate(0, -58); head(g, 'smile', 'own'); g.restore(); for (const d of [-1, 1]) { g.lineWidth = 14; g.strokeStyle = LINE; g.beginPath(); g.moveTo(d * 27, -30); g.quadraticCurveTo(d * 36, -8, d * 9, -9); g.stroke(); g.lineWidth = 8; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; } oval(g, -10, -9, 11, 6, FUR); oval(g, 10, -9, 11, 6, FUR); });
/** up on his toes: `lifts`, his paws at the top of the picture (143 over his feet) */
const lifting = () => pic('lifting', 90, 156, 45, 152, (g) => { g.beginPath(); g.moveTo(-26, 2); g.bezierCurveTo(-30, -44, -20, -72, 0, -72); g.bezierCurveTo(20, -72, 30, -44, 26, 2); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); oval(g, 0, -30, 13, 24, '#d8cfc8', false); for (const d of [-1, 1]) { g.lineWidth = 15; g.strokeStyle = LINE; g.beginPath(); g.moveTo(d * 22, -58); g.bezierCurveTo(d * 40, -84, d * 36, -112, d * 13, -139); g.stroke(); g.lineWidth = 9; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; } oval(g, -12, -141, 12, 6, FUR); oval(g, 12, -141, 12, 6, FUR); g.translate(0, -82); g.scale(0.92, 0.92); head(g, 'smile', 'own'); });
/** he sleeps: 112 by 52, his flat back at the top of it (a big one is the same, larger) */
const asleep = () => pic('asleep', 176, 78, 88, 70, (g) => {
  g.lineWidth = 9; g.beginPath(); g.moveTo(-50, -10); g.quadraticCurveTo(-72, -6, -60, -26); g.stroke(); g.lineWidth = 5; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE;
  g.beginPath(); g.moveTo(-56, 2); g.bezierCurveTo(-62, -40, -52, -52, -34, -52); g.lineTo(30, -52); g.bezierCurveTo(52, -52, 60, -30, 54, 2); g.closePath(); g.fillStyle = MUD; g.fill(); g.stroke();
  g.fillStyle = MUDLIGHT; g.beginPath(); g.moveTo(-46, -47); g.lineTo(26, -47); g.lineTo(18, -41); g.lineTo(-40, -41); g.closePath(); g.fill();
  oval(g, -28, -20, 10, 7, MUDDARK, false, 0.3); oval(g, -4, -30, 7, 5, MUDDARK, false);
  for (const x of [-40, -14, 6]) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 4, 9, x + 8, 0); g.fillStyle = MUD; g.fill(); }
  oval(g, 10, -4, 15, 7, FUR); g.save(); g.translate(38, -20); g.scale(0.9, 0.9); head(g, 'glad', 'coat'); g.restore();
});
/** the small one who is too tired */
const flat = () => pic('flat', 140, 60, 70, 52, (g) => { oval(g, -8, -13, 50, 15, FUR); g.lineWidth = 8; g.beginPath(); g.moveTo(-54, -8); g.quadraticCurveTo(-68, -4, -62, 2); g.stroke(); g.lineWidth = 4; g.strokeStyle = FUR; g.stroke(); g.lineWidth = 3; g.strokeStyle = LINE; oval(g, 8, -3, 16, 6, FUR); g.translate(38, -17); g.scale(0.85, 0.85); head(g, 'tired', 'own'); });
const puddle = () => pic('mud', 160, 40, 80, 14, (g) => { oval(g, 0, 6, 76, 12, MUDDARK, false); oval(g, 0, 3, 72, 8, MUD, false); oval(g, -26, 1, 20, 2.6, MUDLIGHT, false); oval(g, 30, 4, 12, 2, MUDLIGHT, false); for (const x of [-50, 6, 52]) { g.beginPath(); g.arc(x, 1, 6, Math.PI, TAU); g.fillStyle = MUD; g.fill(); g.strokeStyle = MUDDARK; g.lineWidth = 1.5; g.stroke(); } });
const paw = () => pic('paw', 110, 170, 55, 20, (g) => { g.beginPath(); g.moveTo(-26, 150); g.lineTo(-30, 20); g.bezierCurveTo(-34, -16, 34, -16, 30, 20); g.lineTo(26, 150); g.closePath(); g.fillStyle = FUR; g.fill(); g.stroke(); for (const x of [-18, 0, 18]) oval(g, x, 0, 10, 12, FUR); oval(g, 0, 26, 14, 11, DARK, false); });
const blob = () => pic('blob', 60, 44, 30, 22, (g) => { g.beginPath(); g.moveTo(-26, 8); g.bezierCurveTo(-30, -20, 30, -20, 26, 8); g.bezierCurveTo(20, 18, 8, 10, 2, 18); g.bezierCurveTo(-6, 10, -18, 18, -26, 8); g.fillStyle = MUD; g.fill(); g.strokeStyle = MUDDARK; g.stroke(); });

/** (under the title card) every picture is made now */
export function warmCoat(): void { ash(); peek(); popped(); begs(); shows(); putsOn(); walks(true); walks(false); sits(); sadly(); smiles(); cups(); lifting(); coat(); asleep(); flat(); puddle(); paw(); blob(); catShadow(); }

export const drawPuddle = (ctx: G, q: PuddleRow): void => coatPainted() ? paintMud(ctx, q.x, q.y, q.w) : put(ctx, puddle(), q.x, q.y, q.w / 152, 1);
/** a hunter where he is, and what he does; `t` the game's time */
export function drawHunter(ctx: G, row: HunterRow, h: HunterRun, t: number, /** a wall stands at the end of him as he sleeps: no shade on it */ wall = false, /** where Pokey is */ px = -1e9, /** where he points when there is no mud */ mud: { way: 1 | -1; below: boolean } | null = null): void {
  if (coatPainted()) { paintHunter(ctx, row, h, t, wall, px, mud); return; }
  const z = size(row.who), far = Math.abs(h.x - row.x) > 1;
  const up = h.phase === 'up' ? 1 - (1 - Math.min(1, h.t / 0.12)) ** 2 : h.phase === 'sinks' ? 1 - Math.min(1, h.t / 0.25) : 0;
  if (h.phase === 'ash' || h.phase === 'shivers' || h.phase === 'sinks' || h.phase === 'up') {
    const s = h.phase === 'shivers' ? Math.sin(h.t * 62) * 3.2 : 0;
    if (up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(row.x - 110 * z, row.y - 170 * z, 220 * z, 170 * z - 6); ctx.clip(); put(ctx, popped(), row.x + h.way * 10 * up, row.y - 4 + (1 - up) * 92 * z, z, z * (1 + 0.03 * Math.sin(t * 18))); ctx.restore(); }
    else put(ctx, peek(), row.x + s, row.y - 8 * z + 2.5 * Math.sin(t * 2 + row.x) - (h.phase === 'shivers' ? 5 : 0), z, z);
    put(ctx, ash(), row.x + s * 0.5, row.y, z, z);
    return;
  }
  if (h.phase === 'begs') {
    const u = 1 - (1 - Math.min(1, h.t / 0.25)) ** 2, d = h.way, lean = 5 * u + 2 * Math.sin(t * 2.2);
    ctx.save(); ctx.beginPath(); ctx.rect(row.x - 130, row.y - 170, 260, 164); ctx.clip();
    put(ctx, begs(), row.x + d * lean, row.y - 6 + (1 - u) * 90, d, 1);
    // (the nearer one: a paw out as far as it goes, and it opens and shuts)
    if (h.first) { const w = 0.5 + 0.5 * Math.sin(t * 5), x1 = row.x + d * (30 + 46 * u + 7 * w), y1 = row.y - 50 + (1 - u) * 90 - 3 * w; arm(ctx, row.x + d * (lean + 18), row.y - 36 + (1 - u) * 90, x1, y1, 16); for (const k of [-1, 0, 1]) oval(ctx, x1 + d * (7 + 3 * w), y1 + k * (4 + 3 * w), 5, 4, FUR); oval(ctx, x1, y1, 9, 8, FUR); }
    ctx.restore(); put(ctx, ash(), row.x, row.y, z, z); return;
  }
  if (!far) put(ctx, ash(), row.x, row.y, z * 1.15, z * 0.5);
  // (up on his ledge he fishes it up over the edge first)
  if (h.phase === 'puts' && row.tail && h.t < 0.4) { const u = 1 - h.t / 0.4; reaches(ctx, h.x, row.y, row.tail, t, 40 + 60 * u, true); put(ctx, sits(), h.x, row.y, z, z); return; }
  if (h.phase === 'puts') { const u = Math.min(1, h.t / COAT.puts); put(ctx, putsOn(), h.x, row.y, z * (1 + 0.05 * Math.sin(u * Math.PI * 4)), z * (u < 0.7 ? 1 : 1 - 0.35 * ((u - 0.7) / 0.3))); return; }
  if (h.phase === 'looks') { put(ctx, putsOn(), h.x, row.y, z, z); return; }
  if (h.phase === 'follows') { const goes = Math.abs(px - h.x) > COAT.heels + 4; put(ctx, walks(false), h.x, row.y - (goes ? Math.abs(Math.sin(t * 12)) * 5 : 0), (px > h.x ? 1 : -1) * z * 0.95, z * 0.95); return; }
  if (h.phase === 'brings' || h.phase === 'comes') { put(ctx, walks(h.phase === 'brings'), h.x, row.y - Math.abs(Math.sin(t * 9)) * 3, h.way * z * 0.95, z * 0.95); return; }
  if (h.phase === 'offers') { const side = h.glad >= 0 && h.glad < COAT.over ? 1 : px < h.x ? 1 : -1; put(ctx, h.glad >= 0 && h.glad < COAT.over ? smiles() : cups(), h.x, row.y, side * z, z * (1 + 0.012 * Math.sin(t * 3))); return; }
  if (h.phase === 'lifts') { const u = Math.max(0, Math.min(1, (h.t - HELP.on) / (HELP.up - HELP.on))), k = u * u * (3 - 2 * u); if (k < 0.12) put(ctx, cups(), h.x, row.y, z, z); else put(ctx, lifting(), h.x, row.y, z * (1.06 - 0.06 * k), z * (0.62 + 0.38 * k)); return; }
  if (h.phase === 'trots') { put(ctx, walks(true), h.x, row.y - Math.abs(Math.sin(t * 13)) * 5, h.way * 0.7, 0.7); return; }
  if (h.phase === 'shy') {
    if (row.tail && !mud) reaches(ctx, h.x, row.y, row.tail, t, h.sad > 0.25 ? 58 : 74 + 5 * Math.sin(t * 2.3));
    // (he scratches; he looks over to where Pokey is, and away again when Pokey is close)
    const side = px < h.x ? 1 : -1;
    // (his small one has a coat, from Pokey's own hand: over to him, then to Pokey)
    if (h.glad >= 0) { const to = h.glad < COAT.over ? row.gives! : px; put(ctx, smiles(), h.x, row.y, (to < h.x ? 1 : -1) * z, z * (1 + 0.012 * Math.sin(t * 3))); }
    else if (h.sad > COAT.points && mud) points(ctx, h.x, row.y, z, row.tail ? { way: mud.way, below: true } : mud, !row.tail, h.sad - COAT.points, t);
    else if (h.sad > 0.25) put(ctx, sadly(), h.x, row.y, z, z * (1 - 0.03 * Math.min(1, (h.sad - 0.25) * 4)));
    else put(ctx, sits(), h.x, row.y, side * z, z * (1 + 0.012 * Math.sin(t * 13) * (Math.sin(t * 1.3 + row.x) > 0.2 ? 1 : 0)));
    return;
  }
  if (row.tail) drawTail(ctx, row.tail, row.y, h.x, Math.min(1, h.t / HELP.tail), t);
  const bed = bedOf(row, h); sleeper(ctx, h.x, row.y - bed.lift, row.who, t, row.left, wall, bed, !!row.tail);
}
const catShadow = () => { const q = asleep(); return shadowOf('asleep', q.c, q.w, 28, 14, 72); };
/** who sleeps in a coat; the top of his back is where Pokey stands, so only his belly breathes */
function sleeper(ctx: G, x: number, y: number, who: HunterKind, t: number, left = false, wall = false, W: { w: number; h: number; lift?: number } = HUNTER[who], /** his floor ends behind him */ edge = false): void {
  // (his shade on the ground is he himself, round ears and all)
  const d = left ? -1 : 1, q = asleep(), dark = catShadow(), sx = (W.w / 112) * 1.18;
  if (!W.lift) { ctx.save(); if (wall || edge) { ctx.beginPath(); ctx.rect(edge ? x - W.w / 2 - 2 : x - 300, y - 10, edge ? 400 : 300 + W.w / 2 + 2, 60); ctx.clip(); } ctx.translate(x, y); ctx.scale(d * sx, 1); ctx.drawImage(dark, -q.ox, -4, q.w, who === 'big' ? 32 : 25); ctx.restore(); }
  put(ctx, asleep(), x, y, d * (W.w / 112) * (1 + 0.012 * Math.sin(t * 1.9)), W.h / 52);
  const a = ctx.globalAlpha; ctx.strokeStyle = '#6a6a74'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
  for (let k = 0; k < 2; k++) { const u = (t * 0.45 + k / 2 + x * 0.001) % 1, s = 5 + 6 * u, zx = x + d * W.w * 0.42 - (left ? 10 : 0) + 10 * u + 5 * Math.sin(u * 6), zy = y - W.h - 4 - 34 * u; ctx.globalAlpha = a * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(zx + s, zy); ctx.lineTo(zx, zy + s); ctx.lineTo(zx + s, zy + s); ctx.stroke(); }
  ctx.globalAlpha = a;
}
/** one long tail, over the edge and down before the wall: `u` of it is out */
function drawTail(ctx: G, l: { x: number; bottom: number }, y: number, from: number, u: number, t: number): void {
  const end = y - 24 + (l.bottom + 6 - y + 24) * (1 - (1 - u) ** 2);
  const line = () => { ctx.beginPath(); ctx.moveTo(from - 60, y - 26); ctx.quadraticCurveTo(l.x, y - 44, l.x, y - 6); for (let q = y - 6; q < end; q += 12) ctx.lineTo(l.x + 2.5 * Math.sin(q * 0.05 + t * 1.4), q); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = LINE; ctx.lineWidth = 17; line(); ctx.stroke(); ctx.strokeStyle = FUR; ctx.lineWidth = 11; ctx.stroke();
  ctx.strokeStyle = DARK; ctx.lineWidth = 4; for (let q = y + 14; q < end - 8; q += 26) { ctx.beginPath(); ctx.moveTo(l.x - 5, q); ctx.lineTo(l.x + 5, q + 2); ctx.stroke(); }
  ctx.restore();
}
/** an arm, `w` wide */
function arm(ctx: G, x0: number, y0: number, x1: number, y1: number, w: number, bend = y0 + 4): void { ctx.lineCap = 'round'; ctx.strokeStyle = LINE; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, bend, x1, y1); ctx.stroke(); ctx.strokeStyle = FUR; ctx.lineWidth = w - 6; ctx.stroke(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; }
/** he has no mud, and stands there: over there is some. He looks that way and points, a finger out, twice, and rests a moment; down if it lies below; `over`: Pokey stands beside him, so it goes over Pokey's head */
function points(ctx: G, x: number, y: number, z: number, mud: { way: 1 | -1; below: boolean }, over: boolean, s: number, t: number): void {
  const d = mud.way, u = 1 - (1 - Math.min(1, s / 0.3)) ** 2, c = t % 1.6, jab = c < 1 ? Math.abs(Math.sin(c * TAU)) : 0, len = (44 + 12 * jab) * u, a = mud.below ? (over ? 0.95 : 0.5) : 0.05, ux = Math.cos(a) * d, uy = Math.sin(a), x0 = x + d * 20 * z, y0 = y - 36 * z, x1 = over ? x0 + d * (len + 4) * z : x0 + ux * len * z, y1 = over ? y0 - (28 - (mud.below ? 6 * jab : 0)) * u * z : y0 + uy * len * z;
  put(ctx, shows(), x, y, d * z, z * (1 + 0.01 * Math.sin(t * 3))); arm(ctx, x0, y0, x1, y1, 14 * z, over ? y1 - 5 * z : undefined);
  ctx.lineWidth = 9 * z; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + ux * 15 * z, y1 + uy * 15 * z); ctx.stroke(); ctx.strokeStyle = FUR; ctx.lineWidth = 5 * z; ctx.stroke(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; oval(ctx, x1, y1, 9 * z, 8 * z, FUR);
}
/** he sits up there and lets one paw hang down over the edge */
function reaches(ctx: G, x: number, y: number, l: { x: number; bottom: number }, t: number, down: number, has = false): void {
  const px = l.x + 4 + 3 * Math.sin(t * 1.7), py = y + down;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = LINE; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(x - 34, y - 46); ctx.quadraticCurveTo(l.x, y - 40, px, py); ctx.stroke(); ctx.strokeStyle = FUR; ctx.lineWidth = 14; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = LINE; oval(ctx, px, py + 4, 13, 11, FUR); if (has) put(ctx, coat(), px, py + 24, 0.9, 0.9); ctx.restore();
}
export function drawTired(ctx: G, x: number, y: number, given: boolean, t: number): void { if (coatPainted()) { if (given) paintSleeper(ctx, x, y, 'small', t); else paintTired(ctx, x, y, t); return; } if (given) sleeper(ctx, x, y, 'small', t); else put(ctx, flat(), x, y, 1, 1 + 0.05 * Math.sin(t * 5)); }

const RIM = [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5], [-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]] as const;
/** him in his coat: thick mud on his body, thin on his head (his face stays his), and it drips */
export function drawCoated(ctx: G, p: PlayerState, t: number): boolean {
  // (a thin light line round him: in front of a cat in the same mud he was not to be found (DIRECT-65, 12-29))
  if (coatPainted()) {
    let own: HTMLCanvasElement | null = null; const x = p.x + (p.grounded ? p.drawDx ?? 0 : 0) - OWN.x, y = p.y - OWN.y;
    if (drawPaintedHim(ctx, { ...p, noShadow: true }, t, (g) => { own = g.canvas; g.fillStyle = '#f3e2c0'; g.fillRect(-OWN.x, -OWN.y, OWN.w, OWN.h); }) && own) for (const [dx, dy] of RIM) ctx.drawImage(own, x + dx, y + dy, OWN.w, OWN.h);
  }
  const did = drawPaintedHim(ctx, p, t, (g) => {
    const c = '122,82,51', head = p.ducking ? -44 : -62; if (coatPainted()) { mudOver(g, head); return; } const w = g.createLinearGradient(0, head - 12, 0, head + 10); w.addColorStop(0, `rgba(${c},0.3)`); w.addColorStop(1, `rgba(${c},0.8)`);
    g.fillStyle = p.isDoubleJumping ? `rgba(${c},0.62)` : w; g.fillRect(-100, -160, 200, 176);
    g.globalAlpha = 0.5; g.fillStyle = MUDDARK;
    for (const [x, y, q] of [[-14, -52, 7], [12, -46, 6], [-6, -38, 8], [16, -26, 5], [-18, -18, 6], [4, -10, 5]] as const) { g.beginPath(); g.ellipse(x, y, q, q * 0.7, 0.4, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  });
  if (did) { ctx.fillStyle = MUD; for (let k = 0; k < 3; k++) { const u = (t * 1.1 + k / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(p.x + (k - 1) * 17, p.y - 34 + 34 * u * u, 3, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  return did;
}
/** he holds his coat out to somebody on his `to` side; `u` 0..1: it comes nearer */
export function drawHoldsOut(ctx: G, p: PlayerState, to: 1 | -1, u: number, t: number, /** to somebody over him: up over his head */ high = false): boolean {
  if (!drawStoryHim(ctx, { ...p, facing: to }, 'talk_a')) return false;
  const k = Math.max(0, Math.min(1, u));
  const cx = p.x + (p.drawDx ?? 0) + to * (high ? 40 - 34 * k : 40 + 12 * k), cy = p.y - 60 - (high ? 38 * k : 0), ky = 0.9 * (1 + 0.03 * Math.sin(t * 7)); if (coatPainted()) paintCoat(ctx, cx, cy, 0.9, ky); else put(ctx, coat(), cx, cy, 0.9, ky);
  return true;
}
/** where his seat is in each picture of the somersault, from the middle he turns about, which way it sits there, and how big (curled up he fills less of them) */
const SEAT: Record<string, readonly [number, number, number, number]> = { rise_fast: [0, 15, 0, 1], tuck: [-5, 11, 0.1, 0.8], tumble: [-10, -10, 2.1, 0.8], flip_inv: [-5, -14, 3.0, 0.78], fall_a: [0, 15, 0, 1] };
let hpWas = 0, hurtAt = -9;
/** (a gray stand-in) bare, once he has had a coat: big white shorts with spots */
export function drawShorts(ctx: G, p: PlayerState, t: number, still = false): void {
  if (p.hanging || p.isVineSwinging || p.swim || ((p.climbing || p.isDoubleJumping) && !coatPainted())) return;
  // (up the tail he hangs there for all to see (DIRECT-65, 12-29): they ride on his hips and go with each pull)
  if (p.climbing && !p.grounded) { const k = Math.sin(p.y * 0.13); ctx.save(); ctx.translate(p.x + p.facing * (1 + 1.5 * k), p.y - 31 + 1.5 * Math.abs(k)); ctx.scale(p.facing, 1); ctx.rotate(-0.06 + 0.07 * k); paintShorts(ctx, 1); ctx.restore(); return; }
  // (a bump throws him on his back for that moment (heroStandard.ts hurt_c): so are they)
  if (p.hp < hpWas) hurtAt = t; hpWas = p.hp;
  if (coatPainted() && !p.grounded && t >= hurtAt && t - hurtAt < HURT_TIME) { ctx.save(); ctx.translate(p.x + p.facing * 9, p.y - 22); ctx.scale(p.facing * 0.85, 0.85); ctx.rotate(-1.3); paintShorts(ctx, 1); ctx.restore(); return; }
  // (and through the somersault: on each of its pictures where his seat is, turned as the picture is (heroStandard.ts stdFlip))
  if (p.isDoubleJumping && !p.grounded) {
    const f = flipPose(p.somersaultAngle), q = stdFlip(f.angle, f.u), [hx, hy, r, k] = SEAT[q.name] ?? SEAT.fall_a;
    ctx.save(); ctx.translate(p.x, p.y - 43); ctx.scale(p.facing, 1); ctx.rotate(q.rot); ctx.translate(hx, hy); ctx.rotate(r); ctx.scale(k, k); paintShorts(ctx, 1); ctx.restore(); return;
  }
  const run = still ? 0 : p.grounded ? Math.min(1, Math.abs(p.vx) / 200) : 0.4, y = p.y - 27 - run * 5, flap = Math.sin(t * 20) * 2.5 * run;
  ctx.save(); ctx.translate(p.x + (p.grounded ? p.drawDx ?? 0 : 0), y); ctx.scale(p.facing, 1); ctx.rotate(run * 0.08); if (coatPainted()) { paintShorts(ctx, flap); ctx.restore(); return; }
  ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(17, -8); ctx.lineTo(23 + flap, 15); ctx.lineTo(4, 15); ctx.lineTo(0, 5); ctx.lineTo(-5, 15); ctx.lineTo(-24 - flap, 14); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = LINE; ctx.stroke();
  ctx.fillStyle = '#d8574a'; for (const [x, q] of [[-13, 1], [-2, -3], [11, 0], [15, 9], [-16, 10]] as const) { ctx.beginPath(); ctx.arc(x, q, 2.7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** the paw at the end, `r.paw` s in: up from under the ground behind him, over his head, plop, and down again */
export function drawPaw(ctx: G, x: number, y: number, s: number): void {
  if (s < 0 || s > COAT.paw) return;
  const u = s < COAT.plop ? 1 - (1 - s / COAT.plop) ** 2 : 1 - ((s - COAT.plop) / (COAT.paw - COAT.plop)) ** 2, tip = y + 20 - 150 * u;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 140, y - 300, 280, 300); ctx.clip();
  if (coatPainted()) paintPaw(ctx, x - 26, tip, s < COAT.plop); else put(ctx, paw(), x - 26, tip, 1.15, 1.15);
  if (s < COAT.plop && !coatPainted()) put(ctx, blob(), x - 14, tip - 16, 1, 1);
  ctx.restore();
}
/** mud thrown up: `s` s since, from (x, y) */
export function drawSplat(ctx: G, x: number, y: number, s: number): void {
  if (s > 0.55) return;
  ctx.fillStyle = MUD; for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.12 + 0.76 * (k / 8)), v = 120 + 60 * ((k * 7) % 3); ctx.beginPath(); ctx.arc(x + Math.cos(a) * v * s, y + Math.sin(a) * v * 1.5 * s + 420 * s * s, 5 - 5 * s, 0, TAU); ctx.fill(); }
}
