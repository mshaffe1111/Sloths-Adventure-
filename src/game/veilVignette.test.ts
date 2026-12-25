import { test } from 'node:test';
import assert from 'node:assert/strict';

// (no DOM under the test runner: a canvas whose context writes down what it is asked to draw, the blend and strength in force each time)
interface Op { on: string; op: string; gco: string; alpha: number; args: unknown[] }
const ops: Op[] = [];
function fakeCanvas(name: string) {
  const ctx = {
    globalCompositeOperation: 'source-over', globalAlpha: 1, fillStyle: '', imageSmoothingEnabled: true, imageSmoothingQuality: 'low',
    note(op: string, args: unknown[]) { ops.push({ on: name, op, gco: this.globalCompositeOperation, alpha: this.globalAlpha, args }); },
    fillRect(...a: unknown[]) { this.note('fillRect', a); },
    clearRect(...a: unknown[]) { this.note('clearRect', a); },
    drawImage(...a: unknown[]) { this.note('drawImage', a); },
    setTransform() {}, save() {}, restore() { this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; },
    getTransform: () => ({ a: 3, b: 0, c: 0, d: 3, e: 0, f: 0 }),
    createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }),
  };
  return { name, width: 0, height: 0, getContext: () => ctx, ctx };
}
let made = 0;
(globalThis as { document?: unknown }).document ??= { createElement: () => fakeCanvas(`made${made++}`) };
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement ??= class {};

const { drawDarkness } = await import('./zoneArt.ts');

const VW = 880, VH = 400;
const fullScreen = (o: Op) => o.on === 'main' && o.op === 'drawImage' && o.args.slice(-4).join() === `0,0,${VW},${VH}`;

test('a dark frame\'s edge vignette rides UNDER the veil in the veil\'s own canvas: one full-screen picture on the game\'s canvas, not two', () => {
  const main = fakeCanvas('main');
  const vignette = { name: 'vignette', width: 110, height: 50 };
  // as the frame was drawn before: the vignette stretched over the screen, then the veil stretched over the screen at its strength
  ops.length = 0;
  main.ctx.drawImage(vignette, 0, 0, 110, 50, 0, 0, VW, VH);
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 1, { x: 400, y: 200 }, [{ x: 100, y: 100, r: 160 }], 0, { ink: 'rgb(2, 12, 10)', fireflies: false });
  const before = ops.filter(fullScreen);
  assert.equal(before.length, 2, 'two full-screen pictures a frame');
  assert.ok(Math.abs(before[1].alpha - 0.9) < 1e-9, 'the veil at its strength (depth 0.9 x level 1)');

  // with the vignette handed to the veil
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 1, { x: 400, y: 200 }, [{ x: 100, y: 100, r: 160 }], 0, { ink: 'rgb(2, 12, 10)', fireflies: false, under: vignette as unknown as CanvasImageSource });
  const after = ops.filter(fullScreen);
  assert.equal(after.length, 1, 'ONE full-screen picture a frame');
  assert.equal(after[0].alpha, 1, 'drawn whole: its strength is already in it');
  assert.equal(after[0].gco, 'source-over');
  // in the veil's canvas, after its holes: every pixel brought to the veil's strength, THEN the vignette laid under it (so the screen
  // gets the vignette and then the veil over it, as two draws gave: "over" is associative)
  const veil = ops.filter((o) => o.on !== 'main');
  const scale = veil.findIndex((o) => o.op === 'fillRect' && o.gco === 'destination-in');
  const lay = veil.findIndex((o) => o.op === 'drawImage' && o.gco === 'destination-over' && o.args[0] === vignette);
  assert.ok(scale >= 0, 'the veil is brought to its strength in its own canvas');
  assert.ok(Math.abs(veil[scale].alpha - 0.9) < 1e-9, 'by exactly the strength it was drawn at');
  assert.deepEqual(veil[scale].args, [0, 0, VW, VH], 'all of it');
  assert.ok(lay > scale, 'and the vignette is laid under it afterwards');
  assert.equal(veil[lay].alpha, 1, 'the vignette at its own full strength');
  assert.deepEqual(veil[lay].args.slice(1), [0, 0, VW, VH], 'stretched over the whole view, as the frame stretched it');
  assert.equal(veil.slice(lay + 1).length, 0, 'nothing is drawn into the veil after it');
  // every hole is cut BEFORE the strength and the vignette go in (a hole cut after would cut the vignette too)
  assert.ok(veil.slice(0, scale).some((o) => o.gco === 'destination-out'), 'the lights are cut first');
  assert.ok(!veil.slice(scale).some((o) => o.gco === 'destination-out'));
});

