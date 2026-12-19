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
import { generateStage } from './stageGenerator.ts';
import { levelConfig } from './realPlay.ts';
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
  // (on the net toys, a point in a net's mesh that no other rule counts: no ledge within 1200 px across whose top is less than 190 px under
  //  it or anywhere above it (the ledge rule, and a glide's flowers below a ledge), no trunk, rope or warm air)
  const far = (st: ReturnType<typeof layDirect>, x: number, y: number) =>
    st.platforms.every((p) => Math.max(0, p.x - x, x - (p.x + p.width)) > 1200 || p.y - y > 190) &&
    st.vines.every((v) => Math.abs(v.x - x) > 400) && (st.ropes ?? []).every((r) => x < r.x0 - 400 || x > r.x1 + 400);
  let found: { st: ReturnType<typeof layDirect>; n: Net; x: number; y: number; id: string } | undefined;
  setDifficulty('normal');
  // (the toys are too small to hold such a point; 4-5's tall nets do)
  const stages: Array<[string, ReturnType<typeof layDirect>]> = [...TOYS.map(([id, lay]) => [id, layDirect(threadFixtureLevel(id), lay('normal'), 'normal')] as [string, ReturnType<typeof layDirect>]), ['4-5', generateStage({ ...levelConfig('4-5'), unlocked: true }, 'normal')]];
  for (const [id, st] of stages) {
    for (const n of st.nets ?? []) for (let y = n.top + NET.hands; y < n.bottom && !found; y += 10) for (let x = n.x0 + 20; x <= n.x1 - 20 && !found; x += 10) if (far(st, x, y)) found = { st, n, x, y, id };
    if (found) break;
  }
  assert.ok(found, 'no net toy, nor 4-5, has a point on a net that no other rule counts');
  const { st, x, y } = found;
  const petal = (px: number, id: number): Collectible => ({ id, x: px, y, type: 'flower', collected: false } as unknown as Collectible);
  const errs = (c: Collectible) => validateStage({ ...st, collectibles: [...st.collectibles, c] }).errors.filter((e) => e.includes(`#${c.id} `));
  assert.deepEqual(errs(petal(x, 9901)), [], `${found.id}: a petal on net ${found.n.id} at (${x}, ${y})`);
  // (and one in the air well past the net's side, the same height, is out of reach)
  const out = [300, 450, 600, 800, 1000, 1300, 1600].flatMap((d) => [found!.n.x1 + d, found!.n.x0 - d]).find((q) => far(st, q, y) && (st.nets ?? []).every((m) => q < m.x0 - 300 || q > m.x1 + 300));
  assert.ok(out !== undefined, 'every point past the net, at that height, is near something else');
  assert.equal(errs(petal(out, 9902)).length, 1, 'a petal in the air past the net counts as reached');
});
