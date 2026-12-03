// R-165.687, W1's ghost vine (the lead, 12-03, ENG-PERCH-e step 1): a perch whose row meets its climb in FRONT draws its body whole over
// the climb trunk and fades its lower part into it. The climb's trunk picture carries its vine (World 1: the vine is painted on the trunk
// frame), so wherever the body is part see-through (its fade) the vine under it showed at partial strength: a half-see-through ghost
// through the stump. The rule: under a front body no vine shows at partial strength. Either the vine is laid whole over the body (the vine
// wrapping on over the stump), or the body hides it outright. Read by BEHAVIOUR: each front bake is replayed on three columns of the climb
// trunk (its centre and a quarter of its width either side), its body's alpha A per row (the frame drawn, the fade's gradient applied, any
// cut) and the strength V of a vine picture laid over the body after the fade; the climb's trunk, drawn whole under the perch, carries its
// vine at full strength, so the vine reads at A*V + (1 - A). A row under the walk line where that is between 0.02 and 0.98 is a ghost.
// The vine laid over must sit on the climb's own pieces (counted up from its foot, `foot + 10 - th`, a step of `th - 6`), or it is a
// second vine beside the first. RED on 5bf012428 (the fade, nothing over it), GREEN on the fix.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';
import feet from './art/inventory/feet.json' with { type: 'json' };

/** the perch row's meets cell for a world (the frame it draws: its own kit's, else World 1's) */
const meetsOf = (w: number): string | null => {
  const file = w !== 1 && KIT_FRAMES[w]?.perch ? `src/assets/kits/w${w}.webp` : 'src/assets/proto/props-atlas.webp';
  const F = feet.cols.indexOf('file'), FR = feet.cols.indexOf('frame'), M = feet.cols.indexOf('meets');
  const r = (feet.rows as unknown[][]).find((q) => q[F] === file && /^perch(\s|$)/.test(String(q[FR] ?? '')));
  return M < 0 || !r ? null : (r[M] as string | null);
};
const WORLDS = [1, ...Object.keys(KIT_FRAMES).map(Number).filter((w) => w !== 1 && KIT_FRAMES[w]?.perch)];
/** boxes as the stages lay them (perchBody.test.ts's two: a narrow one and W1 1-4 p30's) */
const BOXES = [
  { x: 1165, w: 115, trunk: 1191, y: 2696 },
  { x: 195, w: 220, trunk: 335, y: 5891 },
];

interface Grad { y0: number; y1: number; stops: Array<[number, number]> }
interface Op { op: string; args: unknown[] }
interface Cv { width: number; height: number; ops: Op[]; grads: Grad[]; getContext: () => unknown }

