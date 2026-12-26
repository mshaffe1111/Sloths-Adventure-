/**
 * NO CARD OVER A WARNING, NOR OVER HIS FEET AS HE IS PUT BACK (ENG-W6A; the lead, 12-23): Dot's card lay over the spear and his face (6-63), and over his
 * feet and the gap he had just missed (6-61). On the real engine, both shapes of the phone: what rings, and what comes up, is in the guide's view all the
 * way to its height, before it comes (GuideView.dangers); after a put-back his feet and the next gap are (GuideView.wants); a card put down by DotGuide's
 * own rule is off all of them, and one already lying there is seen, so DotGuide moves it. Planted, with the list empty, nobody sees it. (w5Danger.test.ts's way)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { RINGS_TOY, ringsRow, ringsToyLayout } from './direct/ringsHarness.ts';
import { LIGHT_TOY, lightRow, lightToyLayout } from './direct/waterLightHarness.ts';
import { twoRow, TWO_WATERS_TOY, twoWatersToyLayout } from './direct/swimHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { emptyGuideView, toScreenX, toScreenY, type GuideView } from './dotGuideView.ts';
import { BUBBLE_TAG_H, cardOnDanger, cardOnWant, dangerRects, fallbackSafeArea, lawRects, placeBubble, pokeyRect, wantRects } from './dotGuidePerch.ts';
import { RISERS } from './ringsUp.ts';
import type { RingsPiece } from './pieces/ringsPiece.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';

function onToy<T>(id: string, layout: (s: Setting) => DirectLayout, fn: () => T): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  setDifficulty('normal');
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
const H = 48, SHAPES = [[844, 390, 0.8], [390, 844, 0.89]] as const;
const width = (w: number) => Math.min(260, w - 60);
function seen(sim: RealPlay, [w, h, zoom]: (typeof SHAPES)[number]): GuideView {
  const v = (sim.e as unknown as { guideView(o: GuideView): GuideView }).guideView(emptyGuideView());
  return Object.assign(v, { cssW: w, cssH: h, zoom, camX: v.px - (w * (w > h ? 0.4 : 0.3)) / zoom, camY: v.py - (h * (w > h ? 0.55 : 0.52)) / zoom });
}
/** a card as DotGuide puts one down, by a Dot who hovers at (x, y) in the world */
const put = (v: GuideView, x: number, y: number) => placeBubble(toScreenX(v, x), toScreenY(v, y), width(v.cssW), H, fallbackSafeArea(v.cssW, v.cssH), [...dangerRects(v, []), pokeyRect(v)], ['above', 'left', 'right', 'below'], 26, [pokeyRect(v, 24)], 26, pokeyRect(v, 24), lawRects(v, [], 24), [], [], wantRects(v, []));
const over = (v: GuideView, b: { x: number; y: number }, x: number, y: number): boolean => { const sx = toScreenX(v, x), sy = toScreenY(v, y); return sx > b.x && sx < b.x + width(v.cssW) && sy > b.y - BUBBLE_TAG_H && sy < b.y + H; };
const drop = (sim: RealPlay, x: number, y: number) => { sim.p.x = x; sim.p.y = y; sim.p.vx = sim.p.vy = 0; sim.p.grounded = false; };

test('the rings and what comes up in them: in the view to their full height from the first ring on; a card keeps off, or is moved', () => {
  onToy(RINGS_TOY, ringsToyLayout, () => {
    const T = ringsRow('normal'), root = T.c.row.roots![0];
    for (const [x0, what, far] of [[T.first[0] - 110, 'fish', 0], [(root.x0 + root.x1) / 2, 'spear', 0], [T.b.row.x0 - 60, 'otter', T.b.gaps[2]]] as const) {
      const sim = new RealPlay(RINGS_TOY, 1);
      drop(sim, x0, 755);
      sim.safe = false;
      const q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'rings') as unknown as RingsPiece;
      const live = () => q.now.find((k) => k.phase !== 'quiet' && k.row.up === what && (!far || k.x === far));
      for (const phase of ['rings', 'hang'] as const) {
        let n = 0;
        while (live()?.phase !== phase && n++ < 300) sim.frame({});
        const at = live()!, high = at.y - RISERS[what].high + 20;
        // (two gaps on: only held sideways does he see it)
        for (const shape of far ? SHAPES.slice(0, 1) : SHAPES) {
          const v = seen(sim, shape), name = `${what}, ${phase}, ${shape[0]}x${shape[1]}`;
          for (const y of [at.y, high]) {
            assert.ok(v.dangers.some((b) => at.x > b.x0 && at.x < b.x1 && y >= b.y0 && y <= b.y1), `${name}: in the view at ${Math.round(at.y - y)} px up`);
            const bad = { x: toScreenX(v, at.x) - width(shape[0]) / 2, y: toScreenY(v, y) - H / 2 };
            assert.ok(cardOnDanger(v, bad.x, bad.y, width(shape[0]), H), `${name}: a card lying there is seen`);
            const c = put(v, at.x, y + 70 / v.zoom);
            assert.ok(!over(v, c, at.x, at.y) && !over(v, c, at.x, high) && !over(v, c, v.px, v.py - 50), `${name}: a card put down keeps off it, and off him`);
            // (down at the water the gap itself is kept clear too, OpenWaterPiece.guideWants; up where it hangs, only this list)
            if (y === high) assert.ok(!cardOnDanger({ ...v, dangers: [] }, bad.x, bad.y, width(shape[0]), H) && !cardOnWant({ ...v, dangers: [] }, bad.x, bad.y, width(shape[0]), H), `${name}: planted, the list empty: nobody sees it, and it stays there`);
          }
        }
      }
    }
  });
});

