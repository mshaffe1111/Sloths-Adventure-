/**
 * The piece hook (stagePiece.types.ts, pieces/index.ts; ENGINE-678 W0 HOOKS): a runtime piece registered in PIECE_KINDS is run by the
 * real engine through its ONE loop, on any stage, with no line of engine.ts written for it: started at the stage's start, stepped every
 * fixed step, drawn only on the layers it names and in the frame's order, put back on a respawn, and its hurt dealt through the one
 * damagePlayer. Then RIDE (t-pieces), the first real piece moved onto the hook: a ride carries him on its beat, and the old
 * moving-platform loop leaves its platform be.
 */
import { RealPlay } from './realPlay.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PIECE_KINDS, drawPieces } from './pieces/index.ts';
import { RIDE_PIECE } from './pieces/ridePiece.ts';
import { beatClock } from './beat.ts';
import { rideClock } from './gen2/rideLay.ts';
import { rideAt, sideToSide } from './ride.ts';
import { PIECE_LAYERS, type PieceHost, type PieceKind, type PieceLayer, type StagePiece } from './stagePiece.types.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { releaseDecorPics } from './envKit.ts';
import type { SpireSpec } from './spire/spire.ts';
import type { Platform } from './types.ts';

/** a planted piece that notes every call the hook makes of it, and hurts him once at a set step */
class Probe implements StagePiece {
  readonly kind = 'probe';
  readonly layers: readonly PieceLayer[] = ['world', 'screen'];
  steps = 0;
  respawns = 0;
  drawn: PieceLayer[] = [];
  hurtAt = -1;
  hurtsAsked = 0;
  step() {
    this.steps++;
  }
  draw(_ctx: CanvasRenderingContext2D, layer: PieceLayer) {
    this.drawn.push(layer);
  }
  respawn() {
    this.respawns++;
  }
  hurts(host: PieceHost) {
    this.hurtsAsked++;
    return this.steps === this.hurtAt ? { amount: 1, fromX: host.player.x + 40 } : null;
  }
}

/** run fn with a planted kind registered after the real ones, and always take it out again */
function withKind<T>(kind: PieceKind, fn: () => T): T {
  PIECE_KINDS.push(kind);
  try {
    return fn();
  } finally {
    PIECE_KINDS.splice(PIECE_KINDS.indexOf(kind), 1);
  }
}

type Eng = {
  pieces: StagePiece[];
  startPieces(): void;
  respawnAtCheckpoint(reason: 'pit', take?: boolean): void;
  clock: ReturnType<typeof beatClock>;
};

for (const id of ['1-2', '2-1', '3-3']) {
  test(`piece hook on ${id}: a registered piece starts, steps, hurts and respawns through the engine's one loop`, () => {
    const started: GeneratedStage[] = [];
    let probe: Probe | null = null;
    const kind: PieceKind = { id: 'probe', start: (stage) => (started.push(stage), (probe = new Probe())) };
    const r = withKind(kind, () => new RealPlay(id, 1));
    const e = r.e as unknown as Eng;
    // (started once, at the stage's start, with the stage the engine plays)
    assert.equal(started.length, 1, 'the kind is asked to start once at the stage start');
    assert.equal(started[0], r.stage);
    assert.ok(e.pieces.includes(probe!), "the started piece is on the engine's list");
    const p = probe!;
    // (stepped once each fixed step)
    for (let i = 0; i < 10; i++) r.frame();
    assert.equal(p.steps, 10, 'stepped once a step');
    assert.equal(p.hurtsAsked, 10, 'asked whether it hurts once a step');
    // (its hurt goes through the one damagePlayer: a heart and his safe time; then the safe time holds the next)
    r.safe = false;
    r.p.invincibleTimer = 0;
    const hp = r.p.hp;
    p.hurtAt = p.steps + 1;
    r.frame();
    assert.equal(r.p.hp, hp - 1, 'its hurt took one heart');
    assert.ok(r.p.invincibleTimer > 0, 'and gave him the safe time damagePlayer gives');
    assert.ok(r.p.vx < 0, 'knocked away from the piece (it hurt from his right)');
    // (put back on a respawn)
    e.respawnAtCheckpoint('pit', false);
    assert.equal(p.respawns, 1, 'respawn reached it');
  });
}

