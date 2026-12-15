/**
 * THE THING A WANT WAITS FOR IS EASY TO FIND (ENG-CAM39 job 16; Matt on 3-9, 12-14: "I literally could not find it. It took me 10 minutes").
 *  - the edge marker (edgeMarker.ts thingMark): while he is in the want's room and its thing is off his screen and not carried, a marker
 *    at the edge on its side, at its height, clear of the HUD's band, the pad's and Dot's card; none on the screen, carried, or outside;
 *  - in the real engine (the pangolin toy 3-79, a `gives` row): the kit lists the pup with its room's span (puzzlePlay.ts wantThings) until
 *    it is given; it glows (the pickups' ring, readable.ts drawAura, drawn by the kit's drawBack) while it lies, and not once he holds it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { CLEAR_BOTTOM, CLEAR_TOP, MARK_EDGE, MARK_R, MARK_TIP, thingMark, type MarkView, type ThingMark } from './edgeMarker.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANGOLIN_ROW as T, PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';
import type { WantThing } from './puzzlePlay.ts';

const view = (camX: number, camY: number, w = 390, h = 844, zoom = 0.86): MarkView => ({ camX, camY, vw: w / zoom, vh: h / zoom, zoom, w, h, ins: { top: 0, right: 0, bottom: 0, left: 0 } });
const thing = (x: number, y: number, held = false) => ({ x, y, held, x0: 4700, x1: 6800 });

test('the edge marker: in the room with the thing off the screen, at the edge on its side and its height, clear of the HUD and the pad', () => {
  const m: ThingMark = { side: 1, x: 0, y: 0 };
  const v = view(5250, 400);
  // (by the mum: the pup 750 world px to the east, off the screen)
  assert.ok(thingMark(thing(6400, 876), 5560, v, m), 'shown by the mum');
  assert.equal(m.side, 1);
  assert.equal(m.x, v.w - MARK_EDGE - MARK_TIP - MARK_R, 'at the right edge');
  assert.ok(Math.abs(m.y - (876 - 400) * v.zoom) < 1, 'at its height');
  // (its height clamped clear of the HUD's band and the pad's)
  assert.ok(thingMark(thing(6400, 300), 5560, v, m) && m.y === CLEAR_TOP + MARK_R, 'under the HUD band when the thing is high');
  assert.ok(thingMark(thing(6400, 1600), 5560, v, m) && m.y === v.h - CLEAR_BOTTOM - MARK_R, 'over the pad when it is low');
  // (to the west: the left edge)
  const w: ThingMark = { side: 1, x: 0, y: 0 };
  assert.ok(thingMark(thing(4800, 876), 5560, view(5000, 400), w) && w.side < 0 && w.x === MARK_EDGE + MARK_TIP + MARK_R, 'west: the left edge');
});

test('no marker on the screen, carried, or outside its room; off Dot\'s card when it can be, none when it cannot', () => {
  const m: ThingMark = { side: 1, x: 0, y: 0 };
  const v = view(5250, 400);
  assert.equal(thingMark(thing(5400, 876), 5560, v, m), false, 'on the screen (its whole body)');
  assert.equal(thingMark(thing(6400, 876, true), 5560, v, m), false, 'carried');
  assert.equal(thingMark(thing(6400, 876), 4600, v, m), false, 'he is outside its room');
  // (Dot's card over the marker's spot: it steps down or up the edge, off the card)
  const card = { x0: 250, y0: 360, x1: 390, y1: 460 };
  const onCard = (x: number, y: number) => x >= card.x0 && x <= card.x1 && y >= card.y0 && y <= card.y1;
  assert.ok(thingMark(thing(6400, 876), 5560, v, m, onCard), 'shown, off the card');
  const R = MARK_R + MARK_TIP;
  assert.ok(m.y - R > card.y1 || m.y + R < card.y0, `clear of the card (y ${m.y})`);
  // (a card down the whole edge: no marker at all, never one over her card)
  assert.equal(thingMark(thing(6400, 876), 5560, v, m, (x) => x >= 250), false, 'no room off the card: none');
});

test('real engine, the pangolin toy: the kit lists the pup with its room until it is given; it glows lying, not held', () => {
  DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
  try {
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    type Kit = { wantThings(o: WantThing[]): number; drawBack(ctx: unknown, view: { x0: number; x1: number }): void; rooms: Array<{ items: Array<{ variant: string; mode: string; taken?: boolean }> }>; held: { room: number; item: number } | null };
    const kit = (r.e as unknown as { kit: Kit }).kit;
    const buf: WantThing[] = [];
    assert.equal(kit.wantThings(buf), 1, 'one thing waited for');
    assert.equal(buf[0].variant, 'pup');
    assert.ok(Math.abs(buf[0].x - T.pup) < 2 && !buf[0].held, 'the pup, lying where it was laid');
    assert.ok(buf[0].x0 <= T.room[0] + 1 && buf[0].x1 >= T.room[1] - 1, `its room's span (${buf[0].x0}..${buf[0].x1})`);
    // (the glow: the pickups' ring drawn by drawAura while it lies)
    const auras = () => {
      let n = 0;
      const ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? () => { if (/drawAura/.test(new Error().stack ?? '')) n++; } : k === 'canvas' ? { width: 1, height: 1 } : typeof k === 'string' && /^(create|get)/.test(k) ? () => ({ addColorStop() {}, a: 1, d: 1, e: 0, f: 0 }) : () => {}), set: () => true });
      kit.drawBack(ctx, { x0: -1e6, x1: 1e6 });
      return n;
    };
    assert.ok(auras() > 0, 'it glows while it lies');
    const ri = kit.rooms.findIndex((q) => q.items.some((it) => it.variant === 'pup'));
    const ii = kit.rooms[ri].items.findIndex((it) => it.variant === 'pup');
    kit.rooms[ri].items[ii].mode = 'held';
    kit.held = { room: ri, item: ii };
    assert.equal(auras(), 0, 'no glow once he holds it');
    assert.ok(kit.wantThings(buf) === 1 && buf[0].held, 'listed as carried (no marker)');
    kit.rooms[ri].items[ii].taken = true;
    assert.equal(kit.wantThings(buf), 0, 'given: not listed');
  } finally {
    delete DIRECT_LEVELS[PANGOLIN_TOY];
  }
});