test('a fading veil carries the vignette at the veil\'s own strength of the moment; with nothing to carry it is drawn as it always was', () => {
  const main = fakeCanvas('main');
  const vignette = { name: 'vignette', width: 110, height: 50 };
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 0.4, { x: 400, y: 200 }, [], 0, { depth: 0.84, under: vignette as unknown as CanvasImageSource });
  const s = ops.find((o) => o.on !== 'main' && o.gco === 'destination-in')!;
  assert.ok(Math.abs(s.alpha - 0.84 * 0.4) < 1e-9, 'depth x level');
  ops.length = 0;
  drawDarkness(main.ctx as unknown as CanvasRenderingContext2D, VW, VH, 0.4, { x: 400, y: 200 }, [], 0, { depth: 0.84 });
  assert.ok(!ops.some((o) => o.gco === 'destination-in' || o.gco === 'destination-over'), 'no vignette, no extra step in the veil');
  const one = ops.filter(fullScreen);
  assert.equal(one.length, 1);
  assert.ok(Math.abs(one[0].alpha - 0.84 * 0.4) < 1e-9, 'the veil alone, at its strength');
});

const { vignetteAlpha, liftUnderVignette, takeVignette, edgeVignette } = await import('./scenery.ts');

test('the vignette\'s strength as a number is the painted picture\'s own ramp, sideways and upright', () => {
  // sideways 880 x 400: clear out to 0.55 x 400 = 220 from the middle, 0.3 at 0.78 x 880 = 686.4, a straight ramp between
  assert.equal(vignetteAlpha(440, 200, 880, 400), 0, 'the middle is clear');
  assert.equal(vignetteAlpha(440 + 219, 200, 880, 400), 0, 'clear inside the inner ring');
  assert.ok(Math.abs(vignetteAlpha(0, 200, 880, 400) - (0.3 * (440 - 220)) / (686.4 - 220)) < 1e-9, 'the left edge, on the ramp');
  assert.ok(vignetteAlpha(0, 0, 880, 400) < 0.3 && vignetteAlpha(0, 0, 880, 400) > vignetteAlpha(0, 200, 880, 400), 'the corner darkest, under the full 0.3');
  // upright 400 x 880 the rings cross (inner 484 > outer 312): the picture is 0.3 inside the outer ring and clears toward the corners
  assert.equal(vignetteAlpha(200, 440, 400, 880), 0.3, 'upright the middle carries the full strength');
  assert.ok(vignetteAlpha(0, 0, 400, 880) < 0.01, 'and is clear by the corners');
  assert.ok(vignetteAlpha(200, 440 + 400, 400, 880) < 0.3, 'and thins toward the top and bottom edges');
});

test('a glow mote under a carried vignette is lifted so its light is what it was over the vignette', () => {
  // over the vignette a mote adds a; under it, it adds lifted x (1 - vignette): the same number
  for (const [x, y, vw, vh] of [[10, 200, 880, 400], [440, 200, 880, 400], [200, 440, 400, 880], [30, 60, 400, 880]] as const) for (const a of [0.02, 0.4, 0.9]) {
    const up = liftUnderVignette(a, x, y, vw, vh);
    assert.ok(Math.abs(up * (1 - vignetteAlpha(x, y, vw, vh)) - a) < 1e-12, `(${x}, ${y}) of ${vw} x ${vh}, strength ${a}`);
    assert.ok(up >= a && up < 1.3, 'never dimmer, never over two draws (0.9 / 0.7)');
  }
});

test('only a world whose overlay weather is glow motes hands its vignette to the veil; rain, mist, embers and storms keep it where it was', () => {
  // (World 3 spores, 6 and 8 fireflies: lifted exactly. World 4 mist, 9 embers, 10 storm: painted over the vignette, not lifted. 1, 2,
  //  5 and 7: petals and leaves)
  for (const w of [3, 6, 8]) assert.ok(takeVignette(w, VW, VH), `world ${w} hands it over`);
  for (const w of [1, 2, 4, 5, 7, 9, 10]) assert.equal(takeVignette(w, VW, VH), null, `world ${w} keeps it`);
});

test('only a WIDE view hands its vignette over: upright the vignette is at full strength over the middle, where a bright mote cannot be lifted', () => {
  assert.equal(edgeVignette(880, 400), true, 'sideways: clear in the middle');
  assert.equal(edgeVignette(1169, 540), true, 'sideways at the game\'s own view');
  assert.equal(edgeVignette(400, 880), false, 'upright: the rings cross');
  assert.equal(edgeVignette(571, 1257), false, 'upright, pulled out');
  assert.ok(takeVignette(3, 880, 400), 'World 3 sideways hands it over');
  assert.equal(takeVignette(3, 400, 880), null, 'World 3 upright keeps it where it was');
  // on a view that hands it over no mote is lifted by more than a quarter (0.2 at the corner), and none in the middle at all
  for (const [vw, vh] of [[880, 400], [1169, 540], [1000, 700]] as const) if (edgeVignette(vw, vh)) {
    assert.ok(liftUnderVignette(1, 0, 0, vw, vh) <= 1.25 + 1e-9);
    assert.equal(liftUnderVignette(0.5, vw / 2, vh / 2, vw, vh), 0.5);
  }
});

