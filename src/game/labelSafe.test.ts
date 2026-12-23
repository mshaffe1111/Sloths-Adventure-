import test from 'node:test';
import assert from 'node:assert/strict';

// ENG-W3LOOK-a item 3 (3-1's first look, TAIL-31-a 12-exit upright): the exit's 'Touch the door!' was cut at the screen's right edge.
// An in-game label drawn in the world stays inside the screen's safe margin on every phone size, upright and sideways.
type M = { a: number; b: number; c: number; d: number; e: number; f: number };
function fakeCtx(m: M, canvasW: number, textW: number) {
  return { canvas: { width: canvasW, clientWidth: canvasW / 2 }, getTransform: () => m, measureText: () => ({ width: textW }) } as unknown as CanvasRenderingContext2D;
}

test('an in-world label is moved inside the screen margin, never cut at either edge; one already inside is left where it is', async () => {
  const { safeLabelX, LABEL_MARGIN_CSS } = await import('./labelSafe.ts');
  // an upright phone: 412 css px at 2x = 824 device px, zoom 0.8 (a = 1.6 device px per local px), the door near the right edge
  const w = 824, a = 1.6, textW = 110;
  const atRight: M = { a, b: 0, c: 0, d: a, e: 800, f: 0 };
  const x = safeLabelX(fakeCtx(atRight, w, textW), 'Touch the door!', 0);
  const right = atRight.e + a * (x + textW / 2);
  assert.ok(right <= w - LABEL_MARGIN_CSS * 2 + 0.01, `right edge ${right.toFixed(1)} inside ${w - LABEL_MARGIN_CSS * 2}`);
  // at the left edge
  const atLeft: M = { a, b: 0, c: 0, d: a, e: 10, f: 0 };
  const xl = safeLabelX(fakeCtx(atLeft, w, textW), 'Touch the door!', 0);
  assert.ok(atLeft.e + a * (xl - textW / 2) >= LABEL_MARGIN_CSS * 2 - 0.01, 'left edge inside the margin');
  // in the middle: untouched
  const mid: M = { a, b: 0, c: 0, d: a, e: 400, f: 0 };
  assert.equal(safeLabelX(fakeCtx(mid, w, textW), 'Touch the door!', 0), 0);
  // a label wider than the screen is centred on it (never pushed off one side to save the other)
  const xw = safeLabelX(fakeCtx(atRight, w, 900), 'x', 0);
  assert.ok(Math.abs(atRight.e + a * xw - w / 2) < 0.01, 'too wide: centred');
});

test('words about a thing come only with at least half of it in the picture, off any side or corner, upright and sideways; every "Touch the door!" asks first', async () => {
  const { halfOnScreen, safeLabelX } = await import('./labelSafe.ts');
  const { gateWidth, GATE_H } = await import('./stageArt.ts');
  for (const [w, h] of [[780, 1688], [1688, 780], [640, 1564]]) for (const world of [1, 3, 5, 9]) {
    const a = 1.6, g = gateWidth(world), half = g / 2;
    assert.ok(g > 120 && g < 330, `world ${world}'s gate is ${g.toFixed(0)} wide`);
    // (its foot's middle at (e, f) on the canvas)
    const seen = (e: number, f: number) => halfOnScreen(Object.assign(fakeCtx({ a, b: 0, c: 0, d: a, e, f }, w, 110), { canvas: { width: w, height: h, clientWidth: w / 2 } }) as CanvasRenderingContext2D, -half, -GATE_H, half, 0);
    const at = `${w}x${h}, world ${world}`, mid = Math.min(h - 40, h / 2 + 200);
    assert.ok(seen(w / 2, mid), `${at}: whole`);
    // (off the right, the left: its middle is the edge)
    for (const [edge, out] of [[w, 1], [0, -1]]) {
      assert.ok(seen(edge - out * 4, mid), `${at}: a hair more than half in`);
      assert.ok(!seen(edge + out * 4, mid), `${at}: a hair less`);
      assert.ok(!seen(edge + out * (half * a + 60), mid), `${at}: out of the picture (the words slid in and stood there alone)`);
    }
    // (up over the top, and off a corner: half of a half is not half)
    assert.ok(seen(w / 2, (GATE_H * a) / 2 + 4) && !seen(w / 2, (GATE_H * a) / 2 - 4), `${at}: over the top`);
    assert.ok(!seen(w - half * a * 0.2, GATE_H * a * 0.6), `${at}: a corner of it`);
  }
  // (what the rule is there for: with the door 200 px off the right, the label alone was drawn inside the edge)
  const off = { a: 1.6, b: 0, c: 0, d: 1.6, e: 980, f: 800 };
  assert.ok(off.e + off.a * safeLabelX(fakeCtx(off, 780, 110), 'Touch the door!', 0) < 780, 'safeLabelX still slides it in');
  const fs = await import('node:fs'), dir = new URL('.', import.meta.url);
  const draws = fs.readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')).filter((f) => /(safeLabelX|fillText)\([^;]*Touch the door!|text = 'Touch the door!'/.test(fs.readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual(draws.sort(), ['sanctuaryDoor.ts', 'w5Look.ts'], 'who draws it');
  for (const f of draws) assert.match(fs.readFileSync(new URL(f, dir), 'utf8'), /if \(!halfOnScreen\(ctx/, `${f} asks first`);
});

// ENG-SWIM: sideways, "Touch the door!" came on under the score as the door came into view
test('a label at the height of the score steps aside of it, and is back over its thing further in; at any other height it stays', async () => {
  const { safeLabelX, SCORE_BOX, LABEL_MARGIN_CSS } = await import('./labelSafe.ts');
  // a phone sideways: 844 css px at 2x, the door's local px 1.6 device px
  const w = 1688, a = 1.6, textW = 110;
  const at = (e: number, f: number): number => { const m: M = { a, b: 0, c: 0, d: a, e, f }; return e + a * safeLabelX(fakeCtx(m, w, textW), 'Touch the door!', 0, 0); };
  const inTheRow = (SCORE_BOX.top + SCORE_BOX.bottom); // (device px at 2x: the row's middle)
  for (const e of [1688, 1600, 1500, 1450]) assert.ok(at(e, inTheRow) + (a * textW) / 2 <= w - SCORE_BOX.w * 2 + 0.01, `the door at ${e}: the words end at ${(at(e, inTheRow) + (a * textW) / 2).toFixed(1)}`);
  assert.equal(at(1200, inTheRow), 1200, 'further in: over the door');
  // under the plate and over it: only the edge's own margin
  for (const f of [(SCORE_BOX.bottom + 11) * 2, (SCORE_BOX.top - 11) * 2]) assert.ok(Math.abs(at(1688, f) + (a * textW) / 2 - (w - LABEL_MARGIN_CSS * 2)) < 0.01);
  // and it never jumps as the camera moves up or down past the plate
  let was = at(1688, 60);
  for (let f = 60; f < 320; f += 2) { const now = at(1688, f); assert.ok(Math.abs(now - was) <= 24, `${f}: ${was.toFixed(1)} to ${now.toFixed(1)}`); was = now; }
  // a label that gives no height is as it was
  assert.ok(Math.abs(1688 + a * safeLabelX(fakeCtx({ a, b: 0, c: 0, d: a, e: 1688, f: inTheRow }, w, textW), 'x', 0) + (a * textW) / 2 - (w - LABEL_MARGIN_CSS * 2)) < 0.01);
});
