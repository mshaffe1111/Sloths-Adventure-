/**
 * ENG-36H: on a stage whose things come from search ferns (GeneratedStage.searchFerns, holds 'thing'), the goal plaque's slots show the
 * things he found, in the order he found them, from the count chip's own data and pictures (engine.ts countChip, thingArt.ts); an empty
 * slot is one plain hollow, the same for every slot. A stage without fern things (3-2's hunt, every other World 3 relic hunt) is exactly
 * as before (stagePlan.ts relicArt). And World 3's old keepsakes (relicArt) are never drawn for a thing in a search fern (vectorArt.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo, type FernFinds } from './goalInfo.ts';
import { relicArt } from '../../game/stagePlan.ts';
import { THINGS } from '../../game/fernPiece.ts';
import { drawCollectible } from '../../game/vectorArt.ts';
import type { Collectible } from '../../game/types.ts';

const cfg = (o: object) => ({ id: '3-88', worldIndex: 3, miniIndex: 6, objectiveType: 'relic_hunt', targetCount: 2, ...o });
// (3-6's things in stage order: the path's thimble, spectacles and button tin, the hidden brooch and locket; fernPiece.ts THINGS)
const things = ['thimble', 'spectacles', 'buttontin', 'brooch', 'locket'] as const;
const finds = (...found: string[]): FernFinds => ({ things, found });

test('a fern-things stage: every slot is empty (one plain hollow) before a find, and names nothing', () => {
  const g = goalInfo(cfg({}), false, undefined, finds());
  for (let i = 0; i < 2; i++) assert.deepEqual(g.slotIcon(i), { kind: 'thing', id: null });
  // (the same hollow in every slot: an empty slot never tells which thing is still out there)
  assert.deepEqual(g.slotIcon(0), g.slotIcon(1));
});

test('a fern-things stage: the slots fill in find order with the things found, the chip\'s own ids', () => {
  assert.deepEqual(goalInfo(cfg({}), false, undefined, finds('spectacles')).slotIcon(0), { kind: 'thing', id: 'spectacles' });
  assert.deepEqual(goalInfo(cfg({}), false, undefined, finds('spectacles')).slotIcon(1), { kind: 'thing', id: null });
  const two = goalInfo(cfg({}), false, undefined, finds('brooch', 'thimble'));
  assert.deepEqual([two.slotIcon(0), two.slotIcon(1)], [{ kind: 'thing', id: 'brooch' }, { kind: 'thing', id: 'thimble' }]);
  // every picture a slot shows is one of this stage's things, a painted thing (thingArt.ts), never one of World 3's old keepsakes
  for (const f of [finds(), finds('thimble'), finds('thimble', 'spectacles'), finds('locket', 'brooch')]) {
    const g = goalInfo(cfg({}), false, undefined, f);
    for (const ic of [g.icon, g.slotIcon(0), g.slotIcon(1)]) {
      assert.equal(ic.kind, 'thing', JSON.stringify(ic));
      if (ic.kind === 'thing' && ic.id) assert.ok(things.includes(ic.id as (typeof things)[number]) && (THINGS as readonly string[]).includes(ic.id), ic.id);
    }
  }
  // (the card's and the count's one picture: the stage's first thing, the one on the path)
  assert.deepEqual(goalInfo(cfg({}), false, undefined, finds()).icon, { kind: 'thing', id: 'thimble' });
});

test('3-2 and every World 3 hunt without fern things: the slots are exactly as before (relicArt by slot)', () => {
  for (const [mini, n] of [[2, 4], [6, 4], [1, 3]] as const) {
    const g = goalInfo(cfg({ id: `3-${mini}`, miniIndex: mini, targetCount: n }));
    assert.deepEqual(g.icon, { kind: 'pickup', name: relicArt(3, 0) });
    for (let i = 0; i < n; i++) assert.deepEqual(g.slotIcon(i), { kind: 'pickup', name: relicArt(3, i) });
    // (and a null fern, what VineHud sends on a stage with no chip, is the same)
    assert.deepEqual(goalInfo(cfg({ miniIndex: mini, targetCount: n }), false, undefined, null).slotIcon(1), { kind: 'pickup', name: relicArt(3, 1) });
  }
  // (World 5's messages untouched)
  assert.deepEqual(goalInfo(cfg({ id: '5-3', worldIndex: 5, miniIndex: 3, targetCount: 3 })).slotIcon(2), { kind: 'pickup', name: 'scroll' });
});

/** a canvas that records every call that would put paint down */
function recorder() {
  const calls: string[] = [];
  const ctx = new Proxy({} as Record<string | symbol, unknown>, {
    get(t, k) {
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k in t) return t[k];
      return (...a: unknown[]) => { calls.push(String(k)); return k === 'createRadialGradient' || k === 'createLinearGradient' ? { addColorStop() {} } : k === 'measureText' ? { width: 0 } : undefined; void a; };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}
const paints = (c: string[]) => c.filter((k) => /^(fill|stroke|drawImage|fillRect|strokeRect|fillText|arc|ellipse)$/.test(k));

test('a thing in a search fern: drawCollectible paints nothing (no keepsake, no idol; its fern and its find draw it)', () => {
  const base: Collectible = { id: 7, type: 'relic', x: 400, y: 300, collected: false, bobPhase: 0 } as Collectible;
  const fern = recorder();
  drawCollectible(fern.ctx, { ...base, searchFern: true } as Collectible, 1, 3, 6);
  assert.deepEqual(paints(fern.calls), []);
  // (a World 3 relic without a fern still draws as today: something is painted; its aura is baked on a canvas of its own)
  const plain = recorder();
  const g = globalThis as { document?: unknown };
  const had = g.document;
  g.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recorder().ctx }) };
  try {
    drawCollectible(plain.ctx, base, 1, 3, 2);
  } finally {
    g.document = had;
  }
  assert.ok(paints(plain.calls).length > 0, plain.calls.join(','));
});