test("piece hook: render() draws every layer once, in the frame's order: 'back' behind the platforms, 'world' behind him, 'front' over him, 'screen' after the world", () => {
  // (the headless canvas steps the engine but cannot paint its scenery, so the call sites are pinned in render()'s own text)
  const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('  public render() {'), src.indexOf('\n  }\n', src.indexOf('  public render() {')));
  const at = (needle: string) => {
    const i = body.indexOf(needle);
    assert.ok(i >= 0 && body.indexOf(needle, i + 1) < 0, `render() has "${needle}" exactly once`);
    return i;
  };
  const layer = Object.fromEntries(PIECE_LAYERS.map((l) => [l, at(`drawPieces(this.pieces, ctx, '${l}', this.pieceHost)`)]));
  const traps = at('drawTraps(ctx, this.cast.traps');
  const hero = body.lastIndexOf('drawHeroSloth(');
  const bushes = at('this.drawBushes(ctx)');
  const worldEnd = at('ctx.restore(); // end world transform');
  const platforms = at('else renderWorldObjects(');
  const under = at('this.drawRivers(ctx, world, false)');
  // ('far' (ENG-48C): a far view, behind everything in the world: after the painted scenery strips, before the deep-fall mist, the world
  //  transform and every other layer)
  const strips = at('renderScenery(ctx, world.id'), abyss = at('drawAbyss(ctx, '), bg = at("profMark(ctx, 'bg')");
  assert.ok(strips < layer.far && layer.far < abyss && layer.far < bg && layer.far < under && layer.far < layer.under, "'far' is after the scenery strips, before the mist and the world");
  // ('wall' (ENG-W6LEAF): a building that is the whole view: the first thing in the world, behind the water and the flags; what hides it is nothing)
  const flags = at('this.drawWaterAndFlags(ctx, world, ');
  assert.ok(bg < layer.wall && layer.wall < flags && flags < layer.under, "'wall' is the first thing in the world, behind the flags");
  assert.ok(under < layer.back && layer.back < platforms, "'back' is over the water's body, BEHIND the platforms (a wheel turning behind its jetty and street)");
  // ('under' (ENG-27d, the lead's ruling 11-21): over the water's body, BEHIND the ground's earth and every platform, either ground: drawn
  //  once, before the drawn platforms, the water's sheet and the painted ground; pacerBehindBanks.test.ts proves the boat behind the banks)
  assert.ok(under < layer.under && layer.under < at('if (!paintedGround) drawBack();') && layer.under < body.indexOf('this.drawRivers(ctx, world, true)') && layer.under < body.indexOf('drawProtoScene(ctx, ownFloors ? [] : this.platforms'), "'under' is over the water's body, before 'back' is drawn, the water's sheet and the painted ground");
  // (painted ground: the same one 'back' draw goes to protoArt.ts drawProtoScene, which draws it over its soil (a bank above runs its soil
  //  down through a wheel's sweep: ENG-26b's fixture stills) and before its trunks and ledges; drawn ground: before the platforms, once)
  assert.ok(body.includes("const drawBack = () => { if (this.pieces.length) drawPieces(this.pieces, ctx, 'back', this.pieceHost); if (seenAt === 'back') this.drawFlags(ctx, world); };"), 'the one back draw');
  assert.ok(body.includes('if (!paintedGround) drawBack();') && body.includes('this.protoScene, drawBack)'), 'drawn once: before the drawn platforms, or over the painted soil');
  const proto = readFileSync(new URL('./protoArt.ts', import.meta.url), 'utf8');
  const scene = proto.slice(proto.indexOf('export function drawProtoScene('));
  const soil = scene.indexOf('drawGround(ctx, platforms, banks, view)'), hook = scene.indexOf('afterGround?.()'), trunks = scene.indexOf('// the climb trunks');
  assert.ok(soil > 0 && soil < hook && hook < trunks, "drawProtoScene draws 'back' over its soil, before its trunks and ledges");
  assert.ok(platforms < traps && traps < layer.world && layer.world < hero, "'world' is after the platforms and traps, before he is drawn");
  assert.ok(hero < bushes && bushes < layer.front && layer.front < worldEnd, "'front' is over him, with the bushes, inside the world");
  assert.ok(worldEnd < layer.screen, "'screen' is after the world transform ends");
  // ('glow' (ENG-33A, the lead's ruling 12-05): what glows in the dark and lights nothing is drawn AFTER the dark veil, once)
  const afterVeil = (b: string) => b.indexOf('drawDarkness(ctx, ') >= 0 && b.indexOf('drawDarkness(ctx, ') < b.indexOf("drawPieces(this.pieces, ctx, 'glow', this.pieceHost)");
  assert.ok(layer.screen < layer.glow && afterVeil(body), "'glow' is after the dark veil (drawDarkness): over it");
  // PLANT: the same call moved up beside 'screen', before the veil: under the dark, and the check says so
  const glowLine = "    if (this.pieces.length) drawPieces(this.pieces, ctx, 'glow', this.pieceHost);\n";
  assert.ok(body.includes(glowLine));
  const screenLine = "    if (this.pieces.length) drawPieces(this.pieces, ctx, 'screen', this.pieceHost);\n";
  assert.equal(afterVeil(body.replace(glowLine, '').replace(screenLine, screenLine + glowLine)), false, "the plant: 'glow' drawn before the veil is caught");
  // (every draw call there is, by the path it is on: the flat world's, render(), and the turning spire's, renderSpire(), which render() returns
  //  right after; each path names each layer once, and no drawPieces call stands anywhere else; ENG-49REDS)
  const spire = src.slice(src.indexOf('  private renderSpire('), src.indexOf('\n  }\n', src.indexOf('  private renderSpire(')));
  const calls = (b: string) => [...b.matchAll(/drawPieces\(this\.pieces, \w+, '(\w+)', this\.pieceHost\)/g)].map((m) => m[1]);
  const onceEach = (b: string) => JSON.stringify(calls(b).sort()) === JSON.stringify([...PIECE_LAYERS].sort());
  assert.ok(onceEach(body), `render() names each layer once: ${calls(body)}`);
  assert.ok(onceEach(spire), `renderSpire() names each layer once: ${calls(spire)}`);
  assert.equal(src.split('drawPieces(').length - 1, calls(body).length + calls(spire).length, 'no other drawPieces call');
  const branch = body.slice(body.indexOf('if (this.spire) {'), body.indexOf('\n    }\n', body.indexOf('if (this.spire) {')));
  assert.ok(branch.includes('this.renderSpire(ctx, dpr, world, this.spire);') && branch.trimEnd().endsWith('return;') && src.split('this.renderSpire(').length === 2, 'render() returns after renderSpire: one path a frame');
  // PLANTS, each path: a layer named twice, and a layer left out
  for (const [name, b] of [['render', body], ['renderSpire', spire]] as const) {
    const one = b.match(/drawPieces\(this\.pieces, \w+, 'front', this\.pieceHost\)/)![0];
    assert.equal(onceEach(b.replace(one, `${one}; ${one}`)), false, `the plant: ${name}() drawing 'front' twice is caught`);
    assert.equal(onceEach(b.replace(one, 'void 0')), false, `the plant: ${name}() leaving 'front' out is caught`);
  }
});

