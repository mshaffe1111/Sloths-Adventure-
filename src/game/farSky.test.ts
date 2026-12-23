/**
 * NO EMPTY SKY ON THE FEAST (ENG-W5D; the lead, 12-22): on every screen of a level with a far table, both settings, upright and sideways,
 * at least one far thing stands in the view. The one place left bare on purpose: where a LET IT BREAK is in the view (he reads the cookie,
 * the jelly and the arc against clear sky). It looks from the first cloth on: on the forest floor before it he is not at the table yet. A pass once hid the things by real drops and half of 5-3 had no horizon; this is its test.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { FRAME, VIEW_PHONES, framing, usualZoom } from './cameraFollow.ts';
import { farShown } from './w5FeastLook.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { FEAST_TOY, FEAST_TOYS } from './direct/feastHarness.ts';
import type { FeastRow } from './w5Feast.ts';

/** a far thing counts when this much of it is in the view, both ways (px) */
const SEEN = 60;
/** a break's clear sky reaches this far past its two ends (px): two breaks close together are one bare stretch */
const CLEAR = 40;
const PHONES = [...VIEW_PHONES.up, ...VIEW_PHONES.side, [844, 390]] as const;
type Setting = 'normal' | 'easy';

/** the stretches of a layout (his x) whose screen has no far thing in it, and how many screens were looked at */
export function bareSky(id: string, lay: DirectLayout, s: Setting): { looked: number; bare: string[] } {
  const own = generateAllLevels().find((l) => l.id === id);
  const st = layDirect(own ? { ...own, unlocked: true } : threadFixtureLevel(id), lay, s), floors = st.platforms.filter((p) => p.type === 'solid');
  const proto = (st as unknown as { proto: { view?: { port?: number; land?: number }; w5: { feast: FeastRow } } }).proto, row = proto.w5.feast;
  const bare: string[] = [];
  let looked = 0;
  for (const [cw, ch] of PHONES) {
    const zoom = Math.max(usualZoom(cw, ch, lay.height, proto.view), ch / lay.height), vw = cw / zoom, vh = ch / zoom, feet = framing(cw, ch, vw).feetAt;
    let from: number | null = null, to = 0;
    const end = () => { if (from !== null) bare.push(`${cw}x${ch} ${from}..${to}`); from = null; };
    for (let x = Math.max(lay.spawn.x, Math.min(...row.cloths.map((c) => c.x0))); x <= lay.exit.x; x += 20) {
      const under = floors.filter((p) => x >= p.x && x <= p.x + p.width);
      if (!under.length) continue; // (over a drop: the ledge before it had this screen)
      const y = Math.min(...under.map((p) => p.y));
      const x0 = Math.max(0, Math.min(lay.width - vw, x - vw * FRAME.across)), y0 = Math.max(0, Math.min(lay.height - vh, y - vh * feet));
      const v = { x0, x1: x0 + vw, y0, y1: y0 + vh };
      looked++;
      const seen = farShown(row, v).some((f) => Math.min(f.x + f.w / 2, v.x1) - Math.max(f.x - f.w / 2, v.x0) >= SEEN && Math.min(f.y0 + f.h, v.y1) - Math.max(f.y0, v.y0) >= SEEN);
      if (seen || row.drops.some((d) => d.x1 + CLEAR > v.x0 && d.x0 - CLEAR < v.x1)) end();
      else { from ??= x; to = x; }
    }
    end();
  }
  return { looked, bare };
}

const withFar = Object.values(DIRECT_LEVELS).flatMap((l) => l.layouts.map((o, i) => ({ id: l.id, i, o }))).filter(({ o }) => o.normal.beats.some((b) => b.farTable?.length));
for (const { id, i, o } of withFar) test(`${id} layout ${i + 1}: a far thing on every screen, both settings, both ways up`, (t) => {
  for (const s of ['normal', 'easy'] as const) {
    const { looked, bare } = bareSky(id, o[s], s);
    t.diagnostic(`${s}: ${looked} screens, bare ${bare.length}`);
    assert.ok(looked > 500);
    assert.deepEqual(bare, [], s);
  }
});

test('a feast with things all along is clean, and so is one with a gap in its row (the table is laid between); planted, no table at all: RED', () => {
  const base = FEAST_TOYS[FEAST_TOY]('normal');
  const y = base.spawn.floor, all = Array.from({ length: Math.ceil(base.width / 700) + 1 }, (_, i) => ({ kind: 'cakes' as const, x: i * 700, floor: y, h: 480 }));
  const having = (far: typeof all): DirectLayout => ({ ...base, beats: base.beats.map((b, i) => ({ ...b, farTable: i ? [] : far })) });
  assert.deepEqual(bareSky(FEAST_TOY, having(all), 'normal').bare, []);
  // (since the far table, 12-22 evening: a wide gap between the row's own is laid with small things, so it is no longer bare)
  const mid = base.width / 2;
  assert.deepEqual(bareSky(FEAST_TOY, having(all.filter((f) => Math.abs(f.x - mid) > 2600)), 'normal').bare, []);
  assert.ok(bareSky(FEAST_TOY, having([]), 'normal').bare.length > 0);
});
