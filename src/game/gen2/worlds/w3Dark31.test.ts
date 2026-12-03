/**
 * 3-1's DARK COVERAGE on the REAL row (KIT-W3a box u; the kit plan's step 4, 3-1.md :16-18 "the whole grotto past the mouth dark",
 * :32 the shrine by the glowing pool = a lit pocket). The bar, every roll of the list's first 8 entries (both settings, libstage buildListed: the rolls Play plays; KIT-W3a-am, was raw seeds 1-8):
 *   1. ONE dark zone (R-165.603 merges touching boxes, so only the cave mouth is a mouth: a second zone is a second mouth, dark.ts entry);
 *   2. the descent past the mouth, from MOUTH px under the top piece (box l's measure: the lit arrival ledge, 543 px on rolls 1-8) down to the
 *      last landing above the grotto floor, lies 100% inside the dark zone's y band, and every piece in that band lies inside its x band;
 *      the grotto floor (the lowest piece) is the shrine's lit pocket and is not counted.
 * PLANT: the long shaft (C, w3-31-shaft-drops) built without its darkEnds -> the merged zone splits or the shaft's band goes unlit: red.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { generateAllLevels } from '../../worldsData.ts';
import type { WorldKit } from '../types.ts';
import { STAGE_31 } from './w3.ts';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const BOTH = ['normal', 'easy'] as const;
/** the lit arrival under the top piece (box l's probe/darkcover.mts measure, 543 px on rolls 1-8, rounded up) */
const MOUTH = 600;
const PLANT_BRICK = 'w3-31-shaft-drops';
type Plat = { x: number; y: number; width: number };
type Zone = { kind: string; x0: number; x1: number; top: number; bottom: number };
type Built = { platforms: Plat[]; zones?: Zone[]; gen2: { sections: Array<{ template: string }> } };

/** the bar's numbers for one built roll: the dark zones, the share of the descent band in the dark, the gaps and the pieces outside */
function cover(st: Built) {
  const dark = (st.zones ?? []).filter((z) => z.kind === 'dark');
  const ys = [...new Set(st.platforms.map((p) => p.y))].sort((a, b) => a - b);
  const lo = ys[0] + MOUTH, hi = ys[ys.length - 2]; // the descent: past the mouth, down to the last landing above the grotto floor
  const iv = dark.map((z) => [z.top, z.bottom]).sort((a, b) => a[0] - b[0]);
  let cov = 0, end = lo; const gaps: string[] = [];
  for (const [a, b] of iv) {
    if (a > end && end < hi) gaps.push(`y ${Math.round(end)}-${Math.round(Math.min(a, hi))}`);
    const s0 = Math.max(a, end), s1 = Math.min(b, hi);
    if (s1 > s0) cov += s1 - s0;
    end = Math.max(end, b);
  }
  if (end < hi) gaps.push(`y ${Math.round(end)}-${Math.round(hi)}`);
  const outside = st.platforms.filter((p) => p.y >= lo && p.y <= hi && !dark.some((z) => p.y >= z.top && p.y <= z.bottom && p.x + p.width > z.x0 && p.x < z.x1));
  return { zones: dark.length, share: hi > lo ? cov / (hi - lo) : 1, gaps, outside: outside.map((p) => `${p.x},${p.y}`) };
}

/** 3-1's real kit with one brick's darkEnds (its darkFrom / darkTo sockets) taken away */
function plantKit(): WorldKit {
  const k = LISTED[STAGE_31].kit();
  const sections = k.manifest.sections.map((t) => (t.id === PLANT_BRICK ? { ...t, sockets: t.sockets.filter((s) => s.id !== 'darkFrom' && s.id !== 'darkTo') } : t));
  return { ...k, manifest: { ...k.manifest, sections } };
}
const config = () => generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
const line = (d: string, seed: number, c: ReturnType<typeof cover>) =>
  `${d} ${seed}: ${c.zones} dark zone(s), descent ${Math.round(100 * c.share)}% dark${c.gaps.length ? `, gaps ${c.gaps.join('; ')}` : ''}${c.outside.length ? `, pieces outside ${c.outside.slice(0, 4).join(' ')}` : ''}`;

test("3-1's real row: ONE dark zone, and the descent past the mouth 100% inside it but the shrine's lit floor (the list's first 8 entries)", () => {
  const bad: string[] = [];
  // (KIT-W3a-am, the lead's ruling (A)(i): the rolls Play plays, the list's first SEEDS.length entries, both settings; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, SEEDS.length)) for (const d of BOTH) {
    const c = cover(buildListed(STAGE_31, i, d) as Built);
    console.log(`DARK31 ${line(d, seed, c)}`);
    if (c.zones !== 1 || c.share < 1 || c.gaps.length || c.outside.length) bad.push(line(d, seed, c));
  }
  console.log(`DARK31 counts: ${SEEDS.length * BOTH.length - bad.length}/${SEEDS.length * BOTH.length} rolls on the bar`);
  assert.deepEqual(bad, [], 'rolls off the dark bar');
});

test(`PLANTED: ${PLANT_BRICK} built without its darkEnds -> the dark bar goes red on every roll that lays it`, () => {
  let laid = 0, caught = 0;
  // (KIT-W3a-am: the list's first 2 entries, each proven plan replayed on the planted kit)
  for (const { seed, replay } of listedEntries(STAGE_31, 2)) for (const d of BOTH) {
    const st = buildGen2Stage({ config: config(), kit: plantKit(), seed, difficulty: d, replay }) as unknown as Built;
    if (!st.gen2.sections.some((q) => q.template === PLANT_BRICK)) continue;
    laid++;
    const c = cover(st);
    const red = c.zones !== 1 || c.share < 1 || c.gaps.length > 0 || c.outside.length > 0;
    if (red) caught++;
    console.log(`DARK31 PLANT ${line(d, seed, c)} -> ${red ? 'CAUGHT' : 'MISSED'}`);
  }
  console.log(`DARK31 PLANT counts: ${caught}/${laid} caught`);
  assert.ok(laid > 0, `the plant brick ${PLANT_BRICK} is laid on some roll`);
  assert.equal(caught, laid, 'every planted roll goes red');
});
