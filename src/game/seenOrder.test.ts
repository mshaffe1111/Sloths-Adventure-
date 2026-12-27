/** WHAT HE MUST SEE IS DRAWN AFTER WHAT STANDS BEHIND IT (ENG-W6LEAF, 12-24): a painted wall, hall, house, tree or sky hid the flags of seven levels, four of them live; tools/perf/thingsee.mjs sees it on the
 *  page, this without one: which layer the flags come after, that render() keeps to it, and that no piece of World 7's levels fills the view after the flags without having said so */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seenAfter } from './pieces/index.ts';
import { RealPlay } from './realPlay.ts';
import type { PieceHost, PieceLayer, StagePiece } from './stagePiece.types.ts';

test('the flags come after the LAST layer a piece paints a wall in, whichever piece comes first; with none, where they always were', () => {
  assert.equal(seenAfter([]), 'wall'); assert.equal(seenAfter([{}, {}]), 'wall'); assert.equal(seenAfter([{ paintsOver: 'under' }, {}]), 'under');
  for (const L of [['under', 'back', 'world'], ['world', 'under', 'back'], ['back', 'world', 'under']] as const) assert.equal(seenAfter(L.map((paintsOver) => ({ paintsOver }))), 'world');
  assert.equal(seenAfter([{ paintsOver: 'back' }, { paintsOver: 'under' }]), 'back');
  assert.equal(seenAfter([], { paintsOver: 'under' }), 'under'); assert.equal(seenAfter([{ paintsOver: 'back' }], { paintsOver: 'under' }), 'back'); assert.equal(seenAfter([{}], {}), 'wall'); assert.equal(seenAfter([], null), 'wall');
});
test("render() draws them there, once, and after 'world' the hearts, petals and finds too", () => {
  const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), from = src.indexOf('  public render() {'), body = src.slice(from, src.indexOf('\n  }\n', from)), at = (q: string) => { const i = body.indexOf(q); assert.ok(i > 0 && body.indexOf(q, i + 1) < 0, `once: ${q}`); return i; };
  const says = at('const seenAt = seenAfter(this.pieces, this.w5);'), water = at("this.drawWaterAndFlags(ctx, world, seenAt === 'wall');"), under = at("drawPieces(this.pieces, ctx, 'under', this.pieceHost);\n    if (seenAt === 'under') this.drawFlags(ctx, world);");
  const back = at("drawPieces(this.pieces, ctx, 'back', this.pieceHost); if (seenAt === 'back') this.drawFlags(ctx, world);"), items = at("this.drawCollectibles(ctx, seenAt === 'world' ? true : undefined);"), world = at("drawPieces(this.pieces, ctx, 'world', this.pieceHost);\n    if (seenAt === 'world') { this.drawFlags(ctx, world); this.drawCollectibles(ctx, false); }");
  assert.ok(says < water && water < under && back < under && items < world);
  assert.equal(src.split('this.drawFlags(').length - 1, 4, 'with the water, after under, after back, after world: nowhere else');
});
/** a brush that notes how much of the view one solid stroke covers (0 to 1), its own transforms counted in; pictures count as solid */
function brush(v: { x: number; y: number; w: number; h: number }): { g: CanvasRenderingContext2D; most: () => number; clear: () => void } {
  let most = 0, m = { a: 1, d: 1, e: 0, f: 0, odd: false }; const was: Array<typeof m> = [], own: Record<string, unknown> = { fillStyle: '#000', globalAlpha: 1, globalCompositeOperation: 'source-over', canvas: { width: v.w, height: v.h } };
  const box = (x: number, y: number, w: number, h: number) => { if (m.odd || Number(own.globalAlpha) < 0.9 || own.globalCompositeOperation !== 'source-over') return; const x0 = m.a * x + m.e, y0 = m.d * y + m.f, x1 = x0 + m.a * w, y1 = y0 + m.d * h; const c = (Math.max(0, Math.min(v.x + v.w, Math.max(x0, x1)) - Math.max(v.x, Math.min(x0, x1))) * Math.max(0, Math.min(v.y + v.h, Math.max(y0, y1)) - Math.max(v.y, Math.min(y0, y1)))) / (v.w * v.h); if (c > most) most = c; };
  const solid = () => typeof own.fillStyle === 'string' && !/rgba|hsla|transparent/.test(own.fillStyle), noted = { addColorStop: () => {} };
  const does: Record<string, (...a: number[]) => unknown> = { save: () => { was.push({ ...m }); }, restore: () => { m = was.pop() ?? m; }, translate: (x, y) => { m.e += m.a * x; m.f += m.d * y; }, scale: (x, y) => { m.a *= x; m.d *= y; }, rotate: (r) => { if (Math.abs(r) > 1e-6) m.odd = true; }, transform: () => { m.odd = true; }, setTransform: () => { m.odd = true; },
    fillRect: (x, y, w, h) => { if (solid()) box(x, y, w, h); }, createLinearGradient: () => noted, createRadialGradient: () => noted, createPattern: () => null, measureText: () => ({ width: 10 }), getTransform: () => ({ a: m.a, b: 0, c: 0, d: m.d, e: m.e, f: m.f }) };
  return { g: new Proxy(own, { get: (o, k: string) => does[k] ?? (k in o ? o[k] : () => {}), set: (o, k: string, x) => { o[k] = x; return true; } }) as unknown as CanvasRenderingContext2D, most: () => most, clear: () => { most = 0; m = { a: 1, d: 1, e: 0, f: 0, odd: false }; was.length = 0; } };
}
(globalThis as { Path2D?: unknown }).Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
const ORDER = ['wall', 'under', 'back', 'world'] as const;
/** the pieces that fill half the view or more in one stroke, in a layer after the one they say */
function unsaid(pieces: readonly StagePiece[], host: PieceHost, at: ReadonlyArray<{ x: number; y: number }>): string[] {
  const out = new Set<string>();
  for (const p of at) {
    const view = { x: p.x - 200, y: p.y - 500, w: 400, h: 800, zoom: 1 }, h = new Proxy(host, { get: (o, k) => (k === 'view' ? view : Reflect.get(o, k)) }), B = brush(view);
    for (const q of pieces) for (const layer of ['under', 'back', 'world'] as const) if (q.draw && q.layers.includes(layer as PieceLayer) && q.kind !== 'gray') { B.clear(); q.draw(B.g, layer, h as PieceHost); if (B.most() >= 0.5 && ORDER.indexOf(layer) > ORDER.indexOf(q.paintsOver ?? 'wall')) out.add(`${q.kind} on '${layer}'`); }
  }
  return [...out];
}
test("NO PIECE OF WORLD 7'S LEVELS FILLS THE VIEW AFTER THE FLAGS WITHOUT SAYING SO (paintsOver): then the flags know to come after it; and one that does not say it is caught", () => {
  for (const id of ['7-1', '7-2', '7-3', '7-4', '7-5', '7-6', '7-7', '7-8', '7-10']) {
    const r = new RealPlay(id, 1), e = r.e as unknown as { pieces: StagePiece[]; pieceHost: PieceHost; currentStage: { checkpoints?: Array<{ x: number; y: number }> } }; for (let i = 0; i < 5; i++) r.frame({}); const flags = e.currentStage.checkpoints ?? []; assert.ok(flags.length, id);
    assert.deepEqual(unsaid(e.pieces, e.pieceHost, flags), [], id);
    const wall = { kind: 'a planted wall', layers: ['world'], step() {}, draw: (g: CanvasRenderingContext2D) => { g.fillStyle = '#555555'; g.fillRect(-1e5, -1e5, 2e5, 2e5); } } as StagePiece;
    assert.deepEqual(unsaid([...e.pieces, wall], e.pieceHost, flags.slice(0, 1)), ["a planted wall on 'world'"], id); assert.deepEqual(unsaid([{ ...wall, paintsOver: 'world' } as StagePiece], e.pieceHost, flags.slice(0, 1)), []);
  }
});