/** a canvas that takes every call and paints nothing, but answers what the drawing code reads as a number (its transform, a text's width), so
 *  the engine's real render() runs a whole frame headless */
function blankCanvas(): CanvasRenderingContext2D {
  const I = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const any: unknown = new Proxy(function () {}, {
    get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'getTransform' ? () => I : k === 'measureText' ? () => ({ width: 10 }) : k === 'globalAlpha' ? 1 : any),
    apply: () => any,
    set: () => true,
  });
  return any as CanvasRenderingContext2D;
}
/** the browser's canvas classes the drawing code asks after, and blank canvases for what it bakes, for the length of `fn` */
function withCanvasClasses<T>(fn: () => T): T {
  const g = globalThis as Record<string, unknown>;
  class Path { addPath() {} moveTo() {} lineTo() {} closePath() {} rect() {} arc() {} ellipse() {} bezierCurveTo() {} quadraticCurveTo() {} roundRect() {} }
  class Matrix { translate() { return this; } scale() { return this; } rotate() { return this; } translateSelf() { return this; } scaleSelf() { return this; } }
  const lent = Object.entries({ HTMLCanvasElement: class {}, HTMLImageElement: class {}, Path2D: Path, DOMMatrix: Matrix }).filter(([k]) => g[k] === undefined);
  for (const [k, v] of lent) g[k] = v;
  const doc = document as { createElement: unknown }, make = doc.createElement;
  doc.createElement = () => ({ getContext: blankCanvas, style: {}, width: 1, height: 1 });
  try {
    return fn();
  } finally {
    doc.createElement = make;
    for (const [k] of lent) delete g[k];
  }
}
/** a planted piece on every layer, which notes the order it is drawn in */
class EveryLayer implements StagePiece {
  readonly kind = 'every';
  readonly layers = PIECE_LAYERS;
  drawn: PieceLayer[] = [];
  step() {}
  draw(_ctx: CanvasRenderingContext2D, layer: PieceLayer) {
    this.drawn.push(layer);
  }
}
type Frame = Eng & { ctx: CanvasRenderingContext2D; spire: SpireSpec | null; camera: { y: number; viewportHeight: number }; pieceHost: PieceHost; render(): void; drawWaterAndFlags(...a: unknown[]): void };
/** ONE frame by the engine's own render(): the order the planted piece was drawn in, and how often each of the stage's own pieces was
 *  drawn on each layer it names (`plant` breaks the engine first) */