test('under a perch body that meets its climb in front, the climb\'s vine never shows at partial strength (R-165.687, W1\'s ghost vine)', async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  const doc = G.document as Record<string, unknown>;
  const wasCreate = doc.createElement;
  const cvs = new Set<Cv>();
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
  };
  // (every offscreen canvas the painter makes records its ops and its gradients; a read of its pixels gives a clear picture back)
  doc.createElement = () => {
    const cv: Cv = { width: 0, height: 0, ops: [], grads: [], getContext: () => c2 };
    const c2: Record<string, unknown> = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => {
        if (k === 'createLinearGradient') return (_x0: number, y0: number, _x1: number, y1: number) => {
          const g: Grad = { y0, y1, stops: [] };
          cv.grads.push(g);
          return { grad: g, addColorStop: (o: number, col: string) => void g.stops.push([o, Number(/rgba\([^)]*,\s*([\d.]+)\)/.exec(col)?.[1] ?? 1)]) };
        };
        if (k === 'getImageData') return (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(Math.max(1, w * h) * 4), width: w, height: h });
        return (...a: unknown[]) => void cv.ops.push({ op: String(k), args: a });
      },
      set: (_t, k, v) => { cv.ops.push({ op: `set:${String(k)}`, args: [v] }); return true; },
    });
    cvs.add(cv);
    return cv;
  };
  const ghosts: string[] = [];
  const off: string[] = [];
  let seen = 0;
  try {
    const { drawPerchArt, protoArtReady, setKitWorld, setClimbFeet } = await import('./protoArt.ts');
    for (const w of WORLDS) {
      if (meetsOf(w) !== 'front') continue;
      setKitWorld(w);
      setClimbFeet([]);
      for (let i = 0; i < 50 && !protoArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(protoArtReady(), `World ${w}: the stubbed sheets loaded`);
      const fr = w === 1 ? PROTO_FRAMES.perch : KIT_FRAMES[w].perch;
      for (const b of BOXES) {
        const tag = `W${w} box ${b.x}-${b.x + b.w}`;
        const calls: unknown[][] = [];
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => (k === 'drawImage' ? (...a: unknown[]) => void calls.push(a) : () => {}),
          set: () => true,
        });
        const footY = b.y + 900;
        (drawPerchArt as (...a: unknown[]) => boolean)(ctx, b.trunk, b.y, b.x + b.w, b.x, { id: 1, x: b.x, y: b.y, width: b.w, height: 20, style: 'branch' }, footY);
        const drawn = calls.find((a) => a.length === 5 && cvs.has(a[0] as Cv));
        if (!drawn) { ghosts.push(`${tag}: no bake of the body drawn (nothing to read)`); continue; }
        const cv = drawn[0] as Cv;
        const [, dx, dy, dw] = drawn as number[];
        const k = dw / fr.w;
        const H = fr.h;
        const tx = (b.trunk - dx) / k, twf = 84 / k, wy = (b.y - dy) / k;
        const cols = [tx - 0.25 * twf, tx, tx + 0.25 * twf];
        // (a canvas's alpha on the columns, replayed from its ops: the bake, and any mask canvas drawn into it)
        const replay = (cv0: Cv, bake: boolean) => {
          const A = cols.map(() => new Float64Array(H).fill(0));
          const V = cols.map(() => new Float64Array(H).fill(0));
          let mode = 'source-over', ga = 1, fill: Grad | null = null, framed = !bake, faded = false;
          let clip: number[] | null = null, pending: number[] | null = null;
          const stack: Array<[number[] | null, number, string]> = [];
          const at = (g: Grad, y: number) => {
            const u = (y - g.y0) / (g.y1 - g.y0);
            const s = [...g.stops].sort((p, q) => p[0] - q[0]);
            if (u <= s[0][0]) return s[0][1];
            for (let i = 1; i < s.length; i++) if (u <= s[i][0]) return s[i - 1][1] + ((s[i][1] - s[i - 1][1]) * (u - s[i - 1][0])) / Math.max(1e-9, s[i][0] - s[i - 1][0]);
            return s[s.length - 1][1];
          };
          const inClip = (x: number, y: number) => !clip || (x >= clip[0] && x < clip[0] + clip[2] && y >= clip[1] && y < clip[1] + clip[3]);
          const cover = (x: number, y: number, rw: number, rh: number, fn: (c: number, py: number) => void) => cols.forEach((px, c) => {
            if (px < x || px >= x + rw) return;
            for (let py = Math.max(0, Math.floor(y)); py < Math.min(H, Math.ceil(y + rh)); py++) if (py + 0.5 >= y && py + 0.5 < y + rh && inClip(px, py + 0.5)) fn(c, py);
          });
          for (const o of cv0.ops) {
            if (o.op === 'set:globalCompositeOperation') mode = String(o.args[0]);
            else if (o.op === 'set:globalAlpha') ga = Number(o.args[0]);
            else if (o.op === 'set:fillStyle') fill = (o.args[0] as { grad?: Grad })?.grad ?? null;
            else if (o.op === 'rect') pending = o.args as number[];
            else if (o.op === 'clip') clip = pending;
            else if (o.op === 'save') stack.push([clip, ga, mode]);
            else if (o.op === 'restore') [clip, ga, mode] = stack.pop() ?? [null, 1, 'source-over'];
            else if (o.op === 'fillRect' && fill) {
              const [x, y, rw, rh] = o.args as number[];
              if (mode === 'destination-in') { faded = true; cover(x, y, rw, rh, (c, py) => void (A[c][py] *= at(fill!, py + 0.5))); }
              else if (mode === 'source-over') cover(x, y, rw, rh, (c, py) => void (A[c][py] += (1 - A[c][py]) * ga * at(fill!, py + 0.5)));
            } else if (o.op === 'drawImage') {
              const a = o.args as number[];
              const [x, y, rw, rh] = a.length === 9 ? a.slice(5) : [a[1], a[2], a[3], a[4]];
              const sub = cvs.has(a[0] as unknown as Cv) ? (a[0] as unknown as Cv) : null;
              if (sub) assert.ok(a.length === 5 && x === 0 && y === 0 && rw === fr.w && rh === fr.h, `${tag}: a canvas drawn into the bake not at its own size (the replay reads it 1:1)`);
              const subA = sub && sub !== cv0 ? replay(sub, false).A : null;
              const src = (c: number, py: number) => (subA ? subA[c][py] : 1);
              if (!framed && mode === 'source-over') { framed = true; cover(x, y, rw, rh, (c, py) => void (A[c][py] = 1)); }
              else if (mode === 'destination-in') { faded = true; cover(x, y, rw, rh, (c, py) => void (A[c][py] *= src(c, py))); }
              else if (mode === 'destination-out') cover(x, y, rw, rh, (c, py) => void (A[c][py] *= 1 - ga * src(c, py)));
              else if (!bake && mode === 'source-over') cover(x, y, rw, rh, (c, py) => void (A[c][py] += (1 - A[c][py]) * ga * src(c, py)));
              else if (bake && faded && (mode === 'source-atop' || mode === 'source-over')) {
                cover(x, y, rw, rh, (c, py) => void (V[c][py] = Math.max(V[c][py], ga * src(c, py))));
                // (laid on the climb's own pieces: its world top counted up from the foot)
                const yw = dy + y * k, th = rh * k;
                const d = (((yw - (footY + 10 - th)) % (th - 6)) + (th - 6)) % (th - 6);
                if (Math.min(d, th - 6 - d) > 0.5) off.push(`${tag}: a vine piece laid over the body at y ${yw.toFixed(1)}, ${d.toFixed(1)} off the climb's own pieces`);
              }
            }
          }
          return { A, V, faded };
        };
        const { A, V, faded } = replay(cv, true);
        if (!faded) ghosts.push(`${tag}: the body is not faded at all (rule c: it fades where it ends in open air)`);
        seen++;
        let worst = 0, rows = 0, at0 = -1;
        cols.forEach((_px, c) => {
          for (let py = Math.ceil(wy) + 1; py < H; py++) {
            const s = A[c][py] * V[c][py] + (1 - A[c][py]);
            if (s > 0.02 && s < 0.98) { rows++; const g = Math.min(s, 1 - s); if (g > worst) { worst = g; at0 = py; } }
          }
        });
        if (rows) ghosts.push(`${tag}: ${rows} rows (over 3 columns) show the climb's vine at partial strength under the body (at worst ${worst.toFixed(2)} from whole or hidden, frame row ${at0} of ${H}; walk line ${wy.toFixed(0)})`);
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.ok(seen > 0, 'no perch row meets its climb in front: nothing to read');
  assert.deepEqual(off, [], `${off.length} vine pieces laid over a perch body off the climb's own pieces:\n${off.join('\n')}`);
  assert.deepEqual(ghosts, [], `${ghosts.length} front perch bodies show the climb's vine as a ghost through their fade:\n${ghosts.join('\n')}`);
});
