/**
 * stoneBirdArt: World 7's small stone bird, drawn by code (7-2's outside; plan: reference/qa-reports/DIRECT-72/OUTSIDE.md on t-direct-52).
 * It sleeps on a petal. He lands near: one eye opens, its head comes up, grit falls. A breath later it flies off, the petal in its feet.
 * Later it sits on the wall and looks down at him.
 *
 * Units: the game's pixels; (0, 0) is the middle of its feet, y down. It faces right; dir -1 turns it. Its parts are drawn once into small
 * canvases, so a bird costs 3 to 7 drawImage calls a frame. Pictures only: nothing here moves it or knows him.
 */
export type StoneBirdPose = 'asleep' | 'wakes' | 'flies' | 'sits';
/** its size on the ground (px): asleep a little over his head's height (he is 89 tall), awake its head comes up; wing tip to wing tip */
export const STONE_BIRD = { w: 62, asleep: 48, awake: 56, span: 75, wake: 0.55, beat: 0.36 } as const;

const INK = '#17191a', BASE = '#969a92', DARK = '#6b706d', DEEP = '#4d5253', LIGHT = '#bfc2b6', MOSS = '#7f9a35', MOSS_LIT = '#adc255';
/** its drawing's own units to the game's pixels */
const K = 0.72;
const Q = 2.2; // (baked at three times its size in the game: sharp on every phone)
type Part = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number };
const parts = new Map<string, Part>();
type C = CanvasRenderingContext2D;

function bake(name: string, x: number, y: number, w: number, h: number, draw: (g: C) => void): Part {
  const had = parts.get(name);
  if (had) return had;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * Q);
  c.height = Math.ceil(h * Q);
  const g = c.getContext('2d')!;
  g.scale(Q, Q);
  g.translate(-x, -y);
  g.lineJoin = g.lineCap = 'round';
  draw(g);
  const p = { c, x, y, w, h };
  parts.set(name, p);
  return p;
}
const put = (ctx: C, p: Part) => ctx.drawImage(p.c, p.x, p.y, p.w, p.h);
const line = (g: C, d: string, w: number, col: string) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.stroke(new Path2D(d));
};
/** a carved piece of stone: its own colour, the light from above, the shade under it, whatever is cut into it, then its ink edge */
function stone(g: C, d: string, o: { base?: string; shade?: string; lit?: string; more?: () => void; ink?: number }) {
  const p = new Path2D(d);
  g.save();
  g.clip(p);
  g.fillStyle = o.base ?? BASE;
  g.fillRect(-80, -90, 160, 140);
  g.fillStyle = DARK;
  if (o.shade) g.fill(new Path2D(o.shade));
  g.fillStyle = LIGHT;
  if (o.lit) g.fill(new Path2D(o.lit));
  o.more?.();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = o.ink ?? 2.6;
  g.stroke(p);
}
/** grain: a few small flecks in the stone */
function flecks(g: C, at: ReadonlyArray<readonly [number, number, number]>) {
  for (const [x, y, r] of at) {
    g.fillStyle = r > 0 ? 'rgba(60, 64, 64, 0.45)' : 'rgba(214, 216, 204, 0.6)';
    g.beginPath();
    g.ellipse(x, y, Math.abs(r) * 1.4, Math.abs(r), 0.4, 0, 7);
    g.fill();
  }
}

const tail = () =>
  bake('tail', -52, -34, 34, 36, (g) => {
    stone(g, 'M-22 -27 L-44 -27 L-49 -21 L-46 -17 L-48 -12 L-42 -7 L-20 -6 Z', {
      shade: 'M-54 -15 L-16 -17 L-16 0 L-54 0 Z',
      lit: 'M-50 -30 L-20 -30 L-20 -25 L-44 -24.5 Z',
      more: () => line(g, 'M-46 -17 L-24 -18 M-43 -22 L-38 -22 M-42 -12 L-37 -12.4', 1.5, INK),
    });
  });
