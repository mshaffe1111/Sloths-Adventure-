/**
 * WHAT A LEVEL DRAWS, IT HAS WAITED FOR (REL-52, 12-28; the lead: 9-3's test page showed black ground for half a second, a toy waits for nothing; does the real level?).
 *   npx tsx tools/inspect/waitedFor.ts <level> [normal|easy] [layout]
 * One level in a process of its own (a sheet the last level asked for would hide this one's miss). The game's own opening, step for step: preloadStage, the engine, readyBuiltStage (its title card waits
 * for every picture asked for by then: pictureHold.ts). There the list is closed. Then he is set down all along the level, on every floor of it, drawn upright and sideways;
 * a minute of thumbs from a seed follows, and the level's own played hand where it has one (wayHands.ts). A picture first ASKED FOR, or drawn without having been asked for, after the list is closed is one
 * that comes in late, before his eyes. It opens upright on Normal, sideways on Easy. Last line, JSON: {id, setting, waited, open: [what it asked for under the card and did not wait for], late: [{file, at}], seen: [[file, px from where he begins; 0 in the first view]], drawn, places, away: [how many of its looks did not have him in the picture], hand, fight: {won, at} where a guardian stands, scenes: what comes straight after the level, and how many pictures each has, frames, bad, threw}.
 * `seen` is what reaches the SCREEN, and how soon: a sheet that is only opened, or cut, under the card is not in it; the order in which a level's files are fetched goes by it (wholeLevel.ts, nextFiles.ts inOrder).
 * The bundler's import.meta.glob is answered here from the folder itself, so the painted skies, the keepsakes, the friends and the cubs are asked for as in the game (ENG-STEPFOOT, 12-30).
 */
