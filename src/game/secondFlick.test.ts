/** THE SECOND FLICK (pieces/secondFlick.ts; ENG-W5F; READ-1's cold play, the lead 12-25): at every place in 8-5 that takes hold of him, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout, type MothPart } from './direct/mothHarness.ts';
import { MOTH, type Moth } from './moth.ts';

interface Any { kind: string; t?: number; on?: Moth | null; has?: boolean | string; stand?: unknown; m?: Moth; moths?: Moth[]; mode?: string; jar?: string; lamps?: ReadonlyArray<{ jar?: { x: number } }>; round?: { has: boolean; m: Moth; rides: boolean } | null }
/** each place: the part of the toy, where he stands (from the end of bank `bank`), and when she may be taken there */
const PLACES: Array<{ name: string; part: MothPart; bank: number; back: number; ready: (q: Any) => boolean }> = [
  { name: 'the way in, on her flower', part: 'way', bank: 4, back: 150, ready: (q) => q.mode === 'sits' },
  { name: 'the first gap', part: 'first', bank: 0, back: 120, ready: (q) => q.moths![0].mode === 'wait' },
  { name: 'the stairs', part: 'stairs', bank: 0, back: 120, ready: (q) => q.moths![0].mode === 'wait' },
  { name: 'the last gap', part: 'last', bank: 0, back: 120, ready: (q) => q.moths![0].mode === 'wait' },
  { name: 'the walk with her', part: 'along', bank: 0, back: 560, ready: (q) => q.m!.mode === 'wait' },
  { name: 'the lamp', part: 'light', bank: 0, back: 120, ready: (q) => q.m!.mode === 'wait' },
  { name: 'the light he throws', part: 'throw', bank: 0, back: 60, ready: (q) => q.jar === 'hooked' && q.m!.mode === 'held' && Math.abs(q.m!.vx) + Math.abs(q.m!.vy) > 0 },
  { name: 'the quiet place', part: 'quiet', bank: 0, back: 600, ready: (q) => q.mode === 'offers' && q.t! > 0.8 },
];
const held = (q: Any) => !!q.on || q.has === true || q.has === 'hangs' || q.has === 'walks';
/** (she drops on to a flower that is lit under her: that is the right push, however soon it comes, and he is thrown up and meets her again) */
const onFlower = (q: Any) => (q.moths?.[0].bud ?? -1) >= 0;
/** he hops to her with one flick and flicks again `again` s after it: has she still got him 0.1 s later? */
function twice(z: (typeof PLACES)[number], setting: 'normal' | 'easy', again: number): { took: boolean; still: boolean; flower: boolean } {
  const sim = chairToy(MOTH_TOY, (s) => mothLayout(z.part, s), setting), p = sim.p, q = (sim.e.pieces as unknown as Any[]).find((a) => ['moth', 'along', 'mothLight', 'mothMeet', 'mothQuiet'].includes(a.kind))!, big = sim.platforms.filter((a) => a.height > 120).sort((a, b) => a.x - b.x), b = big[z.bank], her = () => q.m ?? q.moths![0];
  sim.stand(z.part === 'quiet' ? her().x - 150 : b.x + b.width - z.back, b.y);
  if (z.part === 'throw') { // (the jar first)
    sim.stand(q.lamps![0].jar!.x, b.y); let threw = false;
    for (let t = 0; t < 4 && !threw; t += DT) { const now = q.jar === 'paws' && p.grounded && t > 0.6; sim.frame(now ? { press: true, jump: true } : {}); threw = now; }
  }
  let t = 0; for (; t < 14 && !(z.ready(q) && p.grounded && t > 0.6); t += DT) sim.frame({});
  // (one flick; and a tenth of a second later his hands are where she is)
  sim.frame({ press: true, jump: true }); let since = 0;
  for (; since < 0.1; since += DT) sim.frame({ jump: true });
  p.x = her().x; p.y = her().y + MOTH.hang + 4; p.vx = 0; p.vy = 40; p.grounded = false;
  for (; since < again - DT * 0.5; since += DT) sim.frame({});
  const took = held(q);
  sim.frame({ press: true, jump: true });
  for (let k = 0; k < 3; k++) sim.frame({});
  return { took, still: held(q), flower: onFlower(q) };
}
for (const z of PLACES) test(`${z.name}: a second flick 0.3, 0.5 or 0.7 s after the one that brought him there does nothing, on Easy up to 1.1 s; later it lets go as ever`, () => {
  for (const [setting, early, late] of [['normal', [0.3, 0.5, 0.7], 0.9], ['easy', [0.3, 0.5, 0.7, 1.1], 1.3]] as const) {
    for (const s of early) { const r = twice(z, setting, s); assert.ok(r.took, `${setting}, ${s} s: she took him`); assert.ok(r.still || r.flower, `${setting}: a second flick after ${s} s, and she still has him, or falls on a lit flower`); }
    const r = twice(z, setting, late); assert.ok(r.took, `${setting}, ${late} s: she took him`); assert.ok(!r.still, `${setting}: a flick after ${late} s lets go`);
  }
});