const body = () =>
  bake('body', -36, -46, 68, 50, (g) => {
    stone(g, 'M-30 -16 C-28 -31 -14 -40 3 -40 C18 -40 28 -30 28 -18 C28 -8 23 -1 13 0 L-13 0 C-24 -1 -31 -7 -30 -16 Z', {
      shade: 'M-34 -11 C-18 -5 6 -4 17 -11 C24 -16 26 -24 25 -32 L40 -30 L40 8 L-40 8 Z',
      lit: 'M-26 -26 C-18 -38 -4 -41 8 -39 C0 -36 -12 -33 -22 -20 Z',
      more: () => {
        // (its breast: rows of cut feathers)
        line(g, 'M9 -9 q3.4 4 6.8 0 M15.8 -9 q3.4 4 6.8 0 M12.5 -15 q3.4 4 6.8 0 M19.3 -15 q3.4 4 6.8 0 M16 -21 q3.4 4 6.8 0', 1.4, 'rgba(23, 25, 26, 0.75)');
        line(g, 'M-11 -39 L-7 -35 L-9 -32.5 M-24 -10 L-19 -8.5 L-17 -10.5 L-12 -5.5 M26 -12 L22.5 -12.6 L21 -10', 1.3, 'rgba(23, 25, 26, 0.8)');
        flecks(g, [[-20, -6, 1], [-6, -4, 0.8], [4, -35, 0.9], [-24, -14, -0.8], [12, -31, -0.9], [2, -3, -0.8]]);
      },
    });
  });
const wing = () =>
  bake('wing', -36, -38, 50, 36, (g) => {
    // folded: one cut slab with World 7's own triangles along it
    stone(g, 'M9 -26 C6 -34 -8 -35 -18 -29 L-34 -15 L-24 -13 L-27 -8 L-15 -8.5 C0 -8 11 -15 9 -26 Z', {
      base: '#a3a79d',
      shade: 'M-36 -11 L-14 -13 C0 -13 7 -19 8 -28 L16 -24 L8 -4 L-36 -4 Z',
      lit: 'M8 -28 C2 -35 -10 -34 -18 -29 L-26 -21 C-16 -28 -4 -31 8 -28 Z',
      more: () => {
        line(g, 'M5 -24.5 C-4 -29 -14 -25 -23 -17', 1.4, INK);
        line(g, 'M-17 -17.5 l4 -6.4 l4 6.6 Z M-7.6 -17.6 l4 -6.8 l4 6.6 Z', 1.5, INK);
        line(g, 'M-24 -13 L-17 -14 M-15 -8.5 L-9 -12.5', 1.4, INK);
      },
      ink: 2.2,
    });
  });
/** a wing thrown open, its shoulder at (0, 0), out to the left and up: four stone feathers */
const open = (far: boolean) =>
  bake(far ? 'openFar' : 'open', -31, -47, 46, 58, (g) => {
    stone(g, 'M9 2 C10 -10 4 -26 -7 -42 L-12 -36 L-17 -39 L-18 -30 L-24 -31 L-22 -21 L-27 -19 L-20 -9 C-14 0 -4 6 4 5 Z', {
      base: far ? DARK : '#a3a79d',
      shade: far ? 'M-40 -60 L20 -60 L20 20 L-40 20 Z' : 'M12 6 L12 -14 C4 -4 -10 -6 -24 -18 L-34 0 L0 14 Z',
      lit: far ? undefined : 'M-7 -44 C2 -30 8 -18 9 -8 C2 -20 -4 -28 -11 -36 Z',
      more: () => {
        if (far) return;
        line(g, 'M-12 -36 L-3 -17 M-18 -30 L-7 -13 M-22 -21 L-11 -9', 1.4, INK);
        line(g, 'M-7 -6.5 l3.4 -6 l4.4 5.4 Z', 1.5, INK);
      },
      ink: 2.4,
    });
    if (far) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(30, 34, 36, 0.25)';
      g.fillRect(-40, -60, 80, 90);
    }
  });