import '../../src/game/headlessDom.ts';
import { existsSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

/** import.meta.glob('../assets/x/w*-*.webp', { query: '?url' }): the files of one folder, by the name asked, each with its address */
(globalThis as Record<string, unknown>).__glob = (from: string, pattern: string) => {
  const cut = pattern.lastIndexOf('/'), dir = new URL(`${pattern.slice(0, cut)}/`, from), like = new RegExp(`^${pattern.slice(cut + 1).replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*')}$`), at = fileURLToPath(dir);
  return Object.fromEntries((existsSync(at) ? readdirSync(at) : []).filter((f) => like.test(f)).map((f) => [`${pattern.slice(0, cut)}/${f}`, new URL(f, dir).href]));
};
registerHooks({ load(url, context, next) { const q = next(url, context); if (!url.includes('/src/') || q.source === undefined || q.source === null) return q; const text = typeof q.source === 'string' ? q.source : Buffer.from(q.source as Uint8Array).toString('utf8'); return text.includes('import.meta.glob(') ? { ...q, source: text.replaceAll('import.meta.glob(', 'globalThis.__glob(import.meta.url, ') } : q; } });

const g = globalThis as Record<string, unknown> & { window: Record<string, unknown> };
const name = (u: string) => decodeURIComponent(u.split('?')[0].split('/assets/').pop()!);
let asked = new Map<string, string>(), closed = false, where = '';
const late = new Map<string, string>();
/** under the card a picture takes this long to come (ms), so that one nobody waits for is still on its way when the card goes: `open`. In play they come at once */
const TRAVELS = 60, coming = new Set<string>();
/** ONLY=1[,file,file]: nothing comes but what is fetched first (the level's `first`, the floor, and what is on no list: the title has it), and these; it says what the first view draws with that, and stops. A sheet that is not drawn itself
 *  but waited for (World 7's faces wait for one that only their shadows are cut from) is found so: wholeLevel.ts needs */
const never = new Set<string>();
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
    if (never.has(f)) return;
    if (!closed) coming.add(f);
    (closed ? queueMicrotask : (go: () => void) => { setTimeout(go, TRAVELS); })(() => { coming.delete(f); this.complete = true; this.naturalWidth = this.width; this.naturalHeight = this.height; this.onload?.(); for (const q of this.subs) q(); });
  }
}
g.Image = Pic; g.HTMLImageElement = Pic;
/** a drawing surface that keeps what is set on it, knows its own size, and notes which pictures are drawn */
const shown = new Set<string>();
/** what a surface, a bitmap or a pattern was painted from: a figure's frames are cut from its sheet once, under the card, and only the cut ones are drawn in play */
const madeOf = new WeakMap<object, Set<string>>();
const from = (im: unknown): Iterable<string> => (im instanceof Pic ? (im.src && !im.src.startsWith('data:') ? [name(im.src)] : []) : im && typeof im === 'object' ? madeOf.get(im) ?? [] : []);
/** the screen itself; and how far he was from where he begins (px; 0: he only stands there) as each picture came onto it, by way of whatever it was cut into */
let screen: object | null = null, far = 0;
const seen = new Map<string, number>();
/** would it say anything new: a picture not seen yet, or not so near */
const news = (im: unknown): boolean => { if (closed) for (const f of from(im)) if (far < (seen.get(f) ?? Infinity)) return true; return false; };
/** how big the screen is now: the game's own canvas, once there is one */
let glass = (): { width: number; height: number } => screen as { width: number; height: number };
function paint(on: object, im: unknown): void {
  const fs = from(im); if (on === screen) { for (const f of fs) if (closed && far < (seen.get(f) ?? Infinity)) seen.set(f, far); return; }
  let q = madeOf.get(on); for (const f of fs) { if (!q) madeOf.set(on, (q = new Set())); q.add(f); }
}
const carry = <T extends object>(to: T, im: unknown): T => { const fs = [...from(im)]; if (fs.length) madeOf.set(to, new Set(fs)); return to; };
function surface(canvas: object): unknown {
  const own = new Map<PropertyKey, unknown>([['globalAlpha', 1], ['lineWidth', 1], ['font', '10px sans-serif'], ['canvas', canvas]]), grad = { addColorStop() { /* */ } };
  type Mat = [number, number, number, number, number, number];
  // (where it is moved, turned and scaled to is kept: what asks whether it is on the screen at all, vectorArt.ts, was told it stood at the level's start, and no petal was ever drawn: ENG-STEPFOOT, 12-30)
  let m: Mat = [1, 0, 0, 1, 0, 0]; const kept: Mat[] = [], by = (q: Mat) => { m = [m[0] * q[0] + m[2] * q[1], m[1] * q[0] + m[3] * q[1], m[0] * q[2] + m[2] * q[3], m[1] * q[2] + m[3] * q[3], m[0] * q[4] + m[2] * q[5] + m[4], m[1] * q[4] + m[3] * q[5] + m[5]]; };
  const pixels = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(4, Math.min(1 << 22, Math.ceil(w) * Math.ceil(h) * 4))) });
  const fns: Record<string, unknown> = {
    measureText: () => ({ width: 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), getTransform: () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }), resetTransform: () => { m = [1, 0, 0, 1, 0, 0]; },
    setTransform: (a: number | { a: number; b: number; c: number; d: number; e: number; f: number }, b = 0, c = 0, d = 1, e = 0, f = 0) => { m = typeof a === 'number' ? [a, b, c, d, e, f] : a ? [a.a, a.b, a.c, a.d, a.e, a.f] : [1, 0, 0, 1, 0, 0]; },
    save: () => { kept.push(m); }, restore: () => { m = kept.pop() ?? m; }, translate: (x: number, y: number) => by([1, 0, 0, 1, x, y]), scale: (x: number, y: number) => by([x, 0, 0, y, 0, 0]), rotate: (t: number) => by([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]), transform: (...q: Mat) => by(q),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad,
    createPattern: (im: unknown) => { note(im); return carry({ setTransform() { /* */ } }, im); }, getImageData: (_x: number, _y: number, w: number, h: number) => carry(pixels(w, h), canvas), putImageData: (d: unknown) => paint(canvas, d), createImageData: (w: number, h: number) => pixels(w, h),
    drawImage: (im: unknown, ...q: number[]) => { note(im); if (canvas === screen && !(news(im) && onIt(im, q))) return; const how = String(own.get('globalCompositeOperation')); if (!how.startsWith('destination-in') && how !== 'destination-out') paint(canvas, im); }, // (what only masks shows nothing of itself: World 6's hour is laid through one scratch canvas, and every square of ground seemed to have the kit in it)
    clearRect: (x: number, y: number, w: number, h: number) => { const c = canvas as { width: number; height: number }; if (x <= 0 && y <= 0 && w >= c.width && h >= c.height) madeOf.delete(canvas); }, isPointInPath: () => false, getLineDash: () => [], getContextAttributes: () => ({}),
  };
  /** does it touch the screen at all? What is drawn beside it, in the margin a piece leaves for itself, nobody sees: 3-3's frog on Easy, 1306 px across a screen of 844, stood in the first view that way, and a search of minutes went after it in every run */
  const onIt = (im: unknown, q: number[]): boolean => { const o = im as { width?: number; height?: number }, [x, y, w = o.width ?? 0, h = o.height ?? 0] = q.length >= 8 ? q.slice(4) : q, X = [x, x + w].flatMap((a) => [y, y + h].map((b) => m[0] * a + m[2] * b + m[4])), Y = [x, x + w].flatMap((a) => [y, y + h].map((b) => m[1] * a + m[3] * b + m[5])), S = glass(); return !(Math.max(...X) < 0 || Math.max(...Y) < 0 || Math.min(...X) > S.width || Math.min(...Y) > S.height); };
  const nop = () => undefined;
  return new Proxy({}, { get: (_t, k) => (own.has(k) ? own.get(k) : fns[k as string] ?? nop), set: (_t, k, v) => { if ((k === 'fillStyle' || k === 'strokeStyle') && v && typeof v === 'object') paint(canvas, v); own.set(k, v); return true; }, has: () => true });
}
function note(im: unknown) { if (!(im instanceof Pic) || !im.src || im.src.startsWith('data:')) return; const f = name(im.src); shown.add(f); if (closed && !asked.has(f) && !late.has(f)) late.set(f, where); }
class Canvas {}
// (what a browser has besides: paths and matrices, which draw nothing here)
g.Path2D ??= class { constructor() { return new Proxy(this, { get: (t, k) => (k in t ? (t as never)[k] : () => undefined) }); } };
g.DOMMatrix ??= class { a = 1; b = 0; c = 0; d = 1; e = 0; f = 0; constructor() { return new Proxy(this, { get: (t, k) => (k in t ? (t as never)[k] : function self() { return this; }), set: (t, k, v) => ((t as never as Record<PropertyKey, unknown>)[k] = v, true) }); } };
g.HTMLCanvasElement = Canvas; g.ImageBitmap = class { /* */ };
/** a canvas whose size is set is empty, as in a browser: the ground's squares are used again and again, and one kept what it had held before (ENG-STEPFOOT, 12-31) */
const wipes = (c: Record<string, unknown>) => { for (const k of ['width', 'height']) { let v = c[k]; Object.defineProperty(c, k, { get: () => v, set: (n) => { v = n; madeOf.delete(c); }, enumerable: true, configurable: true }); } };
const canvasOf = () => { const c: Record<string, unknown> = Object.assign(new Canvas(), { width: 300, height: 150, style: {}, addEventListener() { /* */ }, removeEventListener() { /* */ }, getBoundingClientRect: () => ({ width: 390, height: 844, left: 0, top: 0 }), toDataURL: () => '' }) as Record<string, unknown>; wipes(c); const x = surface(c); c.getContext = () => x; return c; };
(g.document as Record<string, unknown>).createElement = (k: string) => (k === 'canvas' ? canvasOf() : { style: {}, getContext: () => null });
g.OffscreenCanvas = class { constructor(w: number, h: number) { return Object.assign(canvasOf(), { width: w, height: h, convertToBlob: async () => ({}), transferToImageBitmap() { return carry({ width: w, height: h, close() { /* */ } }, this); } }) as never; } };
g.__headlessCtx = surface((screen = { width: 390, height: 844 }));
g.createImageBitmap = async (im: unknown) => carry({ width: 4096, height: 4096, close() { /* */ } }, im);
g.fetch = async (u: unknown) => { const f = name(String(u)); if (/\.(webp|png)$/.test(f)) { if (closed && !asked.has(f) && !late.has(f)) late.set(f, where); if (!closed) asked.set(f, where); } return { ok: true, status: 200, blob: async () => { const b = {}; madeOf.set(b, new Set([f])); return b; }, json: async () => ({}), arrayBuffer: async () => new ArrayBuffer(8), text: async () => '' }; };