function oneFrame(r: RealPlay, plant?: (e: Frame) => void) {
  const e = r.e as unknown as Frame;
  const own = new Map<string, number>();
  const every = new EveryLayer();
  const pieces = e.pieces, ctx = e.ctx;
  // (its own draw is counted and not run: the count is the engine's, and a piece's art is not loaded headless)
  e.pieces = [...pieces.map((p, i) => {
    for (const l of p.layers) own.set(`${p.kind}#${i} ${l}`, 0);
    return Object.create(p, { draw: { value: (_c: CanvasRenderingContext2D, l: PieceLayer) => own.set(`${p.kind}#${i} ${l}`, (own.get(`${p.kind}#${i} ${l}`) ?? 0) + 1) } }) as StagePiece;
  }), every];
  e.ctx = blankCanvas();
  try {
    plant?.(e);
    withCanvasClasses(() => e.render());
  } finally {
    e.pieces = pieces;
    e.ctx = ctx;
    // (a planted method is the engine's own property over its class's: taken off again)
    delete (e as Partial<Frame>).drawWaterAndFlags;
    // (the plants the frame queued to be painted in idle time: let go, or their timer keeps the test running)
    releaseDecorPics();
  }
  return { every: every.drawn, own };
}

test('piece hook: in one real frame each layer of each piece is drawn exactly once, in the layers\' order: on a turning spire (in view, half, out of view) and on flat stages', () => {
  // (the stages by what they are, never by id, among the hand-made ones, which lay the pieces: the first on a turning spire, and the two flat
  //  ones whose pieces name the most layers)
  const hand = generateAllLevels().filter((c) => !c.secret && DIRECT_LEVELS[c.id]).map((c) => new RealPlay(c.id, 1));
  const idOf = (r: RealPlay) => r.stage.config.id;
  const s = hand.find((r) => (r.e as unknown as Frame).spire)!;
  assert.ok(s, 'no shipped stage stands on a turning spire');
  const layersOf = (r: RealPlay) => new Set((r.e as unknown as Eng).pieces.flatMap((p) => [...p.layers])).size;
  const flat = hand.filter((r) => !(r.e as unknown as Frame).spire).sort((a, b) => layersOf(b) - layersOf(a)).slice(0, 2);
  assert.ok(flat.length === 2 && flat.every((r) => layersOf(r) >= 2), `two flat stages with pieces on two layers or more: ${flat.map((r) => `${idOf(r)} ${layersOf(r)}`)}`);
  const once = (r: RealPlay, where: string) => {
    const f = oneFrame(r);
    assert.deepEqual(f.every, [...PIECE_LAYERS], `${where}: every layer once, in order`);
    assert.ok(f.own.size > 0, `${where}: the stage has pieces of its own`);
    assert.deepEqual([...f.own].filter(([, n]) => n !== 1), [], `${where}: its own pieces, each layer once`);
  };
  // (the plant hangs on a draw both paths make once a frame, the flags')
  const twice = (e: Frame) => {
    const real = e.drawWaterAndFlags.bind(e);
    e.drawWaterAndFlags = (...a: unknown[]) => { real(...a); drawPieces(e.pieces, e.ctx, 'world', e.pieceHost); };
  };
  // the spire's path: at its foot, its top half way down the view, and all of it out of view
  const se = s.e as unknown as Frame;
  for (let i = 0; i < 3; i++) s.frame();
  assert.ok(se.spire, 'the spire path runs');
  const top = se.spire!.top, vh = se.camera.viewportHeight;
  once(s, `${idOf(s)} at the foot`);
  se.camera.y = top - vh / 2;
  once(s, `${idOf(s)} half in view`);
  se.camera.y = top - 3 * vh;
  once(s, `${idOf(s)} out of view`);
  // PLANT on the spire's path: 'world' drawn a second time
  assert.equal(oneFrame(s, twice).every.filter((l) => l === 'world').length, 2, 'the plant: a second draw on the spire is counted');
  // the flat path, on both stages; PLANT: the same second draw there
  for (const r of flat) {
    const id = idOf(r);
    for (let i = 0; i < 3; i++) r.frame();
    assert.ok(!(r.e as unknown as Frame).spire, `${id}: the flat path runs`);
    once(r, id);
    assert.equal(oneFrame(r, twice).every.filter((l) => l === 'world').length, 2, `the plant: a second draw on ${id} is counted`);
    once(r, `${id} again, the plant out`);
  }
});

