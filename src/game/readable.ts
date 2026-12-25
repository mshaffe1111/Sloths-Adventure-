/**
 * readable — one colour language for what is on the stage, so nothing you can use hides in the foliage and nothing that can hurt you looks like scenery.
 *
 *   gold  rim  = yours to take or use (flowers, leaves, hearts, power-ups, cages, relics, checkpoints, mushrooms, the sanctuary door)
 *   ember rim  = it can hurt you (every walking, flying and crawling animal)
 *   nothing    = scenery
 *
 * Each rim sits on a soft dark pool, so the same gold or ember reads on a bright backdrop (a pale sky, a sunlit leaf) and on a dark one
 * (the Hollow, the Ember Marsh). The pool deepens with how light the world's backdrop is; the numbers come from the readability audit
 * (tools: render every object with and without itself and measure the gap to what is around it).
 */

/** how light each world's backdrop is behind the action, CIELAB L* (measured over all 90 stages); index 0 is World 1 */
export const BACKDROP_L = [72, 74, 40, 72, 64, 52, 73, 54, 50, 36];

export type AuraKind = 'take' | 'danger';

const RIM: Record<AuraKind, string> = { take: '255,240,170', danger: '255,70,50' };
const POOL: Record<AuraKind, string> = { take: '10,24,16', danger: '34,6,8' };

const pics = new Map<string, HTMLCanvasElement>();

function make(key: string, paint: (g: CanvasRenderingContext2D, n: number) => void): HTMLCanvasElement {
  let cv = pics.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = 96;
  const g = cv.getContext('2d');
  if (g) paint(g, 96);
  pics.set(key, cv);
  return cv;
}

/** a soft dark pool: dense in the middle, fading to nothing at the edge */
function poolPic(kind: AuraKind): HTMLCanvasElement {
  return make(`pool|${kind}`, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    gr.addColorStop(0, `rgba(${POOL[kind]},1)`);
    gr.addColorStop(0.55, `rgba(${POOL[kind]},0.7)`);
    gr.addColorStop(1, `rgba(${POOL[kind]},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, n, n);
  });
}

/** a glowing ring: clear in the middle, brightest about two thirds of the way out, clear again at the edge */
function ringPic(kind: AuraKind): HTMLCanvasElement {
  return make(`ring|${kind}`, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, n * 0.18, n / 2, n / 2, n / 2);
    gr.addColorStop(0, `rgba(${RIM[kind]},0)`);
    gr.addColorStop(0.5, `rgba(${RIM[kind]},1)`);
    gr.addColorStop(0.76, `rgba(${RIM[kind]},0.55)`);
    gr.addColorStop(1, `rgba(${RIM[kind]},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, n, n);
  });
}

/** one soft light, whole in the middle and gone by its edge: 'yours to take' round a thing that is no blob, a flag on its pole. The ring lay half beside it, with
 *  the picture's own dark in its middle, and whatever stood over an end of it bit a piece out (the lead, 12-23: a broken plate) */
export function drawSoftAura(ctx: CanvasRenderingContext2D, rx: number, ry: number, time: number, phase = 0): void {
  const pic = make('soft|take', (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    for (const [at, a] of [[0, 0.62], [0.3, 0.5], [0.6, 0.22], [0.82, 0.06], [1, 0]] as const) gr.addColorStop(at, `rgba(${RIM.take},${a})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, n, n);
  });
  const prev = ctx.globalAlpha, q0 = ctx.imageSmoothingQuality;
  // (one smooth light, enlarged: plain. The finest filter took 7 of 41 ms at 6-2's door: ENG-STEPFOOT, 12-23)
  ctx.imageSmoothingQuality = 'low';
  ctx.globalAlpha = prev * (0.8 + 0.2 * (0.5 + 0.5 * Math.sin(time * 3.1 + phase)));
  ctx.drawImage(pic, -rx, -ry, rx * 2, ry * 2);
  ctx.globalAlpha = prev;
  ctx.imageSmoothingQuality = q0;
}

/** how deep the dark pool should be on this world: a light backdrop needs more of it, a dark one barely any */
export function poolDepth(world: number): number {
  const L = BACKDROP_L[Math.max(0, Math.min(BACKDROP_L.length - 1, world - 1))];
  const t = Math.max(0, Math.min(1, (L - 34) / 42));
  return 0.2 + 0.34 * t;
}

/** the worlds whose unlit flag, and whose door, stand in one soft light and no ring (World 5's lace flag asks for its own: w5Play.ts) */
const FLAG_SOFT: Readonly<Record<number, true>> = { 6: true, 8: true /* (8-5's night: the hard gold rings were the brightest thing in it; the lead, 12-25) [ENG-W5F] */ };
/** an unlit flag's light, centred on it: the gold rim, or in a world of FLAG_SOFT the one soft light, `k` of it (its hour's: skyHours.ts `flag`) */
export function drawFlagAura(ctx: CanvasRenderingContext2D, world: number, time: number, phase: number, k: number): void {
  if (!FLAG_SOFT[world]) return drawAura(ctx, 'take', world, 30, 40, time, phase, 1, false);
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * k;
  drawSoftAura(ctx, 58, 76, time, phase);
  ctx.globalAlpha = was;
}

/** a level's door's light, centred on it: the tall rim on its pool, or in a world of FLAG_SOFT one soft light that reaches out past its posts (the rim stood out beside them as two
 *  hard halves of an oval, 6-6: the lead, 12-23); `k`: how strong (locked, less) */
export function drawGateAura(ctx: CanvasRenderingContext2D, world: number, time: number, k: number): void {
  if (!FLAG_SOFT[world]) return drawAura(ctx, 'take', world, 64, 84, time, 0, k);
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * k;
  drawSoftAura(ctx, 150, 158, time);
  ctx.globalAlpha = was;
}

/** the aura's rim picture is drawn this many times the half-size it is given, each way (drawAura; a camera frame reads its reach) */
export const AURA_RING = 1.5;

/**
 * The aura behind something, centred on (0,0) of the current transform. `rx`/`ry` are the object's half-size; the pool reaches about 1.5x that
 * and the rim sits at about 1.15x. `strength` scales both (1 = the standard look).
 */
export function drawAura(
  ctx: CanvasRenderingContext2D,
  kind: AuraKind,
  world: number,
  rx: number,
  ry: number,
  time: number,
  phase = 0,
  strength = 1,
  /** false: the gold rim alone, no dark pool under it (a checkpoint flag: the pool read as a black hole on a bright sky, the lead 11-14) */
  pool = true
) {
  const pulse = 0.5 + 0.5 * Math.sin(time * (kind === 'take' ? 3.1 : 2.2) + phase);
  const prev = ctx.globalAlpha;
  const ring = ringPic(kind);
  if (pool) {
    ctx.globalAlpha = prev * Math.min(1, poolDepth(world) * strength * (kind === 'take' ? 1.35 : 1));
    ctx.drawImage(poolPic(kind), -rx * 1.65, -ry * 1.65, rx * 3.3, ry * 3.3);
  }
  ctx.globalAlpha = prev * Math.min(1, (kind === 'take' ? 1 : 0.62) * strength * (0.82 + 0.18 * pulse));
  ctx.drawImage(ring, -rx * AURA_RING, -ry * AURA_RING, rx * 2 * AURA_RING, ry * 2 * AURA_RING);
  ctx.globalAlpha = prev;
}
