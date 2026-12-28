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
  for (const f of draws) assert.match(fs.readFileSync(new URL(f, dir), 'utf8'), /if \((!call \|\| )?!halfOnScreen\(ctx/, `${f} asks first`);
});

test('the open door calls only while he is on its own floor, in every stage of every world: not from the room under it, not over a gap, not on a climb up to it', async () => {
  const { doorCallShown, doorFloor, onDoorFloor, DOOR_FLOOR } = await import('./sanctuaryDoor.ts');
  assert.deepEqual([{ here: true }, {}, { here: false }, { here: true, touched: true }, { here: true, isLocked: true }].map(doorCallShown), [true, false, false, false, false]);
  const P = (x: number, y: number, width: number) => ({ x, y, width }), f = doorFloor([P(0, 500, 200), P(201, 500, 300), P(560, 500, 300), P(0, 700, 900)], 300, 500 - DOOR_FLOOR)!;
  assert.deepEqual([f.x0, f.x1], [0, 501], 'what joins on, not past a gap');
  assert.deepEqual([[20, 500], [510, 500], [700, 500], [300, 700], [300, 440]].map(([x, y]) => onDoorFloor(f, x, y)), [true, true, false, false, false]);
  await import('./headlessDom.ts');
  const { generateStage } = await import('./stageGenerator.ts'), { generateAllLevels } = await import('./worldsData.ts');
  let doors = 0;
  for (const l of generateAllLevels()) {
    const st = generateStage({ ...l, unlocked: true }, 'normal'), c = st.collectibles.find((q) => q.type === 'exit_totem');
    if (!c) continue;
    // (a level of rounds, 8-10: the last round ends it, and its shrine hangs unseen behind the last wood's far trunk, where nobody can stand to read anything: that is what is asked of it)
    if (st.monarch) { assert.ok(c.x > Math.max(...st.monarch.map((r) => r.x1)), `${l.id}: its shrine is past the last wood`); continue; }
    doors++;
    const own = doorFloor(st.platforms, c.x, c.y);
    assert.ok(own && Math.max(c.x - own.x0, own.x1 - c.x) >= 90, `${l.id}: the door's floor is found, with a walk on it to read the words by`);
  }
  assert.ok(doors > 80, `${doors} doors`);
  // (the real engine: 5-9's door from the floor of a room before it, then on its own floor, a hop, and back)
  const { RealPlay } = await import('./realPlay.ts');
  let seats = 0;
  for (const id of ['5-9', '1-2', '9-2']) {
    const sim = new RealPlay(id, 1), c = sim.collectibles.find((q) => q.type === 'exit_totem')!, plats = (sim.e as unknown as { platforms: Array<{ x: number; y: number; width: number; type: string }> }).platforms;
    const own = doorFloor(plats, c.x, c.y)!, dir = c.x - own.x0 > own.x1 - c.x ? -1 : 1;
    const other = plats.filter((q) => q.type === 'solid' && q.width > 120 && Math.abs(q.y - own.y) > 60).sort((a, b) => Math.abs(a.x + a.width / 2 - c.x) - Math.abs(b.x + b.width / 2 - c.x))[0];
    sim.stand(other.x + other.width / 2, other.y); sim.frame(); sim.frame();
    assert.equal(!!c.here, false, `${id}: on another floor it does not call`);
    // (a level whose last room has his own chair: the door is quiet on its very floor till he has sat, and calls once he has: w5Rooms.ts free)
    const rooms = (sim.e as unknown as { w5?: { rooms?: { free: boolean; row: { crowd?: { x: number; floor: number } } } } }).w5?.rooms, seat = rooms?.row.crowd;
    if (seat) {
      seats++;
      sim.stand(c.x + dir * 80, own.y); sim.frame(); sim.frame();
      assert.ok(sim.p.grounded && onDoorFloor(own, sim.p.x, sim.p.y) && !rooms!.free, `${id}: on the door's floor, and he has not sat`);
      assert.equal(!!c.here, false, `${id}: before he has sat it does not call`);
      // (he walks to his chair and stands, and nothing is done for him from here: he sits, sees what there is to see, and is up again)
      sim.stand(seat.x, seat.floor);
      let sat = 0;
      for (; !rooms!.free && sat < 60 * 30; sat++) { sim.frame(); if (!rooms!.free) assert.equal(!!c.here, false, `${id}: nor while he sits`); }
      assert.ok(rooms!.free, `${id}: he has sat, after ${(sat / 30).toFixed(1)} s`);
    }
    sim.stand(c.x + dir * 80, own.y); sim.frame(); sim.frame();
    assert.equal(c.here, true, `${id}: on its own it does${seat ? ', once he has sat' : ''}`);
    if (seat) assert.ok(doorCallShown(c), `${id}: and its words are drawn`);
    let air = 0;
    for (let i = 0; i < 12; i++) { sim.frame({ jump: true, press: i === 0 }); if (!sim.p.grounded) air++; assert.equal(c.here, true, `${id}: and through a hop`); }
    assert.ok(air > 3, `${id}: he hopped`);
    // (off that floor again it is quiet, sat or not)
    sim.stand(other.x + other.width / 2, other.y); sim.frame(); sim.frame();
    assert.equal(!!c.here, false, `${id}: off it, quiet again`);
  }
  assert.equal(seats, 1, 'one of the three is a level with a chair of his own');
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