/** its head, the neck at (0, 0): a round stone with a cut crest and a wedge of a beak */
const head = (eye: 'shut' | 'half' | 'open') =>
  bake('head-' + eye, -20, -34, 46, 42, (g) => {
    stone(g, 'M10 -17 L24 -10.5 L22 -7.5 L10 -4 Z', { base: '#c29a52', shade: 'M8 -9 L26 -10 L20 0 L8 0 Z', more: () => line(g, 'M10 -9.6 L23 -9.4', 1.4, INK), ink: 2.3 });
    stone(g, 'M-14 -9 C-15 -17 -12 -22 -8 -24 L-12 -30 L-3 -27 L-1 -32 L5 -25.5 C12 -23 15.5 -16 14.5 -9 C13.5 -1 7 4 -1 4 C-9 4 -13.4 -1 -14 -9 Z', {
      shade: 'M-18 -4 C-6 2 8 -2 11 -14 C12 -18 14 -20 24 -24 L30 12 L-18 12 Z',
      lit: 'M-11 -17 C-8 -23 -1 -25 6 -23 C0 -21 -6 -19 -9 -12 Z',
      more: () => {
        line(g, 'M-8 -24 L-5 -20.5 M-3 -27 L-1 -22', 1.4, INK);
        flecks(g, [[-8, -4, 0.8], [-3, 0, -0.7], [9, -2, 0.7]]);
      },
    });
    if (eye === 'shut') {
      // (a heavy lid, cut shut)
      line(g, 'M-1.5 -11 q4.6 4.6 9.6 0.4', 2.3, INK);
      line(g, 'M-1 -14.6 q4.4 -2.4 8.6 0', 1.2, 'rgba(23, 25, 26, 0.6)');
    } else {
      const h = eye === 'half' ? 2.6 : 5;
      g.fillStyle = '#f4e3a4';
      g.strokeStyle = INK;
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(3.6, -11.6, 5, h, 0, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(5.2, -11.4, 2.3, Math.min(h, 2.9), 0, 0, 7);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(4.5, eye === 'half' ? -12.2 : -12.8, 0.9, 0, 7);
      g.fill();
      if (eye === 'half') line(g, 'M-1.8 -14.2 L9 -14.2', 2.4, INK);
    }
  });
const moss = () =>
  bake('moss', -30, -46, 34, 22, (g) => {
    const d = 'M-25 -29 C-20 -38 -9 -43 0 -41.6 C1 -39 -3 -39.4 -4 -36 C-6 -38 -8 -37 -9 -33 C-12 -36 -14 -34 -16 -29 C-19 -32 -22 -28 -25 -29 Z';
    stone(g, d, { base: MOSS, ink: 1.8, more: () => { g.fillStyle = MOSS_LIT; g.fill(new Path2D('M-23 -31 C-17 -39 -9 -42 -1 -41.6 C-9 -39 -16 -36 -21 -30 Z')); } });
  });
/** a chip of stone: a small sharp flake with a lit side, two shapes of it */
const chip = (k: number) =>
  bake('chip' + k, -6, -6, 12, 12, (g) => {
    stone(g, k ? 'M-4 1 L-1 -4 L4 -2 L2.4 3 L-2 3.6 Z' : 'M-3.6 -2.6 L2 -4 L4.2 1 L0 2 L-2.4 4 Z', { base: '#8b8f87', lit: 'M-6 -6 L6 -6 L3 -1 L-3 0 Z', ink: 1.5 });
  });
const foot = () =>
  bake('foot', -8, -7, 18, 10, (g) => {
    stone(g, 'M-4 -6 L2 -6 L8 -1 L7 1 L3 0.4 L2 1.4 L-1.4 0.4 L-4 1.2 L-6 0 Z', { base: '#b08a48', ink: 1.8 });
  });

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);

/**
 * One bird. `t`: seconds in this pose. `petal`: draws the petal he wants, its middle at (0, 0) (the caller's own picture, so it is the very
 * petal he collects); under the bird as it sleeps, in its feet as it flies, none once it sits.
 */
