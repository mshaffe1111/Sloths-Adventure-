/**
 * HOW HIGH HE IS (ENG-LIGHT, 12-22; highBackdrop.ts): up a World 5 climb the ground stays where it is in the world, and the tops of the forest stand
 * under him with no edge and no empty band; a stage with no crown row has none of it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { drawHigh, HIGH, highOf, highReady, highTop, rowAt, type Climb } from './highBackdrop.ts';
import { stripTop } from './scenery.ts';

const C: Climb = { floor: 5900, rise: 5290, from: 340, over: 420 };
/** views in world px: phones upright and sideways, and the strips' scale in each (engine.ts stripVh) */
const VIEWS = [[440, 952], [440, 782], [690, 1493], [1099, 508], [1200, 540]].map(([vw, vh]) => ({ vw, vh, ps: Math.min(vh, vh > vw ? (540 * vw) / 440 : vh) / 720 }));
/** the camera's top with him standing `up` px over his ground, his feet two thirds down the view */
const cam = (up: number, vh: number) => C.floor - up - vh * 0.6;

test('at his ground, and on a stage that does not climb, there is nothing of it', () => {
  for (const { vw, vh, ps } of VIEWS) {
    assert.equal(highOf(null, 100, vw, vh, ps), null);
    assert.equal(highOf(C, cam(0, vh), vw, vh, ps), null, `${vw}x${vh}: at the start`);
  }
  const rows = Object.values(DIRECT_LEVELS).filter((l) => l.layouts.some((q) => q.normal.crown)).map((l) => l.id);
  assert.deepEqual(rows.filter((id) => /^[1-9]-\d$/.test(id)), ['5-5', '5-7', '5-9'], 'the levels with a crown row');
  assert.equal(highReady(), false, 'and with no pictures in, the old ground stays');
});

test('the ground sinks as he climbs, a little for every px, and is out of the view by the time the tops are in', () => {
  for (const { vw, vh, ps } of VIEWS) {
    let was = { near: 0, far: 0, k: 0, u: 0 };
    for (let up = 0; up <= C.rise; up += 10) {
      const q = highOf(C, cam(up, vh), vw, vh, ps);
      if (!q) continue;
      for (const i of ['near', 'far', 'k', 'u'] as const) assert.ok(q[i] >= was[i] && q[i] - was[i] <= (i === 'k' ? 0.05 : i === 'u' ? 0.01 : 10), `${vw}x${vh}, ${up} up: ${i} from ${was[i]} to ${q[i]}`);
      was = q;
      if (q.k < 1) continue;
      // (the near strip's grass line, 72 hundredths down it, under the near row of tops: no floor behind him)
      const near = stripTop('near', vh, ps, q.near);
      assert.ok(near.top + 0.72 * near.dh > rowAt('front', q, vh, ps, 455).top, `${vw}x${vh}, ${up} up: the forest floor still shows`);
    }
    assert.ok(was.u > 0.8 && was.k === 1);
    // (a level of hills, whose tops come in late: its ground stays till a little before)
    const hills = { ...C, from: 880, over: 200 };
    assert.equal(highOf(hills, C.floor - 500 - vh * (vh > vw ? HIGH.rest.tall : HIGH.rest.wide), vw, vh, ps)!.near, 0);
  }
});

test('the tops always stand under the middle of the view, the near row over the far one, and lower the higher he is', () => {
  for (const { vw, vh, ps } of VIEWS) for (let up = 400; up <= C.rise; up += 100) {
    const q = highOf(C, cam(up, vh), vw, vh, ps);
    if (!q) continue;
    const b = rowAt('back', q, vh, ps, 402), f = rowAt('front', q, vh, ps, 455);
    assert.ok(b.top >= vh * 0.46 && f.top > b.top + vh * 0.1 && f.top < vh * 0.84);
  }
  assert.ok(HIGH.back.par < HIGH.front.par);
});