test('piece hook: the registry asks a piece to draw only on the layers it names', () => {
  const p = new Probe();
  const host = {} as PieceHost;
  for (const layer of PIECE_LAYERS) drawPieces([p], {} as CanvasRenderingContext2D, layer, host);
  assert.deepEqual(p.drawn, ['world', 'screen']);
});

test('piece hook: a stage that lays none of a kind starts none of it (no ride, no ride piece)', () => {
  const r = new RealPlay('1-2', 1);
  const e = r.e as unknown as Eng;
  assert.ok(!r.platforms.some((pl) => pl.ride), '1-2 lays no ride');
  assert.ok(!e.pieces.some((pc) => pc.kind === RIDE_PIECE.id));
});

for (const id of ['1-2', '2-1']) {
  test(`RIDE on the hook (${id}): a ride keeps its beat, carries him, and the old moving-platform loop leaves it be`, () => {
    const r = new RealPlay(id, 1);
    const e = r.e as unknown as Eng;
    const ground: Platform = { id: 1, x: 0, y: 600, width: 400, height: 40, type: 'solid' };
    const path = sideToSide(700, 600, 150);
    const log: Platform = { id: 2, x: path[0].x, y: 600, width: 120, height: 24, type: 'moving', ride: { clock: 'river', path, w: 120 }, moveRange: 999, moveSpeed: 9 };
    r.bare([ground, log]);
    e.clock = beatClock([rideClock('river', { period: 4, tell: 1, on: 2 })], false, 0);
    e.startPieces();
    assert.deepEqual(e.pieces.map((pc) => pc.kind), ['ride'], 'one ride piece, started from the platforms');
    r.stand(log.x + 60, log.y);
    r.frame();
    assert.equal(r.standingOn, log.id, 'he stands on the ride');
    let carried = 0;
    for (let i = 0; i < 90; i++) {
      const x0 = r.p.x, lx0 = log.x;
      r.frame();
      const at = rideAt(log.ride!, e.clock.read('river'));
      // (where its beat puts it, exactly: the sine mover's moveRange/moveSpeed would put it anywhere else)
      assert.equal(log.x, at.x, `frame ${i}: the ride is where its beat puts it`);
      if (log.x !== lx0 && r.standingOn === log.id) {
        assert.ok(Math.abs(r.p.x - x0 - (log.x - lx0)) < 1e-9, `frame ${i}: he rode the log's move`);
        carried++;
      }
    }
    assert.ok(carried > 10, `carried on ${carried} frames`);
    // (a respawn puts the ride where its beat says now)
    log.x = -5000;
    e.respawnAtCheckpoint('pit', false);
    assert.equal(log.x, rideAt(log.ride!, e.clock.read('river')).x, 'respawn put the ride back on its beat');
  });
}