export function drawStoneBird(ctx: C, x: number, y: number, pose: StoneBirdPose, t: number, dir: 1 | -1 = 1, petal?: (ctx: C) => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * K, K);
  if (pose === 'flies') {
    // (heavy, so a hard quick beat: down fast, up slow; the whole bird bobs against its wings)
    const u = (t / STONE_BIRD.beat) % 1, down = u < 0.42 ? ease(u / 0.42) : 1 - ease((u - 0.42) / 0.58);
    const a = 0.3 - down * 2.3; // the wing's turn: up behind its back, then below its breast
    ctx.translate(0, -4 + down * -5);
    ctx.rotate(-0.16);
    if (petal) {
      ctx.save();
      ctx.translate(0, 22);
      ctx.rotate(0.16 + Math.sin(t * 9) * 0.12);
      ctx.scale(1 / K, 1 / K);
      petal(ctx);
      ctx.restore();
    }
    for (const fx of [-7, 5]) at(ctx, fx, 5, 0.35, foot());
    at(ctx, 3, -31, a + 0.3, open(true), 1.2);
    put(ctx, tail());
    put(ctx, body());
    put(ctx, moss());
    at(ctx, 20, -37, 0.1, head('open'));
    at(ctx, -5, -27, a, open(false), 1.25);
  } else {
    const up = pose === 'asleep' ? 0 : pose === 'sits' ? 1 : ease(clamp((t - 0.12) / 0.2));
    const crouch = pose === 'wakes' ? ease(clamp((t - 0.4) / 0.15)) : 0;
    const breath = pose === 'asleep' ? Math.sin(t * 1.9) * 0.012 : 0;
    if (petal && pose !== 'sits') {
      ctx.save();
      // (lying flat, its broad edge out in front of the breast where he can see it, a little curled up)
      ctx.translate(9, -4);
      ctx.transform(1.15 / K, -0.1 / K, 0, 0.42 / K, 0, 0);
      petal(ctx);
      ctx.restore();
    }
    ctx.translate(0, pose === 'sits' ? -5 : -6 - up * 4);
    if (pose === 'sits' || up > 0) for (const fx of [-7, 6]) at(ctx, fx, pose === 'sits' ? 4 : 2 + up * 2, 0, foot());
    ctx.scale(1 + crouch * 0.05 - breath, 1 - crouch * 0.1 + breath);
    put(ctx, tail());
    put(ctx, body());
    put(ctx, moss());
    const eye = pose === 'asleep' ? 'shut' : pose === 'sits' ? 'open' : t < 0.06 ? 'shut' : t < 0.16 ? 'half' : 'open';
    // asleep its head is sunk on its breast; awake it comes up and turns; on the wall it looks down at him
    const turn = pose === 'sits' ? 0.42 : 0.5 - up * 0.62 + crouch * 0.2;
    at(ctx, 14 + up * 2, -30 - up * 9 + crouch * 4, turn, head(eye));
    put(ctx, wing());
    // (grit shaken loose as it wakes)
    if (pose === 'wakes' && t > 0.1) {
      const s = t - 0.1;
      for (let i = 0; i < 7; i++) {
        const gx = -34 + i * 6 + (i % 2 ? 1 : -1.4) * s * 26, gy = -34 + (i % 3) * 7 + s * s * 260 - s * 24, r = 2.9 - (i % 3) * 0.6;
        if (gy < 3) at(ctx, gx, gy, i * 1.9 + s * (i % 2 ? 7 : -9), chip(i % 2), r / 3);
      }
    }
  }
  ctx.restore();
}
function at(ctx: C, x: number, y: number, r: number, p: Part, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  if (k !== 1) ctx.scale(k, k);
  put(ctx, p);
  ctx.restore();
}

/** (ENG-W6LEAF) every part cut once, onto a scrap nobody sees: cut as the first bird woke, it would have cost that frame */
export function warmStoneBird(): void {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return;
  const g = document.createElement('canvas').getContext('2d');
  if (g) for (const [pose, t] of [['asleep', 0], ['wakes', 0.1], ['wakes', 0.3], ['flies', 0], ['sits', 0]] as const) drawStoneBird(g, 0, 0, pose, t);
}
