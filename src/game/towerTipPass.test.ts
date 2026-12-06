// R-165.664 (KIT-W3a-aj found it on the 3-1 preview, seed 7 sideways): on a TOWER a rolled stage tip about one spot never went, because
// its moment was judged by x alone (StageHint.passX) and a tower's storeys share their x: 'Then drop! Little drops don't hurt.'
// (3-1.teach.drop, the still brick's second shelf) held Dot's bubble at the first trunk-down, 1,600 px under its shelf, and the climb-down
// line waited behind it. Now a tower's rolled tip goes once he stands on the ground PAST its section's height band (StageHint.band) the
// way the stage travels (engine.ts passTips): below it going down. Planted on the real listed 3-1 (a down tower), on the real engine:
//   RED before: said in its band, then stood on a floor far under the band, it never passed;
//   GREEN: it passes (the engine says so, as Dot's guide hears it: realPlay.ts `passed`), and NOT while he still stands in the band.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { W3_TIPS } from './gen2/worlds/w3.ts';

const DROP = W3_TIPS['3-1.teach.drop'];

test("3-1 (a down tower): Dot's 'Then drop!' tip goes once he stands on the ground under its section's band, never while he is in it", () => {
  const rp = new RealPlay('3-1', 0);
  const e = rp.e as unknown as { player: { x: number; y: number; vx: number; vy: number; height: number }; proto: { hints: Array<{ text: string; x: number; band?: readonly [number, number] }> } };
  const h = e.proto.hints.find((q) => q.text === DROP);
  assert.ok(h?.band, "3-1's drop tip is laid, with its section's band");
  const [top, bottom] = h.band;
  // (a floor inside the band at the tip's x, his feet on it: the tip is said)
  const floorIn = rp.platforms.filter((p) => p.type === 'solid' && p.y > top + 40 && p.y < bottom - 40 && p.x <= h.x && p.x + p.width >= h.x).sort((a, b) => a.y - b.y)[0];
  assert.ok(floorIn, 'a floor in the band under the tip');
  // (set down standing on a floor, then left to rest there, no thumbs: the engine grounds him)
  const stand = (x: number, y: number, frames: number) => {
    e.player.x = x + 2;
    e.player.y = y - e.player.height;
    e.player.vx = 0;
    e.player.vy = 0;
    for (let i = 0; i < frames; i++) rp.frame({});
  };
  stand(h.x, floorIn.y, 40);
  assert.ok(rp.said.some((l) => l.text === DROP), 'the drop tip is said in its band');
  stand(h.x, floorIn.y, 60);
  assert.ok(!rp.passed.some((l) => l.text === DROP), 'not passed while he stands in its band');
  // (a floor well under the band: the moment has passed)
  const below = rp.platforms.filter((p) => p.type === 'solid' && p.y > bottom + 150 && p.width >= 120).sort((a, b) => a.y - b.y)[0];
  assert.ok(below, 'a floor under the band');
  stand(below.x + below.width / 2, below.y, 30);
  assert.ok(rp.passed.some((l) => l.text === DROP), `passed once he stands at y ${Math.round(below.y)}, under the band's bottom ${bottom}`);
});