test('EVERY LEVEL THAT PAINTS ITS OWN PICTURE over the world (lay.ts ownLight) says in which layer, so flags, petals and finds are drawn after it (9-8, 12-26: thirty-five petals lay behind its tower). Whether each is really seen: tools/perf/thingsee.mjs', async () => {
  await import('./headlessDom.ts');
  const { DIRECT_LEVELS } = await import('./direct/registry.ts'), { RealPlay } = await import('./realPlay.ts');
  const own = Object.values(DIRECT_LEVELS).filter((l) => l.layouts[0].normal.ownLight).map((l) => l.id);
  assert.ok(own.length >= 2, own.join());
  for (const id of own) {
    const e = new RealPlay(id, 1).e as unknown as { pieces: Parameters<typeof seenAfter>[0]; collectibles: Array<{ type: string; own?: boolean }>; currentStage: { checkpoints?: Array<{ own?: boolean }>; endsSelf?: unknown } };
    // (what a piece draws by itself, 8-2's petals, it puts where it likes)
    const drawn = e.collectibles.filter((c) => !c.own && c.type !== 'exit_totem').length + (e.currentStage.checkpoints ?? []).filter((c) => !c.own).length;
    assert.ok(!drawn || seenAfter(e.pieces) !== 'wall', `${id}: its pieces lay a picture over everything, ${drawn} things of the engine's lie in it, and none says so (StagePiece.paintsOver)`);
  }
});
