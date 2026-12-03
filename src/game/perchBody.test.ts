// R-165.687 body rule (c), the lead's ruling 12-03 (ENG-PERCH-c): the perch frame's body runs down whole at its scale, drawn BEHIND what
// it meets (the climb trunk under it); where it would end in open air (the climb's foot is below the frame's bottom) it fades over its
// lower part, never cut flat in the air. Read by BEHAVIOUR, found by property (D151): every picture drawn into the scene is recorded, and
// so is every offscreen canvas the painter bakes. A frame drawn straight from the sheet, solid, into the frame's lowest quarter or over the
// climb trunk's core under the walk line is a miss; whatever of the frame shows there must come from a bake that fades it out to alpha 0
// (a gradient mask) and cuts the trunk out of it. RED on 795933d73 (the frame drawn whole, solid, over the trunk), GREEN on the fix.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';

const WORLDS = [1, ...Object.keys(KIT_FRAMES).map(Number).filter((w) => w !== 1 && KIT_FRAMES[w]?.perch)];
/** boxes as the stages lay them (perchscan: 70-220 wide, the climb's top 26-90 px in from the left end); the climb's foot far below */
const BOXES = [
  { x: 1165, w: 115, trunk: 1191, y: 2696 },
  { x: 195, w: 220, trunk: 335, y: 5891 },
];
/** the climb trunk's painted core either side of its x (the trunk frame is drawn 84 wide; its bark is wider than this) */
const CORE = 14;

interface Bake { ops: Array<{ op: string; args: unknown[] }>; comp: string[]; stops: number[] }

