/** HIS PAWS CLOSE ON THE NET (READ-2's 5-7, the lead 12-23): at the top row of any net his upper paw was drawn 28 to 45 px over the rope. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NET } from './net.ts';
import { HERO_CLIPS } from './heroClipsData.ts';
import { CLIMB_PAW, cordAt, easePaws, pawOver, pawsTo } from './netPaws.ts';

const net = { top: 1000, bottom: 1400 };
const paw = (y: number, u: number, dy: number) => y + dy - pawOver(u);

test('at the top row, all through the cycle, his upper paw closes on the top rope; without the cure it is over it', () => {
  const y = net.top + NET.hands;
  for (let i = 0; i < 60; i++) {
    const u = i / 60;
    assert.ok(net.top - paw(y, u, 0) > 15, 'as he was drawn: over the rope (the check sees it)');
    assert.ok(Math.abs(paw(y, u, pawsTo(net, y, u, true)) - net.top) < 0.01, `across, u ${u}`);
    assert.ok(Math.abs(paw(y, u, pawsTo(net, y, u, false)) - net.top) < 0.01, `up against the top, u ${u}`);
  }
});

test('lower down, going across or hanging still, it closes on a cord of the mesh, a little up or down; climbing up or down he is drawn as he was', () => {
  for (let y = net.top + NET.hands; y <= net.bottom; y += 3) for (const u of [0, 0.2, 0.55, 0.9]) {
    const cord = cordAt(net, y), at = paw(y, u, pawsTo(net, y, u, true));
    assert.ok(cord === net.top || (cord - net.top - 16) % 32 === 0, 'a cord of the mesh');
    if (y + 60 < net.bottom) assert.ok(Math.abs(at - cord) < 0.01, `y ${y}: paw ${at}, cord ${cord}`);
    if (y > net.top + 125) {
      assert.ok(Math.abs(pawsTo(net, y, u, true)) < 28, `y ${y}: moved ${pawsTo(net, y, u, true)}`);
      assert.equal(pawsTo(net, y, u, false), 0);
    }
  }
});

test('it is eased, never a jump, and the clip it was measured on is the one he climbs with', () => {
  let d = 0;
  for (let i = 0; i < 30; i++) {
    const n = easePaws(d, 40, 1 / 60);
    assert.ok(n - d < 9.5);
    d = n;
  }
  assert.equal(d, 40);
  assert.equal(CLIMB_PAW.length, HERO_CLIPS['move-climb'].n);
  // (his feet never far under a net no taller than he is)
  assert.ok(pawsTo({ top: 0, bottom: 80 }, 72, 0, true) <= 18);
});

test('the picture only: the engine gives it to where he is drawn, never to where he is', () => {
  const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.equal(src.match(/this\.netPaw\b/g)?.length, 4, 'worked out once, drawn once');
  assert.match(src, /const drawDy = [^\n]+ \+ this\.netPaw;/);
});
