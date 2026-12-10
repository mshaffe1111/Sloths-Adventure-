/**
 * Does the dark veil draw the same? (ENG-36L: zoneArt.ts drawDarkness now cuts its holes through lightField.ts.) Every call drawDarkness
 * makes, on every canvas it touches, recorded with its arguments (numbers to 1e-6) for a fixed set of veils as the live stages give them:
 * World 3's grotto (sleeping, awake and clocked glowworms; a woken sky's shade with its footings' keeps), World 8's ring and fireflies,
 * the screen-edge vignette carried under it, both ways up, many frames. Run it in two trees: the same hash is the same picture.
 *   npx tsx tools/engine/veilcalls.ts
 */
import { createHash } from 'node:crypto';

const log: string[] = [];
const fmt = (v: unknown): string => (typeof v === 'number' ? (Math.round(v * 1e6) / 1e6).toString() : typeof v === 'object' && v ? `#${(v as { __id?: number }).__id ?? 'obj'}` : String(v));
let ids = 0;
function rec(name: string): unknown {
  const id = ++ids;
  const target: Record<string, unknown> = { __id: id, width: 0, height: 0 };
  return new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k as string];
      if (k === 'getContext') return () => ctxOf(id);
      return undefined;
    },
    set(t, k, v) {
      t[k as string] = v;
      log.push(`${name}${id}.${String(k)}=${fmt(v)}`);
      return true;
    },
  });
}
const ctxs = new Map<number, unknown>();
function ctxOf(id: number): unknown {
  if (!ctxs.has(id)) {
    const state: Record<string, unknown> = { __id: 1000 + id };
    ctxs.set(id, new Proxy(state, {
      get(t, k) {
        if (k === '__id') return t.__id;
        if (k === 'getTransform') return () => ({ a: 2 });
        if (k === 'canvas') return undefined;
        if (k === 'createRadialGradient' || k === 'createLinearGradient') return (...a: unknown[]) => { log.push(`c${id}.${String(k)}(${a.map(fmt).join(',')})`); return { addColorStop: (...s: unknown[]) => log.push(`grad.stop(${s.map(fmt).join(',')})`) }; };
        if (k in t) return t[k as string];
        return (...a: unknown[]) => { log.push(`c${id}.${String(k)}(${a.map(fmt).join(',')})`); };
      },
      set(t, k, v) { t[k as string] = v; log.push(`c${id}.${String(k)}=${fmt(v)}`); return true; },
    }));
  }
  return ctxs.get(id);
}
(globalThis as unknown as { document: unknown }).document = { createElement: () => rec('cv') };

const { drawDarkness } = await import('../../src/game/zoneArt.ts');
const screen = ctxOf(0) as CanvasRenderingContext2D;
const grotto = { heroR: 125, ink: 'rgb(2, 12, 10)', fireflies: false };
const lights = (t: number) => [
  { x: 120, y: 200, r: 12, a: 0.42 },
  { x: 300, y: 160, r: 150 * (0.35 + 0.65 * Math.abs(Math.sin(t))), a: 0.97 },
  { x: 520, y: 260, r: 90 },
  { x: 700, y: 120, r: 62 },
  { x: 200, y: 600, r: 66, a: 0.7 },
];
const keep = [{ x: 150, y: 500, r: 80 }, { x: 420, y: 520, r: 70, a: 0.5 }];
const views = [[390, 844], [844, 390]] as const;
let frames = 0;
for (const [vw, vh] of views) for (let f = 0; f < 60; f++) {
  const t = 3 + f / 30;
  const hero = { x: vw / 2, y: vh * 0.6 };
  drawDarkness(screen, vw, vh, 0.8 + 0.2 * Math.sin(f), hero, lights(t), t, grotto);
  drawDarkness(screen, vw, vh, 1, hero, lights(t), t, { ...grotto, shade: { y: vh * 0.5, a: 0.6, keep, keepN: 2 } });
  drawDarkness(screen, vw, vh, 1, hero, lights(t), t, { heroR: 290, ring: true, ink: 'rgb(4,6,20)', depth: 0.95 });
  drawDarkness(screen, vw, vh, 1, hero, lights(t), t, { heroR: 210 });
  drawDarkness(screen, vw, vh, 1, hero, lights(t), t, { ...grotto, under: rec('vig') as unknown as HTMLCanvasElement });
  frames += 5;
}
const h = createHash('sha256').update(log.join('\n')).digest('hex').slice(0, 16);
console.log(`veil calls: ${frames} veils drawn, ${log.length} calls recorded, sha256 ${h}`);