test('put back on his root: his feet and the next gap are clear of any card, both shapes', () => {
  onToy(TWO_WATERS_TOY, twoWatersToyLayout, () => {
    const T = twoRow('normal'), sim = new RealPlay(TWO_WATERS_TOY, 1);
    drop(sim, T.rootD[0] + 130, 765);
    for (let i = 0; i < 10; i++) sim.frame({});
    const hp = sim.p.hp;
    drop(sim, (T.grayC[0] + T.grayC[1]) / 2, 780);
    for (let i = 0; i < 20; i++) sim.frame({});
    assert.ok(sim.p.hp === hp - 1 && sim.p.grounded && sim.p.x < T.rootD[1], 'put back on the root before it');
    const gap = (T.grayC[0] + T.grayC[1]) / 2;
    for (const shape of SHAPES) for (const [x, y, what] of [[sim.p.x, sim.p.y - 2, 'his feet'], [gap, 784, 'the gap']] as const) {
      const v = seen(sim, shape), name = `${what}, ${shape[0]}x${shape[1]}`;
      assert.ok(cardOnWant(v, toScreenX(v, x) - width(shape[0]) / 2, toScreenY(v, y) - H / 2, width(shape[0]), H), `${name}: a card lying there is seen, and moved`);
      const c = put(v, x, y - 90 / v.zoom);
      assert.ok(!over(v, c, sim.p.x, sim.p.y - 2) && !over(v, c, gap, 784), `${name}: a card put down leaves them clear`);
    }
  });
});

test('waiting on the bank for a light: the water it falls on is clear of any card, open or shut, and so are his feet, both shapes', () => {
  onToy(LIGHT_TOY, lightToyLayout, () => {
    const T = lightRow('normal'), sim = new RealPlay(LIGHT_TOY, 1), light = T.d.lights[0], w = (sim.e as unknown as { openW: OpenWaterPiece }).openW as unknown as { lit: Array<Array<{ k: number }>> };
    drop(sim, T.d.x0 - 40, 765);
    let open = 0, shut = 0;
    for (let i = 0; i < 240; i++) {
      sim.frame({});
      if (!sim.p.grounded || i % 10) continue;
      const k = w.lit[w.lit.length - 1][0].k;
      if (k > 0.9) open++; else if (k < 0.1) shut++;
      for (const shape of SHAPES) {
        const v = seen(sim, shape), name = `${shape[0]}x${shape[1]}, step ${i}, open ${k.toFixed(1)}`, x = light - 60;
        assert.ok(cardOnWant(v, toScreenX(v, x) - width(shape[0]) / 2, toScreenY(v, 800) - H / 2, width(shape[0]), H), `${name}: a card on the light's water is seen, and moved`);
        const c = put(v, sim.p.x + 60, sim.p.y - 150);
        assert.ok(!over(v, c, x, 800) && !over(v, c, sim.p.x, sim.p.y - 2) && !over(v, c, sim.p.x, sim.p.y - 50), `${name}: a card put down leaves the water and him clear`);
      }
    }
    assert.ok(open > 3 && shut > 1, `seen open ${open} and shut ${shut}`);
  });
});

test('it comes up THROUGH the root he stands on: that root shivers while it rings, no other does, and it is still again after', () => {
  onToy(RINGS_TOY, ringsToyLayout, () => {
    const T = ringsRow('normal'), root = T.c.row.roots![0], sim = new RealPlay(RINGS_TOY, 1), w = (sim.e as unknown as { openW: OpenWaterPiece }).openW as unknown as { shakeX: number; shakeK: number };
    drop(sim, root.x0 + 90, 755);
    sim.safe = false;
    sim.p.invincibleTimer = 0;
    const saw: number[] = [];
    for (let i = 0; i < 40; i++) { sim.frame({}); if (!Number.isNaN(w.shakeX)) { assert.ok(w.shakeX > root.x0 && w.shakeX < root.x1); saw.push(w.shakeK); } }
    assert.ok(saw.length > 25 && saw[0] < 0.5 && Math.max(...saw) > 0.9, `it shivers, harder and harder: ${saw.length} steps`);
    for (let i = 0; i < 25; i++) sim.frame({});
    assert.ok(Number.isNaN(w.shakeX), 'and is still');
  });
});
