/**
 * swoopSleepers — WHO SLEEPS ON THE TREETOPS, in paint (8-6; ENG-SWIM's drawSleeper, ART-W6's pictures): World 1's own squirrels put to sleep, mother and small ones, a leaf for a blanket, by moonlight
 * (reference/art/w8-sleepers/family.py on t-art-w6). The gray stand-ins are drawn until the picture is in.
 */
import AT from '../assets/w8/sleepers.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/sleepers.webp', import.meta.url).href, PARTS = AT.parts as unknown as Record<string, readonly [number, number, number, number]>, HI = AT.hi;
let pic: HTMLImageElement | null = null, asked = false;
export function sleepersReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** his place in the family: a small one, which way he looks, no blanket (the smallest one, who gets the leaf: swoop.ts Crest.small) */
export interface Kin { kid: boolean; face: 1 | -1; bare: boolean }
interface Lying { x: number; crown: number; dip: number }
const kin = new WeakMap<object, Kin>();
/** which way the smallest one looks */
let bareFace: 1 | -1 = 1;
/** families, told once: who lies together looks at its middle, a mother and her small ones by turns */
export function kinOf(q: Lying, all: readonly Lying[], /** where the smallest lies (x) */ small = NaN): Kin {
  const had = kin.get(q); if (had) return had;
  const sib = all.filter((o) => o.crown === q.crown && o.dip === q.dip).sort((a, b) => a.x - b.x);
  let from = 0; const fams: Lying[][] = []; sib.forEach((o, i) => { if (i === sib.length - 1 || sib[i + 1].x - o.x > 90) { fams.push(sib.slice(from, i + 1)); from = i + 1; } });
  fams.forEach((f, k) => { const mid = (f[0].x + f[f.length - 1].x) / 2; f.forEach((o, i) => { const kid = i % 2 === (k + (f.length > 2 ? 1 : 0)) % 2 ? f.length === 1 : true; kin.set(o, { kid, face: o.x < mid || (o.x === mid && k % 2 === 0) ? 1 : -1, bare: false }); }); });
  for (const o of sib) if (o.dip < 0 && Math.abs(o.x - small) < 1) { const k = Object.assign(kin.get(o)!, { bare: true, kid: true }); bareFace = k.face; }
  return kin.get(q)!;
}
/** A LITTLE TOO HARD beside him, and he opens one eye: his head comes up, he looks so long, and sinks back (s) */
export const PEEK = { up: 0.22, stays: 0.75, down: 0.45 } as const;
/** how far up he is, `since` seconds after it: 0 asleep, 1 looking */
export function peekAt(since: number): number {
  if (!(since >= 0)) return 0;
  const soft = (u: number) => u * u * (3 - 2 * u), on = since - PEEK.up - PEEK.stays;
  return since < PEEK.up ? soft(since / PEEK.up) : on < 0 ? 1 : on < PEEK.down ? soft(1 - on / PEEK.down) : 0;
}
/** feet at (x, y); the rest as drawSleeper's (swoopArt.ts). The whole of him, tail and all, stands over the place he takes: no tail lies over a free bed */
export function paintSleeper(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, woke: number, shove: number, at: number, /** 0 to 1 (peekAt) */ peeks: number, sat: number, k: Kin): void {
  const awake = woke >= 0, br = awake ? 0 : Math.sin(t * 1.7 + x * 0.05), up = awake ? Math.min(1, woke / 0.12) : 0, push = shove > 0 && shove < 0.3 ? Math.sin((shove / 0.3) * Math.PI) : 0, d = Math.sign(at - x) || 1;
  const who = k.kid ? 'kid' : 'mum', [sx, sy, w, h] = PARTS[`${who}-${awake ? 'awake' : peeks > 0.4 ? 'peek' : 'asleep'}`], W = w / HI, H = h / HI;
  ctx.save(); ctx.translate(x + d * 16 * push, y + 6); ctx.scale(awake ? d : k.face, 1);
  ctx.save(); ctx.rotate(awake ? 0 : 0.05 + 0.012 * br); ctx.scale(1.04 + 0.018 * br - 0.04 * up + 0.2 * sat, 0.95 - 0.028 * br + 0.09 * up + 0.08 * push - 0.3 * sat);
  ctx.drawImage(pic!, sx, sy, w, h, -W / 2, -H, W, H); ctx.restore();
  if (!k.bare) { const [lx, ly, lw, lh] = PARTS.leaf, s = k.kid ? 0.74 : 0.98; ctx.translate(awake ? 4 : W * 0.13, awake ? -4 : -H * 0.2 - 1.2 * br); ctx.rotate(awake ? 0.12 : 0.34); ctx.scale(s, awake ? s * 0.55 : s); ctx.drawImage(pic!, lx, ly, lw, lh, -lw / HI / 2, -lh / HI / 2, lw / HI, lh / HI); }
  ctx.restore();
}
/** only his head over the rim of a hollow, `low` px of him under it (swoopBreath.ts); `br` -1 to 1: his breath */
export function paintHead(ctx: CanvasRenderingContext2D, x: number, y: number, kid: boolean, face: 1 | -1, br: number): void {
  const [sx, sy, w, h] = PARTS[kid ? 'kid-asleep' : 'mum-asleep'], W = w / HI, H = h / HI;
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1 + 0.03 * br); ctx.drawImage(pic!, sx, sy, w, h, -W / 2, -H * 0.5, W, H); ctx.restore();
}
/** THE GREAT LEAF, LAID OVER THE SMALLEST ONE (feet at (x, y)): a blanket like everybody's, only fresh and bright. Drawn at the little one's own scale (swoopEnds.ts) */
export function paintFresh(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const [, , w, h] = PARTS['kid-asleep'], W = w / HI, H = h / HI, br = Math.sin(t * 1.7 + x * 0.05), [lx, ly, lw, lh] = PARTS.fresh, s = 0.92;
  ctx.save(); ctx.translate(x, y + 6); ctx.scale(bareFace, 1); ctx.translate(W * 0.13, -H * 0.22 - 1.2 * br); ctx.rotate(0.34); ctx.scale(s, s); ctx.drawImage(pic!, lx, ly, lw, lh, -lw / HI / 2, -lh / HI / 2, lw / HI, lh / HI); ctx.restore();
}