const [id, setting = 'normal', roll = '1'] = process.argv.slice(2) as [string, 'normal' | 'easy', string?];
const { setDifficulty } = await import('../../src/game/difficulty.ts'); setDifficulty(setting as never);
const { RealPlay, levelConfig } = await import('../../src/game/realPlay.ts');
const { preloadStage } = await import('../../src/game/stagePreload.ts'), { readyBuiltStage } = await import('../../src/game/stageReady.ts'), { headlessCanvas } = await import('../../src/game/headlessDom.ts');
const { THORNBARK_LEVEL } = await import('../../src/game/secret.ts'), cfg = id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : levelConfig(id), canvas = headlessCanvas(), only = !!process.env.ONLY;
if (only) { const { readLists } = await import('../perf/anyLayout.ts'), { rankOf } = await import('../../src/game/fileRank.ts'), L = readLists(), q = L.levels[id]; for (const i of q.slice(0, 3).flat()) if ((!(q[3] ?? []).includes(i) || process.env.UNFIRST === L.files[i] /* (the counter-test: as if it were not fetched first) */) && rankOf(L.files[i]) > 0) never.add(L.files[i]); for (const f of process.env.ONLY!.split(',')) never.delete(f); }
where = 'preload'; await preloadStage(cfg, canvas, () => false, 400);
where = 'built'; const r = new RealPlay(id, +roll, cfg), e = r.e as unknown as { canvas: { getBoundingClientRect(): object }; resizeCanvas(): void; render(): void; builtStage(): unknown; platforms: Array<{ x: number; y: number; width: number; type?: string; broken?: boolean }>; lives: number; player: { hp: number } };
/** a play that is LOOKED at: RealPlay leaves out what only paints, the camera too, for speed. Without it the view stood at the start of the level all the way, and every floor was drawn as seen from there (ENG-STEPFOOT, 12-30) */
const SEEN = ['updateCamera', 'spawnSparkBurst', 'spawnJumpDust'];
const looked = (q: { e: unknown }) => { const o = q.e as Record<string, unknown>; for (const m of SEEN) if (Object.hasOwn(o, m) && typeof Object.getPrototypeOf(o)[m] === 'function') delete o[m]; };
/** the view cut to where he is, as at a flag */
const cut = (q: { p: { x: number; y: number }; e: unknown }) => { const c = (q.e as { camera: { x: number; y: number; targetX: number; targetY: number; viewportWidth: number; viewportHeight: number } }).camera; c.x = c.targetX = Math.max(0, q.p.x - c.viewportWidth * 0.4); c.y = c.targetY = q.p.y - c.viewportHeight * 0.62; };
looked(r); let away = 0; glass = () => (r.e as unknown as { canvas: { width: number; height: number } }).canvas;
const why = new Map<string, number>(); let threw = '', bad = 0, frames = 0;
type RP = InstanceType<typeof RealPlay>;
const turn = (q: typeof e, up: boolean) => { const [width, height] = up ? [390, 844] : [844, 390]; Object.assign(g.window, { innerWidth: width, innerHeight: height }); q.canvas.getBoundingClientRect = () => ({ width, height, left: 0, top: 0 }); q.resizeCanvas(); };
turn(e, setting === 'normal');
const draw = () => { frames++; try { e.render(); } catch (q) { bad++; const at = String((q as Error).stack).split('\n').slice(0, 2).join(' | '); why.set(at, (why.get(at) ?? 0) + 1); threw ||= String((q as Error).stack).split('\n').slice(0, 3).join(' | '); } };
/** all that may come is in, and nothing more is asked for */
const quiet = async () => { for (let still = 0, n = -1; still < 12;) { await new Promise((ok) => setTimeout(ok, 60)); still = coming.size || asked.size !== n ? 0 : still + 1; n = asked.size; } };
await Promise.race([readyBuiltStage(cfg, e as never, canvas, () => false, performance.now() + 4000), ...(only ? [quiet().then(draw).then(quiet)] : [])]); /* (the game draws a frame under its card every second while it waits, pictureHold.ts: what stands at the very edge of the view is asked for then, and not only in play, when the view has drawn in and it is out of it again: 9-3's leaves, 3-3's frog) */
const open = [...coming]; await new Promise((ok) => setTimeout(ok, 50 + TRAVELS));
for (const f of (process.env.UNASK ?? '').split(',')) asked.delete(f); // (the counter-test: as if nobody had asked for it)
closed = true; const n0 = asked.size;
// (first he only stands there, two seconds, the phone held as it was: what is asked for now belongs to the first view, and the card has to wait for it. Then he turns the phone)
const at0 = { x: r.p.x, y: r.p.y }, away0 = (p: { x: number; y: number }) => Math.max(2, Math.round(Math.abs(p.x - at0.x) + Math.abs(p.y - at0.y)));
for (let i = 0; i < 80; i++) { where = i < 60 ? 'standing' : 'turned'; if (i === 60) { turn(e, setting !== 'normal'); far = 1; } try { r.frame({}); } catch (q) { threw ||= String(q); } if (i % 6 === 5) { draw(); await new Promise((ok) => setImmediate(ok)); } }
if (only) { console.log(JSON.stringify({ id, setting, first: [...seen].filter(([, px]) => !px).map(([f]) => f).sort(), never: [...never] })); process.exit(0); }
const floors = e.platforms.filter((p) => p.width >= 40).map((p) => ({ ...p })).sort((a, b) => a.x - b.x || a.y - b.y), spots: Array<[number, number]> = [];
for (const p of floors) for (let x = p.x + 20; x < p.x + p.width; x += 420) spots.push([x, p.y]);
let n = 0;
for (const [x, y] of spots) {
  n++; where = `${Math.round(x)},${Math.round(y)}`; far = away0({ x, y });
  try { r.stand(x, y); cut(r); } catch { continue; }
  for (let i = 0; i < 8; i++) { e.lives = 3; e.player.hp = 5; try { r.frame({}); } catch (q) { threw ||= String(q); } if (i % 4 === 3) { turn(e, i < 4); cut(r); draw(); const v = (e as unknown as { viewNow(): { x: number; y: number; vw: number; vh: number } }).viewNow(), p = r.p; if (p.x < v.x - 40 || p.x > v.x + v.vw + 40 || p.y < v.y - 40 || p.y > v.y + v.vh + 140) away++; } }
  await new Promise((ok) => setImmediate(ok));
}
// (and played: thumbs from a seed, a frame in three drawn, for what only comes when he does something; and the level's own played hand where it has one, to its door)
let z = 7; const dice = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
where = 'played';
{ let q = new RealPlay(id, 2, cfg), f = q.e as unknown as typeof e, seed = 2; looked(q); turn(f, setting === 'normal'); let pad: Record<string, boolean> = {};
  for (let i = 0; i < 30 * 60; i++) { if (i % 12 === 0) pad = { right: dice() < 0.7, left: dice() < 0.12, jump: dice() < 0.45, down: dice() < 0.15, attack: dice() < 0.2 }; f.lives = 3; f.player.hp = 5; try { q.frame(pad); } catch (x) { if (!/FELL/.test(String(x)) || ++seed > 12) { threw ||= String(x); break; } /* (a life lost: he starts again) */ q = new RealPlay(id, seed, cfg); looked(q); f = q.e as unknown as typeof e; turn(f, setting === 'normal'); continue; } if (i % 3 === 0) { far = away0(q.p); frames++; try { f.render(); } catch (x) { bad++; threw ||= String(x); } } if (i % 90 === 0) await new Promise((ok) => setImmediate(ok)); } }
