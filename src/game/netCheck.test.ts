/**
 * THE LEVEL CHECK KNOWS NETS (ENG-45A piece 7; net.ts netJoins, levelCheck.ts 3c): a net joins every ledge he can take it from to every
 * ledge he can leave it onto (the vault at its top, or down at its foot), and nets hung side by side are one way. A net still tied up
 * counts as the net it will be (a knot frees it; the bots prove that on the toys). Every net toy (4-50..4-54) passes the check on both
 * settings; with the nets taken out, none of them does (the nets are the only way on).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { netJoins, NET, type Net } from './net.ts';
import type { Collectible } from './types.ts';
import { NET_TOY, netToyLayout } from './direct/netHarness.ts';
import { NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { NET_SLIT_TOY, netSlitToyLayout } from './direct/netSlitHarness.ts';
import { NET_TIME_TOY, netTimeToyLayout } from './direct/netTimeHarness.ts';
import { NET_CAUGHT_TOY, netCaughtToyLayout } from './direct/netCaughtHarness.ts';
import { NET_FAR_TOY, netFarToyLayout } from './direct/netFarHarness.ts';

const TOYS = [[NET_TOY, netToyLayout], [NET_KNOT_TOY, netKnotToyLayout], [NET_SLIT_TOY, netSlitToyLayout], [NET_TIME_TOY, netTimeToyLayout], [NET_CAUGHT_TOY, netCaughtToyLayout], [NET_FAR_TOY, netFarToyLayout]] as const;

test('a net joins the ledge under it to the ledge at its top, both ways only where he can take it; side by side nets are one way', () => {
  const ground = { x: 0, y: 700, width: 1000 };
  const ledge = { x: 1000, y: 300, width: 400 };
  const far = { x: 2000, y: 300, width: 400 };
  const net: Net = { id: 1, x0: 700, x1: 1000, top: 230, bottom: 700 };
  const j = netJoins([net], [ground, ledge, far]);
  assert.ok(j.some(([a, b]) => a === ground && b === ledge), 'up the net onto the ledge');
  assert.ok(j.some(([a, b]) => a === ledge && b === ground), 'and back down it');
  assert.ok(!j.some(([, b]) => b === far), 'never to a ledge it does not reach');
  const next: Net = { id: 2, x0: 1000, x1: 2000, top: 230, bottom: 500 };
  assert.ok(netJoins([net, next], [ground, ledge, far]).some(([a, b]) => a === ground && b === far), 'across the net beside it to the far ledge');
});

for (const [id, lay] of TOYS) {
  test(`${id}: the level check passes with its nets, both settings; without them it does not`, () => {
    for (const s of ['normal', 'easy'] as const) {
      setDifficulty(s);
      const st = layDirect(threadFixtureLevel(id), lay(s), s);
      assert.deepEqual(validateStage(st).errors, [], `${id} ${s}`);
      assert.notDeepEqual(validateStage({ ...st, nets: [] }).errors, [], `${id} ${s}: the nets are the way on`);
    }
    setDifficulty('normal');
  });
}

test('a pickup held on a net he gets onto is in reach, with no ledge beside it (he climbs past it); one past the net is not (ENG-NETREACH)', () => {
  setDifficulty('normal');
  const st = layDirect(threadFixtureLevel(NET_TOY), netToyLayout('normal'), 'normal');
  // (the tallest net, and a point in its mesh at least 150 px across from every ledge's end or more than 190 px above every ledge near it:
  //  the ledge rule alone never counts it)
  const n = [...(st.nets ?? [])].sort((a, b) => b.bottom - b.top - (a.bottom - a.top))[0];
  assert.ok(n, 'the toy has a net');
  const ledgeNear = (x: number, y: number) => st.platforms.some((p) => Math.max(0, p.x - x, x - (p.x + p.width)) <= 150 && p.y - y >= -14 && p.y - y <= 190);
  let at: { x: number; y: number } | undefined;
  for (let y = n.top + NET.hands; y < n.bottom - 40 && !at; y += 10) for (let x = n.x0 + 20; x <= n.x1 - 20 && !at; x += 10) if (!ledgeNear(x, y)) at = { x, y };
  assert.ok(at, `no point on net ${n.id} away from every ledge`);
  const petal = (x: number, y: number, id: number): Collectible => ({ id, x, y, type: 'flower', collected: false } as unknown as Collectible);
  const on = { ...st, collectibles: [...st.collectibles, petal(at.x, at.y, 9901)] };
  assert.deepEqual(validateStage(on).errors.filter((e) => e.includes('#9901')), [], `a petal on the net at (${at.x}, ${at.y})`);
  // (and one well out past the net's side, the same height, is still out of reach)
  const out = { ...st, collectibles: [...st.collectibles, petal(n.x1 + 400, at.y, 9902)] };
  if (!ledgeNear(n.x1 + 400, at.y)) assert.ok(validateStage(out).errors.some((e) => e.includes('#9902')), 'a petal in the air past the net counts as reached');
});