test('in a stage with an hour of its own the shade lies on the edges upright too: clear in the middle, where he stands; every other stage, and sideways, as ever', async () => {
  // (inside out, it lay whole over the middle: World 6 upright was duller and darker than sideways, sky and trees: the lead, 12-23)
  const { setSkyHour, SKY_HOURS } = await import('./skyHours.ts');
  const side = vignetteAlpha(0, 0, 880, 400);
  for (const h of Object.keys(SKY_HOURS)) {
    setSkyHour(h);
    for (const [vw, vh] of [[400, 880], [440, 952], [571, 1257]] as const) {
      assert.equal(vignetteAlpha(vw / 2, vh / 2, vw, vh), 0, `${h} ${vw}x${vh}: the middle is clear`);
      assert.equal(vignetteAlpha(0, vh / 2, vw, vh), 0, 'and out to both sides of it');
      assert.ok(edgeVignette(vw, vh), `${h} ${vw}x${vh}: a dark there carries it, one full-screen picture and not two`);
      assert.ok(liftUnderVignette(1, 0, 0, vw, vh) <= 1.29);
      const top = vignetteAlpha(vw / 2, 0, vw, vh);
      assert.ok(top > 0.1 && top < 0.2 && vignetteAlpha(0, 0, vw, vh) > top && vignetteAlpha(0, 0, vw, vh) < 0.3, `${h}: its top and foot a little, its corners most (${top.toFixed(2)})`);
    }
    assert.equal(vignetteAlpha(0, 0, 880, 400), side, 'sideways nothing moved');
  }
  // (and its clear middle is not stamped: what is left out has no shade in it anywhere, and is a good part of the view)
  const { vignetteClear } = await import('./scenery.ts');
  for (const [vw, vh, least] of [[400, 880, 0.4], [440, 952, 0.4], [1169, 540, 0.12]] as const) {
    const bw = Math.round(vw / 8), bh = Math.round(vh / 8), two = vignetteClear(vw, vh, bw, bh)!;
    assert.equal(two.length, 2);
    let out = 0;
    for (let x = 0; x < bw; x++) for (let y = 0; y < bh; y++) if (!two.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)) { out++; for (const [dx, dy] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) assert.equal(vignetteAlpha(Math.max(0, Math.min(vw, ((x + dx) * vw) / bw)), Math.max(0, Math.min(vh, ((y + dy) * vh) / bh)), vw, vh), 0, `${vw}x${vh}: shade at ${x},${y} left out`); }
    assert.ok(out / (bw * bh) >= least, `${vw}x${vh}: ${(out / (bw * bh)).toFixed(2)} of it left out`);
  }
  setSkyHour(null);
  assert.equal(vignetteClear(400, 880, 50, 110), null, 'the shade inside out, every other stage upright: whole');
  assert.equal(vignetteAlpha(200, 440, 400, 880), 0.3);
  // (a stage drawn lean, World 7's new ones: the right way round as well, and its clear middle not stamped; sideways as ever)
  const { setLean } = await import('./lean.ts'), was = vignetteAlpha(0, 0, 880, 400);
  setLean(true);
  assert.equal(vignetteAlpha(200, 440, 400, 880), 0, 'drawn lean: clear where he stands');
  assert.ok(vignetteAlpha(0, 0, 400, 880) > 0.15 && vignetteClear(400, 880, 50, 110), 'its corners dark, its middle not drawn');
  assert.equal(vignetteAlpha(0, 0, 880, 400), was, 'sideways nothing moved');
  setLean(false);
});

test("World 7's levels are drawn lean, on both settings, each in its own place", async () => {
  const { WORLD_7 } = await import('./direct/world7.ts'), { DIRECT_LEVELS } = await import('./direct/registry.ts');
  assert.equal(WORLD_7.length, 10);
  for (const l of WORLD_7) for (const q of DIRECT_LEVELS[l.id].layouts) assert.ok(q.normal.lean && q.easy.lean, l.id);
});
test("and so are World 8's, however many are in their places yet", async () => {
  const { WORLD_8 } = await import('./direct/world8.ts'), { DIRECT_LEVELS } = await import('./direct/registry.ts');
  assert.ok(WORLD_8.length > 0);
  for (const l of WORLD_8) for (const q of DIRECT_LEVELS[l.id].layouts) assert.ok(q.normal.lean && q.easy.lean, l.id);
});
