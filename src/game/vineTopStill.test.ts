/**
 * ENG-SPIRE2 job 3 (vineTop.ts vineTopFaults): A CLIMBING VINE'S TOP STANDS ON STILL GROUND. 4-9's back-up vine at x 6000 topped out on
 * run A's third crumbling ledge (5890..6000): with the ring catch making that ledge whole after every fall, the climb stood him on it and it
 * broke under him (ENG-SPIRECRUMBLE's find, the lead's ruling 12-19). The check reads the wood the engine's own vault lands on (vaultWood:
 * ledgeOut's reading, which engine.ts's vault reads through vaultSide), proven here on a toy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { vineTopFaults, vaultWood, CLIMB_CLEAR } from './vineTop.ts';
import type { Platform, Vine } from './types.ts';

const ledge = (id: number, x0: number, x1: number, y: number, type: Platform['type'] = 'solid'): Platform => ({ id, x: x0, y, width: x1 - x0, height: 24, type }) as Platform;
const trunk = (id: number, x: number, topY: number, bottomY: number, vineType: Vine['vineType'] = 'tree_climb'): Vine => ({ id, x, topY, bottomY, swaySpeed: 1.1, swayPhase: 0, vineType }) as Vine;

// (4-9's case: a vine standing at a ledge's right end, the floor 270 below; the ledge 110 wide)
const FLOOR = ledge(1, 5000, 7000, 1860);
const V = trunk(1, 6000, 1590, 1860);

test('a climbing vine whose top vaults onto a crumbling ledge is a fault (RED); onto still ground, none (GREEN)', () => {
  const crumble = ledge(2, 5890, 6000, 1590, 'fragile');
  const red = vineTopFaults([V], [FLOOR, crumble]);
  console.log(`# red: ${red.join(' | ')}`);
  assert.equal(red.length, 1);
  assert.match(red[0], /x 6000 .*vaults left onto a crumbling platform \(x 5890\.\.6000, y 1590\)/);
  const still = ledge(2, 5890, 6000, 1590, 'solid');
  assert.deepEqual(vineTopFaults([V], [FLOOR, still]), [], 'still ground');
});

test('only the wood the vault can reach counts: a crumble further than VAULT_GAP out, a swinging liana, a broken ledge: none', () => {
  // (wood beginning past the vault's reach: 60 px out with nothing nearer)
  assert.deepEqual(vineTopFaults([V], [FLOOR, ledge(2, 6060, 6200, 1590, 'fragile')]), []);
  // (a swinging liana has no top to stand on)
  assert.deepEqual(vineTopFaults([trunk(1, 6000, 1590, 1860, 'swing_liana')], [FLOOR, ledge(2, 5890, 6000, 1590, 'fragile')]), []);
  // (a cleared vine: its bough begins CLIMB_CLEAR out, and a crumble there is still counted)
  const cleared = ledge(2, 6000 + CLIMB_CLEAR, 6200, 1590, 'fragile');
  assert.deepEqual(vaultWood(V, [cleared], 1).map((q) => q.id), [2]);
  assert.equal(vineTopFaults([V], [cleared]).length, 1);
  // (a run of still wood that runs on into a crumble within the vault's reach: counted)
  assert.equal(vineTopFaults([V], [ledge(2, 6010, 6080, 1590), ledge(3, 6080, 6150, 1590, 'fragile')]).length, 1);
});
