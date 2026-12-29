/**
 * WHAT A LEVEL DRAWS, IT HAS WAITED FOR (REL-52, 12-28; the lead: 9-3's test page showed black ground for half a second, a toy waits for nothing; does the real level?).
 *   npx tsx tools/inspect/waitedFor.ts <level> [normal|easy]
 * One level in a process of its own (a sheet the last level asked for would hide this one's miss). The game's own opening, step for step: preloadStage, the engine, readyBuiltStage (its title card waits
 * for every picture asked for by then: pictureHold.ts). There the list is closed. Then he is set down all along the level, on every floor of it, drawn upright and sideways;
 * a minute of thumbs from a seed follows, and the level's own played hand where it has one (wayHands.ts). A picture first ASKED FOR, or drawn without having been asked for, after the list is closed is one
 * that comes in late, before his eyes. It opens upright on Normal, sideways on Easy. Last line, JSON: {id, setting, waited, late: [{file, at}], drawn, places, hand, frames, bad, threw}.
 * Not seen: the painted skies and the keepsakes' pictures (import.meta.glob: no bundler here).
 */
import '../../src/game/headlessDom.ts';

const g = globalThis as Record<string, unknown> & { window: Record<string, unknown> };
const name = (u: string) => decodeURIComponent(u.split('?')[0].split('/assets/').pop()!);
let asked = new Map<string, string>(), closed = false, where = '';
const late = new Map<string, string>();
/** a picture that is there a moment after it is asked for */
class Pic {
  onload: (() => void) | null = null; onerror: (() => void) | null = null; complete = false; width = 4096; height = 4096; naturalWidth = 0; naturalHeight = 0; private at = '';
  private subs: Array<() => void> = [];
  addEventListener(k: string, f: () => void) { if (k === 'load') this.subs.push(f); }
  removeEventListener() { /* */ }
  decode() { return Promise.resolve(); }
  get src() { return this.at; }
  set src(u: string) {
    this.at = u; if (!u || u.startsWith('data:')) return;
    const f = name(u); if (closed && !asked.has(f) && !late.has(f)) late.set(f, where); if (!closed) asked.set(f, where);
    queueMicrotask(() => { this.complete = true; this.naturalWidth = this.width; this.naturalHeight = this.height; this.onload?.(); for (const q of this.subs) q(); });
  }
}
g.Image = Pic; g.HTMLImageElement = Pic;
/** a drawing surface that keeps what is set on it, knows its own size, and notes which pictures are drawn */
const shown = new Set<string>();
function surface(canvas: object): unknown {
  const own = new Map<PropertyKey, unknown>([['globalAlpha', 1], ['lineWidth', 1], ['font', '10px sans-serif'], ['canvas', canvas]]), grad = { addColorStop() { /* */ } };
  const M = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, pixels = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(4, Math.min(1 << 22, Math.ceil(w) * Math.ceil(h) * 4))) });
  const fns: Record<string, unknown> = {
    measureText: () => ({ width: 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), getTransform: () => ({ ...M }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad,
    createPattern: (im: unknown) => { note(im); return { setTransform() { /* */ } }; }, getImageData: (_x: number, _y: number, w: number, h: number) => pixels(w, h), createImageData: (w: number, h: number) => pixels(w, h),
    drawImage: (im: unknown) => note(im), isPointInPath: () => false, getLineDash: () => [], getContextAttributes: () => ({}),
  };
  const nop = () => undefined;
  return new Proxy({}, { get: (_t, k) => (own.has(k) ? own.get(k) : fns[k as string] ?? nop), set: (_t, k, v) => (own.set(k, v), true), has: () => true });
}
function note(im: unknown) { if (!(im instanceof Pic) || !im.src || im.src.startsWith('data:')) return; const f = name(im.src); shown.add(f); if (closed && !asked.has(f) && !late.has(f)) late.set(f, where); }
class Canvas {}
g.HTMLCanvasElement = Canvas; g.ImageBitmap = class { /* */ };
const canvasOf = () => { const c: Record<string, unknown> = Object.assign(new Canvas(), { width: 300, height: 150, style: {}, addEventListener() { /* */ }, removeEventListener() { /* */ }, getBoundingClientRect: () => ({ width: 390, height: 844, left: 0, top: 0 }), toDataURL: () => '' }) as Record<string, unknown>; const x = surface(c); c.getContext = () => x; return c; };
(g.document as Record<string, unknown>).createElement = (k: string) => (k === 'canvas' ? canvasOf() : { style: {}, getContext: () => null });
g.OffscreenCanvas = class { constructor(w: number, h: number) { return Object.assign(canvasOf(), { width: w, height: h, convertToBlob: async () => ({}), transferToImageBitmap: () => ({ width: w, height: h, close() { /* */ } }) }) as never; } };
g.__headlessCtx = surface({ width: 390, height: 844 });
g.createImageBitmap = async () => ({ width: 4096, height: 4096, close() { /* */ } });
g.fetch = async (u: unknown) => { const f = name(String(u)); if (/\.(webp|png)$/.test(f)) { if (closed && !asked.has(f) && !late.has(f)) late.set(f, where); if (!closed) asked.set(f, where); } return { ok: true, status: 200, blob: async () => ({}), json: async () => ({}), arrayBuffer: async () => new ArrayBuffer(8), text: async () => '' }; };

const [id, setting = 'normal'] = process.argv.slice(2) as [string, 'normal' | 'easy'];
const { setDifficulty } = await import('../../src/game/difficulty.ts'); setDifficulty(setting as never);
const { RealPlay, levelConfig } = await import('../../src/game/realPlay.ts');
const { preloadStage } = await import('../../src/game/stagePreload.ts'), { readyBuiltStage } = await import('../../src/game/stageReady.ts'), { headlessCanvas } = await import('../../src/game/headlessDom.ts');
const cfg = levelConfig(id), canvas = headlessCanvas();
where = 'preload'; await preloadStage(cfg, canvas, () => false, 400);
where = 'built'; const r = new RealPlay(id, 1), e = r.e as unknown as { canvas: { getBoundingClientRect(): object }; resizeCanvas(): void; render(): void; builtStage(): unknown; platforms: Array<{ x: number; y: number; width: number; type?: string; broken?: boolean }>; lives: number; player: { hp: number } };
const why = new Map<string, number>(); let threw = '', bad = 0, frames = 0;
const turn = (q: typeof e, up: boolean) => { const [width, height] = up ? [390, 844] : [844, 390]; Object.assign(g.window, { innerWidth: width, innerHeight: height }); q.canvas.getBoundingClientRect = () => ({ width, height, left: 0, top: 0 }); q.resizeCanvas(); };
turn(e, setting === 'normal');
const draw = () => { frames++; try { e.render(); } catch (q) { bad++; const at = String((q as Error).stack).split('\n').slice(0, 2).join(' | '); why.set(at, (why.get(at) ?? 0) + 1); threw ||= String((q as Error).stack).split('\n').slice(0, 3).join(' | '); } };
await readyBuiltStage(cfg, e as never, canvas, () => false, performance.now() + 4000);
await new Promise((ok) => setTimeout(ok, 50));
for (const f of (process.env.UNASK ?? '').split(',')) asked.delete(f); // (the counter-test: as if nobody had asked for it)
closed = true; const n0 = asked.size;
const floors = e.platforms.filter((p) => p.width >= 40).map((p) => ({ ...p })).sort((a, b) => a.x - b.x || a.y - b.y), spots: Array<[number, number]> = [];
for (const p of floors) for (let x = p.x + 20; x < p.x + p.width; x += 420) spots.push([x, p.y]);
let n = 0;
for (const [x, y] of spots) {
  n++; where = `${Math.round(x)},${Math.round(y)}`;
  try { r.stand(x, y); } catch { continue; }
  for (let i = 0; i < 8; i++) { e.lives = 3; e.player.hp = 5; try { r.frame({}); } catch (q) { threw ||= String(q); } if (i % 4 === 3) { turn(e, i < 4); draw(); } }
  await new Promise((ok) => setImmediate(ok));
}
// (and played: thumbs from a seed, a frame in three drawn, for what only comes when he does something; and the level's own played hand where it has one, to its door)
let z = 7; const dice = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
where = 'played';
{ const q = new RealPlay(id, 2), f = q.e as unknown as typeof e; turn(f, setting === 'normal'); let pad: Record<string, boolean> = {};
  for (let i = 0; i < 30 * 60; i++) { if (i % 12 === 0) pad = { right: dice() < 0.7, left: dice() < 0.12, jump: dice() < 0.45, down: dice() < 0.15, attack: dice() < 0.2 }; f.lives = 3; f.player.hp = 5; try { q.frame(pad); } catch (x) { threw ||= String(x); break; } if (i % 3 === 0) { frames++; try { f.render(); } catch (x) { bad++; threw ||= String(x); } } if (i % 90 === 0) await new Promise((ok) => setImmediate(ok)); } }
const { WAY_HANDS, handRun } = await import('./wayHands.ts');
where = 'his hand'; let hand = 'none';
if (WAY_HANDS[id]) { let k = 0; try { const h = handRun(id, setting, 'typical', 1, (sim) => { if (k++ % 4 === 0) { frames++; try { (sim.e as unknown as typeof e).render(); } catch (x) { bad++; threw ||= String(x); } } }); hand = `${h.seconds.toFixed(0)} s`; } catch (x) { hand = String(x); } }
await new Promise((ok) => setTimeout(ok, 20));
if (process.env.LIST) console.log([...asked].map(([f, at]) => `${f} (${at})${shown.has(f) ? " DRAWN" : ""}`).join("\n"));
console.log(JSON.stringify({ id, setting, waited: n0, late: [...late].map(([file, at]) => ({ file, at })), drawn: shown.size, places: n, hand, frames, bad, threw, why: [...why] }));
process.exit(0);