test('a perch frame whose body would end in open air is faded over its lower part and drawn behind the climb trunk (R-165.687 rule c)', async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  const doc = G.document as Record<string, unknown>;
  const wasCreate = doc.createElement;
  const bakes = new Map<object, Bake>();
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
  };
  // (every offscreen canvas the painter makes records what is drawn into it: its composite modes and its gradients' alpha stops)
  doc.createElement = () => {
    const rec: Bake = { ops: [], comp: [], stops: [] };
    const c2 = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => k === 'createLinearGradient'
        ? () => ({ addColorStop: (_o: number, col: string) => void rec.stops.push(Number(/rgba\([^)]*,\s*([\d.]+)\)/.exec(col)?.[1] ?? 1)) })
        : (...a: unknown[]) => void rec.ops.push({ op: String(k), args: a }),
      set: (_t, k, v) => { if (k === 'globalCompositeOperation') rec.comp.push(String(v)); rec.ops.push({ op: `set:${String(k)}`, args: [v] }); return true; },
    });
    const cv = { width: 0, height: 0, style: {}, getContext: () => c2 };
    bakes.set(cv, rec);
    return cv;
  };
  const misses: string[] = [];
  const phase: string[] = [];
  try {
    const { drawPerchArt, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    for (const w of WORLDS) {
      setKitWorld(w);
      for (let i = 0; i < 50 && !protoArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(protoArtReady(), `World ${w}: the stubbed sheets loaded`);
      const fr = w === 1 ? PROTO_FRAMES.perch : KIT_FRAMES[w].perch;
      for (const b of BOXES) {
        const calls: Array<{ a: unknown[]; clip: number[] | null; alpha: number }> = [];
        let clip: number[] | null = null, pending: number[] | null = null, alpha = 1;
        const stack: Array<[number[] | null, number]> = [];
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => {
            if (k === 'drawImage') return (...a: unknown[]) => void calls.push({ a, clip, alpha });
            if (k === 'rect') return (...a: number[]) => void (pending = a);
            if (k === 'clip') return () => void (clip = pending);
            if (k === 'save') return () => void stack.push([clip, alpha]);
            if (k === 'restore') return () => void ([clip, alpha] = stack.pop() ?? [null, 1]);
            return () => {};
          },
          set: (_t, k, v) => { if (k === 'globalAlpha') alpha = Number(v); return true; },
        });
        const piece = { id: 1, x: b.x, y: b.y, width: b.w, height: 20, style: 'branch' };
        const footY = b.y + 900;
        (drawPerchArt as (...a: unknown[]) => boolean)(ctx, b.trunk, b.y, b.x + b.w, b.x, piece, footY);
        const tag = `W${w} box ${b.x}-${b.x + b.w}`;
        // the frame straight from the sheet: where it lands, how it is clipped
        const direct = calls.filter((c) => c.a.length === 9 && c.a[1] === fr.x && c.a[2] === fr.y && c.a[3] === fr.w && c.a[4] === fr.h);
        const baked = calls.filter((c) => c.a.length === 5 && bakes.has(c.a[0] as object));
        if (!direct.length && !baked.length) { misses.push(`${tag}: no perch frame drawn`); continue; }
        // the frame's place: from the sheet draw, or from the bake drawn (its dest rect)
        const at = direct.length ? (direct[0].a.slice(5) as number[]) : (baked[0].a.slice(1) as number[]);
        const [, dy, , dh] = at;
        const bottom = dy + dh;
        const low = bottom - 0.25 * (bottom - b.y);
        for (const c of direct) {
          const [, , , , , x, y, cw, ch] = c.a as number[];
          const y0 = c.clip ? Math.max(y, c.clip[1]) : y, y1 = c.clip ? Math.min(y + ch, c.clip[1] + c.clip[3]) : y + ch;
          const x0 = c.clip ? Math.max(x, c.clip[0]) : x, x1 = c.clip ? Math.min(x + cw, c.clip[0] + c.clip[2]) : x + cw;
          if (c.alpha >= 0.99 && y1 > low + 0.5) misses.push(`${tag}: frame drawn solid down to ${y1.toFixed(0)} in open air (its lowest quarter from ${low.toFixed(0)} is not faded)`);
          if (y1 > b.y + 4 && y0 < bottom && x0 < b.trunk + CORE && x1 > b.trunk - CORE)
            misses.push(`${tag}: frame drawn over the climb trunk's core (${(b.trunk - CORE).toFixed(0)}-${(b.trunk + CORE).toFixed(0)}) under the walk line`);
        }
        let reach = direct.length ? Math.max(...direct.map((c) => Math.min((c.a[6] as number) + (c.a[8] as number), c.clip ? c.clip[1] + c.clip[3] : Infinity))) : -Infinity;
        for (const c of baked) {
          const rec = bakes.get(c.a[0] as object)!;
          reach = Math.max(reach, (c.a[2] as number) + (c.a[4] as number));
          if (!rec.comp.includes('destination-in') || !rec.stops.length || rec.stops[rec.stops.length - 1] > 0.01)
            misses.push(`${tag}: a bake of the frame drawn with no fade to alpha 0 (cut flat, not faded)`);
          if (!rec.comp.includes('destination-out')) misses.push(`${tag}: a bake of the frame drawn with nothing cut out for the climb trunk (drawn over it)`);
        }
        if (reach < bottom - 1) misses.push(`${tag}: the body stops at ${reach.toFixed(0)}, short of its whole length (${bottom.toFixed(0)})`);
        // (the lead, 12-03: the trunk cut out of the body is the trunk drawn: its pieces where the climb loop lays them, counted up from
        //  the climb's foot, `foot + 10 - th`, a step of `th - 6`; a cut counted down from the walk line cuts rungs no climb draws there)
        for (const c of baked) {
          const rec = bakes.get(c.a[0] as object)!;
          const k = (c.a[3] as number) / fr.w, by = c.a[2] as number;
          let cutting = false;
          for (const o of rec.ops) {
            if (o.op === 'set:globalCompositeOperation') cutting = o.args[0] === 'destination-out';
            else if (cutting && o.op === 'drawImage' && o.args.length === 9) {
              const yw = by + (o.args[6] as number) * k, th = (o.args[8] as number) * k;
              const off = (((yw - (footY + 10 - th)) % (th - 6)) + (th - 6)) % (th - 6);
              if (Math.min(off, th - 6 - off) > 0.5) phase.push(`${tag}: a trunk piece cut at y ${yw.toFixed(1)}, ${off.toFixed(1)} off the climb's own pieces (counted up from its foot ${footY})`);
            }
          }
        }
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.deepEqual(misses, [], `${misses.length} perch bodies drawn solid into the air or over the trunk:\n${misses.join('\n')}`);
  assert.deepEqual(phase, [], `${phase.length} trunk pieces cut out of a perch body off the climb's own pieces:\n${phase.join('\n')}`);
});