const { WAY_HANDS, handRun } = await import('./wayHands.ts');
where = 'his hand'; let hand = 'none', fight: { won: boolean; at: string } | null = null; const scenes: Array<[string, number]> = [];
{ let k = 0; const sees = (sim: RP) => { if (!k) looked(sim); if (k++ % 4 === 0) { far = away0(sim.p); frames++; try { (sim.e as unknown as typeof e).render(); } catch (x) { bad++; threw ||= String(x); } } };
  // (A GUARDIAN IS FOUGHT TO HIS END, by the hand that wins: what only his last round shows was on no list, and nobody was told; the lead, 12-30. His own hand or the guardians' shared one, wayHands.ts; the secret one, who is in no world's list, by the shared
  //  one too; and a fight that is not on guardian.ts by the draw check's, bossHands.ts. Whoever does not win says where he stood, and his world's test is red)
  const his = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((q) => q.kind === 'guardian'), { knows, play } = await import('../perf/bossHands.ts'), old = !his && knows(r.e as never);
  try {
    if (WAY_HANDS[id]) { const h = handRun(id, setting, 'typical', 1, sees); hand = `${h.seconds.toFixed(0)} s`; if (his || old) fight = { won: h.out, at: h.at }; }
    else if (his) { const { guardianPlay, GUARD_HANDS } = await import('../../src/game/guardianPlay.ts'), sim = new RealPlay(id, 1, cfg), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((z) => z.kind === 'guardian'); sim.useRealInput(undefined, true); sim.safe = false; const h = guardianPlay('', null as never, setting, GUARD_HANDS['knows it'], { most: 420, on: { sim, q: q as never, glass: (on) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = on ? 1 : 0; } }, watch: (z) => { z.p.hp = 5; sees(z); } }); hand = `${h.t.toFixed(0)} s`; fight = { won: h.won, at: `round ${h.q.g.i + 1}, ${h.q.g.part}` }; }
    else if (old) { const sim = new RealPlay(id, 1, cfg); let n = 0; const h = play(sim.e as never, () => { n++; sees(sim); }); hand = `${(n / 30).toFixed(0)} s`; fight = { won: h.through, at: h.at }; }
  } catch (x) { hand = String(x); if (his || old) fight = { won: false, at: hand }; }
  if (!fight && cfg.objectiveType === 'boss_lair') fight = { won: false, at: 'no hand here knows this fight' }; }