test('under a row there is no gap to the foot of the view: each goes on down in its own last colour', () => {
  const g = globalThis as { Image?: unknown };
  const had = g.Image;
  g.Image = class { naturalWidth = 0; naturalHeight = 0; complete = true; onload: (() => void) | null = null; decode = () => Promise.resolve(); addEventListener(k: string, fn: () => void) { if (k === 'load') setTimeout(fn, 0); } set src(v: string) { const back = v.includes('back'); this.naturalWidth = back ? 1620 : 1820; this.naturalHeight = back ? 402 : 455; setTimeout(() => this.onload?.(), 0); } };
  return (async () => {
    try {
      highReady();
      for (let i = 0; i < 40 && !highReady(); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(highReady());
      for (const { vw, vh, ps } of VIEWS) for (const up of [900, 2500, 5200]) for (const camX of [0, 733.4, 2511]) {
        const rects: number[][] = [];
        const ctx = { drawImage: (_: unknown, ...n: number[]) => rects.push([n[4], n[5], n[4] + n[6], n[5] + n[7]]), fillRect: (x: number, y: number, w: number, h: number) => rects.push([x, y, x + w, y + h]) } as unknown as CanvasRenderingContext2D;
        const q = highOf(C, cam(up, vh), vw, vh, ps)!;
        drawHigh(ctx, q, camX, vw, vh, ps, 1.77, { a: 'evening', b: 'evening', k: 0 });
        const top = rowAt('back', q, vh, ps, 402).top;
        for (let x = 3; x < vw; x += 37) for (let y = top + 2; y < vh; y += 9) assert.ok(rects.some((r) => r[0] <= x && r[2] >= x && r[1] <= y && r[3] >= y), `${vw}x${vh}, ${up} up: nothing at ${x}, ${y.toFixed(0)}`);
      }
      // (the picture steps sharper: one row is cut anew a frame, the other still drawn from its old size, scaled into the same place: remake.ts, REL-51)
      const { newFrame, noFrames } = await import('./remake.ts');
      const { vw, vh, ps } = VIEWS[0], q = highOf(C, cam(2500, vh), vw, vh, ps)!, seen = new Set<unknown>();
      const frame = (dpr: number) => {
        newFrame();
        const at: string[] = [], sizes = new Set<number>();
        let cut = 0;
        const ctx = { drawImage: (cv: unknown, ...n: number[]) => { if (!seen.has(cv)) { seen.add(cv); cut++; } at.push([n[4], n[5]].map((v) => v.toFixed(1)).join()); sizes.add(+(n[2] / (n[6] * dpr)).toFixed(2)); }, fillRect() {} } as unknown as CanvasRenderingContext2D;
        drawHigh(ctx, q, 100, vw, vh, ps, dpr, { a: 'evening', b: 'evening', k: 0 });
        return { cut, at: at.length, sizes: [...sizes].sort() };
      };
      for (let i = 0; i < 3; i++) frame(1.5);
      assert.deepEqual(frame(1.5).sizes, [1], 'each px of it a px of the screen');
      const steps = [frame(2), frame(2), frame(2)];
      assert.deepEqual(steps.map((r) => r.cut), [1, 1, 0], 'two rows, one a frame');
      assert.deepEqual(steps.map((r) => r.sizes), [[0.75, 1], [1], [1]], 'the one that waits is drawn from its old size');
      assert.ok(steps.every((r) => r.at === steps[2].at), 'and nothing is left out meanwhile');
      noFrames();
    } finally {
      g.Image = had;
    }
  })();
});

test('its pictures are in the game, and small', () => {
  for (const n of ['back', 'front']) assert.ok(fs.statSync(new URL(`../assets/backdrops/w5high-${n}.webp`, import.meta.url)).size < 200_000);
});

test('a level may keep its great trees to the very top (the crown row\'s `trees`): 5-9 does, and their strip never ends over the tops they stand in', () => {
  const asks = Object.values(DIRECT_LEVELS).filter((l) => /^[1-9]-\d$/.test(l.id) && l.layouts.some((q) => q.normal.crown?.trees || q.easy.crown?.trees));
  assert.deepEqual(asks.map((l) => l.id), ['5-9']);
  for (const q of asks[0].layouts) assert.ok(q.normal.crown!.trees && q.easy.crown!.trees, 'both settings');
  for (const { vw, vh, ps } of VIEWS) {
    assert.equal(highOf(C, cam(900, vh), vw, vh, ps)!.trees, false);
    for (let up = 800; up <= C.rise; up += 50) {
      const q = highOf({ ...C, trees: true }, cam(up, vh), vw, vh, ps)!, mid = stripTop('mid', vh, ps, 0), row = rowAt('back', q, vh, ps, 402);
      assert.equal(q.trees, true);
      if (q.k === 1) assert.ok(mid.top + mid.dh >= row.top + 108 * HIGH.back.size * ps, `${vw}x${vh}, ${up} up: the trees end at ${(mid.top + mid.dh).toFixed(0)}, over the tops at ${row.top.toFixed(0)}`);
    }
  }
});

test('over a drop up there a bank of haze stands among the tops (scenery.ts `topped`): from under their crowns, before the near row begins', () => {
  // (5-5's dusk end sideways, x 21090 to 22200: they lay bare as one level band under his boughs: DIRECT-55 and the lead, 12-23)
  const src = fs.readFileSync(new URL('./scenery.ts', import.meta.url), 'utf8'), tops = Number(/tops: (0\.\d+) \}/.exec(src)![1]);
  assert.equal(src.match(/topsStop\(\)\); topped\(\); \}/g)?.length, 2, 'after the tops are drawn, by x and by height');
  for (const { vw, vh, ps } of VIEWS) for (let up = 800; up <= C.rise; up += 100) {
    const q = highOf(C, cam(up, vh), vw, vh, ps)!, back = rowAt('back', q, vh, ps, 402).top;
    assert.equal(highTop(q, vh), back);
    assert.ok(highTop(q, vh) + tops * vh > back && highTop(q, vh) + tops * vh <= rowAt('front', q, vh, ps, 455).top + 0.01 * vh, `${vw}x${vh}, ${up} up`);
  }
});