/* (AND WHAT COMES STRAIGHT AFTER IT, asked as the story's own screen asks, StoryPlayer.tsx: who is in it, and picture by picture what is ahead, the phone held both ways; the talk after a fight and its first flashback, the first note, the halfway scenes, the
   gate (afterLevel.ts). 9-10's and 7-10's talks, with none before the fight that shows the same figures, were on no list, and on a poor line the Drake sat there alone for twelve seconds (the lead, 12-31). Of a flashback only what it opens with. Drawn on a canvas
   of its own: nothing of it is on the level's screen) */
if (!fight || fight.won) { const before = new Set(late.keys()); where = 'the scene after'; const { scenesAfter, scenesBehind } = await import('../../src/game/afterLevel.ts'), { askPictures } = await import('../../src/game/storyAsk.ts'), { warmStoryCast, drawStoryScene } = await import('../../src/game/storyArt.ts'), { withWorldPlate } = await import('../../src/game/plateData.ts'), { WORLDS_DATA } = await import('../../src/game/worldsData.ts');
  for (const f of [...late.keys()]) if (!before.has(f)) { late.delete(f); asked.set(f, 'with the game itself'); } // (what the story's code asks for as it is read, the Heartbloom: the game reads it on its first page, long before any level)
  const c = canvasOf() as unknown as { getContext(k: string): CanvasRenderingContext2D }, S = scenesAfter(cfg, (WORLDS_DATA[cfg.worldIndex - 1] ?? WORLDS_DATA[0]).bossName); for (const q of S) scenes.push([q.kind, q.panels.length]);
  const turn = async (P: (typeof S)[number]['panels'], n: number): Promise<void> => { for (const side of [false, true]) for (let i = 0; i < n; i++) { askPictures(P, i, side); for (let k = 0; k < 3; k++) { await new Promise((ok) => setTimeout(ok, 2)); try { drawStoryScene(c.getContext('2d'), withWorldPlate(P[i].scene, side), k); } catch (x) { bad++; threw ||= String((x as Error).stack).split('\n').slice(0, 3).join(' | '); } } } };
  for (const { panels: P, kind } of S) { warmStoryCast(kind === 'flashback' ? P.slice(0, 3) : P, Infinity); await turn(P, kind === 'flashback' ? 1 : P.length); }
  if (fight) { where = 'the stories to come'; for (const P of scenesBehind(cfg)) await turn(P, P.length); const { sceneList, scenePanels } = await import('../../src/game/sceneList.ts'); warmStoryCast(sceneList().flatMap((x) => scenePanels(x, { finds: [], thornHeart: true, bossName: () => '' })), Infinity); } // (and whoever is in the stories still to come: a story asks for its own people only, storyCast.ts, and the guardians' levels bring the others, as plain files: ENG-W6LEAF, 1-1. They are fetched last, after the next level: the list's sixth group)
}
await new Promise((ok) => setTimeout(ok, 20));
if (process.env.LIST) console.log([...asked].map(([f, at]) => `${f} (${at})${shown.has(f) ? " DRAWN" : ""}`).join("\n"));
console.log(JSON.stringify({ id, setting, waited: n0, open, late: [...late].map(([file, at]) => ({ file, at })), seen: [...seen].sort((a, b) => a[1] - b[1]), drawn: shown.size, places: n, away, hand, fight, scenes, frames, bad, threw, why: [...why] }));
process.exit(0);
