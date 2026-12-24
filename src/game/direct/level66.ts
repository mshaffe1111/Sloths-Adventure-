/**
 * 6-6 "Lights in the Roots" (World 6's sixth stage; w6-plan.md 6-6, the lead's GO of 12-23): the whole level, hand-made. One idea: DON'T BUMP THE LIGHTS;
 * stand still, and the light comes to you. Night, the roots, no Dot, and nobody says so. Left to right:
 *
 *   1 THE NEXT ROOT IS JUST LIKE HERS   pale roots, each like the ones she landed on. Not a word
 *   2 A BRUSH THROUGH THEM              fireflies chest high on his road: up they go, a step darker; he stops, they come home. Then under, over, under
 *   3 UNDER, AND UNDER THE WATER        three pools lit by three bunches: swim under one, dive under two
 *   4 HE GOES AND SITS IN IT            a pod at the lip; ONE POOL IN TWO HALVES (he stops by himself, twice, and there is only one of him); a pod off the end of a high root
 *   5 TWO POOLS, ONE FLICKER            four pale roots over the dark without him, or stop, and swim with him
 *   6 LET GO                            bars he cannot pass and Flicker can; round in the dark, high up; one small warm circle under him. Drop
 *   7 THE EDGE OF THE LIGHT             four crossings under bunches that drift, their water with them; the V paces outside. Then quiet ground, nothing to do
 *     HE GOES FIRST, AS SHE DID        root by root over the darkest water; what he has lit stays lit
 *   8 THE CRUX                          one circle that goes only with him in it, and every bump takes a step off it
 *   9 THE GAP BESIDE HIS HEAD           they settle on him, but for a place the size of a hummingbird
 *
 * Heights are px OVER THE GROUND (`up`). The fireflies, the pods and the water are frozen pieces;
 * a bad row throws. Every step is wood: no light is ever a step. Easy: the same places in the same order; smaller balls, wider circles, shorter ways, a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { FIREFLIES_MOMENTS } from '../fireflies.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's own lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row). Flicker's other one is the stage's own, wayside.ts 6-6 */
export const LINE_IDS_66 = { dot: 'say.6-6.dot', slow: 'say.6-6.slow' } as const;
export const LINES_66 = Object.fromEntries(Object.entries(LINE_IDS_66).map(([k, id]) => { const r = DOT_LINES.find((q) => q[0] === id); if (!r?.[5]) throw new Error(`6-6: no line '${id}' in dotLinesData.ts`); return [k, r[5]]; })) as Record<keyof typeof LINE_IDS_66, string>;

/** the ground, the water a hand under it, its bed, the world's height */
export const LAND = 770, WATER = LAND + 14, BED = WATER + 260, HEIGHT = 1400;
/** a bunch he walks into; one he goes under upright; one he jumps; one he swims under; one he dives under; a pod over dry ground (all: the ball's or pod's middle) */
export const CHEST = LAND - 58, HEAD = LAND - 150, KNEE = LAND - 52, OVER = WATER - 104, LOW = WATER - 34, HIGH = WATER - 140, POD = LAND - 140;
/** a root in the gray stands this far over it */
const ROOT = 22;
/** he keeps his feet with this much of him past an edge (px, half his width and a hair) */
const TOES = 24;

type Row = { x: number; floor: number; n: number };
type Water = NonNullable<Beat['water']>[number];
type Light = NonNullable<Water['lights']>[number];
export interface Marks66 { beats: number[]; pools: Record<string, readonly [number, number]>; pods: Record<string, { x: number; stand: readonly [number, number] }>; bunches: number[]; roots: Record<string, readonly [number, number]> }

/** the level from its start to beat `to`, a bank after it (the tests and the bots may take fewer beats; the game takes them all) */
export function build66(s: Setting, to = 9): { layout: DirectLayout; marks: Marks66 } {
  const easy = s === 'easy', beats: Beat[] = [];
  const marks: Marks66 = { beats: [], pools: {}, pods: {}, bunches: [], roots: {} };
  let x = 0, b: Beat = null!;
  const beat = (name: string, night: number) => { if (b) b.x1 = x; b = { name, x0: x, x1: x, floors: [], petals: [], flags: [], hearts: [], water: [], clawRoots: [], nights: [{ night }], fireflies: { bunches: [], lanterns: [] } }; beats.push(b); marks.beats[parseInt(name, 10) - 1] ??= x; };
  const petal = (px: number, up: number) => (b.petals as Row[]).push({ x: Math.round(px), floor: Math.round(LAND - up), n: 1 });
  /** ground, `w` px on, `up` over the level's own (under it: a dip he walks through, and steps out of) */
  const bank = (w: number, up = 0): readonly [number, number] => { const x0 = x; x += w; b.floors!.push({ x0, x1: x, y: LAND - up }); return [x0, x]; };
  const flag = (px: number, up = 0) => { b.flags!.push({ x: px, floor: LAND - up }); if (easy) b.hearts!.push({ x: px + 80, floor: LAND - up }); };
  /** the same on a root in the water; the heart `to` px past it, still on the root */
  const rootFlag = (px: number, floor: number, to: number) => { b.flags!.push({ x: px, floor }); if (easy) b.hearts!.push({ x: px + to, floor }); };
  const bunch = (px: number, y: number, o: { light?: string } = {}) => { (b.fireflies!.bunches as unknown[]).push({ x: px, y, ...o }); marks.bunches.push(px); };
  /** (`stand`: to the lip and TOES past it: he can stand with half of him over the edge, and there too the light comes) */
  const pod = (px: number, light: string, stand: readonly [number, number], y = POD) => { (b.fireflies!.lanterns as unknown[]).push({ x: px, y, light, stand }); marks.pods[light] = { x: px, stand }; };
  /** gray from here, `w` px wide, its circles and roots by where they are in it */
  const gray = (name: string, w: number, lights: ReadonlyArray<readonly [id: string, at: number, r: number]>, roots: ReadonlyArray<readonly [name: string, at: number, w: number, up?: number]> = [], dress?: Water['dress']) => {
    const x0 = x, ls: Light[] = lights.map(([id, at, r]) => ({ id, x: x0 + at, r, from: 'none' }));
    b.water!.push({ kind: 'gray', x0, x1: x0 + w, y: WATER, bed: BED, lights: ls, ...(roots.length ? { roots: roots.map(([, at, rw, up]) => ({ x0: x0 + at, x1: x0 + at + rw, up: up ?? ROOT })) } : {}), ...(dress ? { dress } : {}) });
    b.floors!.push({ x0, x1: x0 + w, y: BED });
    for (const [n, at, rw] of roots) marks.roots[n] = [x0 + at, x0 + at + rw];
    marks.pools[name] = [x0, x0 + w]; x += w;
    return [x0, x0 + w] as const;
  };
  /** the last water's light `id` goes to and fro, `way` px on and back, its bunch with it (a breath at each end; never over 5 s till it is back) */
  const drift = (id: string, way: number) => { const q = b.water!.at(-1)!; b.water![b.water!.length - 1] = { ...q, lights: q.lights!.map((l) => (l.id === id ? { ...l, to: l.x + way, secs: Math.abs(way) / 99, wait: 0.8 } : l)) }; };
  /** a pale claw-worn root over dry ground, held at its left end; he walks over it, or upright under it */
  const pale = (at: number, w: number, up: number) => { b.clawRoots!.push({ x0: at, x1: at + w, y: LAND - up, roll: true, from: 'left' }); petal(at + w - 50, up); };
  const on = (n: number): boolean => n <= to;

  // NOT A WORD. Each root like the one she stood on; nobody stands on it. The ground goes down under it and up past it: over the root, or down through the dip
  beat('1 the next root is just like hers', 0.26);
  {
    bank(430); flag(330);
    const a = bank(330, -56); pale(a[0] + 60, 210, 104); petal(a[0] + 210, -56);
    const m = bank(280, 40); petal(m[0] + 140, 40);
    const c = bank(420, -90); pale(c[0] + 90, 230, 130); petal(c[0] + 210, -90);
    const y = bank(270, 84); petal(y[0] + 135, 84); const z = bank(320, 10); petal(z[0] + 160, 10);
  }

  if (on(2)) {
    beat('2 a brush through them', 0.3);
    // (the first is ON his road, chest high: he walks through it as everyone will. Nothing near it, so he sees what he did)
    const a = bank(490); flag(a[0] + 160); bunch(a[0] + 370, CHEST);
    bank(240, 78);
    // (the second rests where his jump over the dip would meet it: down and under it, or wait and hop short)
    const d = bank(290, -70); bunch(d[0] + 145, LAND - 78 - 108); petal(d[0] + 60, -70); petal(d[0] + 145, -70); petal(d[0] + 230, -70);
    // (the third at his knees where he comes down off a hump: over it)
    const e = bank(90, 60); bank(120, 118); bank(230, 60); bunch(e[0] + 330, LAND - 60 - 50); petal(e[0] + 330, 60 + 116);
    bank(200);
    // BY HIS LIGHT ALONE: darker here. A dip too deep to see into, a root in the middle, and only what Flicker's glow falls on; a petal says where
    b.x1 = x; beat('2 by his light', 0.5);
    const g = bank(360, -120); pale(g[0] + 130, 130, 50);
    b.x1 = x; beat('2 and under', 0.3);
    const h = bank(330, 40); bunch(h[0] + 200, LAND - 40 - 154); petal(h[0] + 200, 40);
  }

  if (on(3)) {
    beat('3 under, and under the water', 0.32);
    const f = bank(250); flag(f[0] + 90);
    // (each pool clear in its bunch's glow. The first bunch hangs over him: he drops in and swims beneath. The second sits on the water: he dives. THE THIRD GOES TO AND FRO,
    //  the first light that does: he stands on the root till it comes by, gets in under it and keeps step. Its way is short: upright too he never loses sight of it)
    const [c] = gray('fly', 1970, [['w1', 300, 330], ['w2', 1030, 340], ['w3', 1500, easy ? 166 : 200]], [['fly1', 600, 90], ['fly2', 1310, 150, 50]]);
    bunch(c + 320, OVER, { light: 'w1' }); bunch(c + 1040, LOW, { light: 'w2' }); bunch(c + 1500, OVER, { light: 'w3' }); drift('w3', 245); rootFlag(c + 1350, WATER - 50, 70);
    const w = b.water!.at(-1)!; b.water![b.water!.length - 1] = { ...w, petals: [[c + 210, WATER + 40], [c + 320, WATER + 64], [c + 430, WATER + 40], [c + 900, WATER + 60], [c + 1040, WATER + 130], [c + 1180, WATER + 60]] };
  }

  if (on(4)) {
    beat('4 he goes and sits in it', 0.34);
    // (its lip stands high out of the water: he has to jump out)
    const f = bank(130, 52); flag(f[0] + 30, 52); bank(460);
    // A POD AT THE LIP: gray stops him, and there he stands. Flicker sits down in it; its water clears
    const [c, c1] = gray('one', 820, [['one', 410, easy ? 380 : 440]]); pod(c + 32, 'one', [c - 200, c + TOES], WATER - 110);
    petal(c1 - 130, 40);
    // (an old hump between the two waters, up and over)
    bank(100); const hump = bank(210, 70); flag(hump[0] + 50, 70); petal(hump[0] + 170, 70); bank(170);
    // ONE POOL IN TWO HALVES: at its lip he stops himself, and the first half clears. On the root between he stops himself again: Flicker comes, the second
    // half clears, and the water he just swam goes gray behind him. There is only one of him
    const [e] = gray('halves', 1460, [['h1', 315, easy ? 300 : 340], ['h2', 1145, easy ? 300 : 340]], [['between', 660, 150, 56]]);
    // (who he is and where she went, for whoever skipped the scene, as he sets off from the second lip: any sooner and it pushed out Flicker's own first words,
    //  wayside.ts 6-6; the lead, 12-23)
    b.says = [{ x: e + 30, text: LINES_66.dot, story: 'Pokey', on: FIREFLIES_MOMENTS.called, passX: e + 2630 }];
    // (and in the second half one hangs low: down under it. His light goes all the way to the bank there: whoever comes up late comes up in it)
    bunch(e + 1150, LOW);
    pod(e + 32, 'h1', [e - 340, e + TOES], WATER - 110); pod(e + 760, 'h2', [e + 664, e + 806], WATER - 170);
    // THE THIRD, FROM ABOVE: a pale root goes up and out over the gray, and its pod hangs past the end of it. He stops up there, and sees the water he asked for
    // open under him. (From the lip beneath it works as well: nobody who stops is refused)
    bank(76, 54); const h = bank(150); flag(h[0] + 30); const st = bank(170, 70); petal(st[0] + 85, 70); bank(160);
    const [d] = gray('two', 800, [['two', 400, easy ? 350 : 420]]);
    b.clawRoots!.push({ x0: d - 130, x1: d + 120, y: LAND - 140, roll: true, from: 'left' }); petal(d + 40, 140); marks.roots.high = [d - 130, d + 120];
    pod(d + 166, 'two', [d - 110, d + 116], LAND - 250);
  }

  if (on(5)) {
    beat('5 two pools, one Flicker', 0.36);
    const f = bank(76, 54); petal(f[0] + 38, 54); const k = bank(150); flag(k[0] + 50); const m = bank(130, -56); petal(m[0] + 65, -56); bank(130);
    // ONE COMES TOWARD HIM: Flicker lights the way to a root and no more; past it there is a light of its own that goes to and fro, its bunch low on the water. He waits
    // on the root till it comes, gets into the front of it, and goes down under the bunch that rides behind
    const [a] = gray('a', 1300, [['a', 270, easy ? 252 : 302], ['near', 960, easy ? 166 : 200], ['far', 1204, easy ? 110 : 132]], [['wait', 536, 124]]); pod(a + 32, 'a', [a - 256, a + TOES], WATER - 110);
    bunch(a + 1070, LOW, { light: 'near' }); drift('near', -175);
    // (the first low one that moves: whoever dives while it is still going comes up past its light, and there is a still pool by the bank to come up in. It costs him a way, not a try)
    bunch(a + 1234, HIGH, { light: 'far' });
    // (off its lip, and over a hump)
    const g = bank(76, 54); petal(g[0] + 38, 54); const at5 = bank(200); flag(at5[0] + 50); const st = bank(150, 72); petal(st[0] + 75, 72); bank(130);
    // LEAVE HIM OR BRING HIM: four pale roots go on over the dark (quicker; a miss is a heart), and there is a pod (stop, then swim). Both ways are a way
    const [c] = gray('b', 1330, [['b', 600, easy ? 538 : 645]], [['isle', 990, 170]]); pod(c - 40, 'b', [c - 276, c + TOES]);
    for (const [at, w, up] of [[140, 120, 124], [370, 110, 156], [600, 110, 156], [830, 110, 124]]) pale(c + at, w, up);
    // (over his way in the water one hangs low: down under it, and up in his light, which goes on past the isle)
    bunch(c + 640, LOW);
    // (the brave way, for one who brought him: under the isle and out into the dark. His light ends a stroke short of the feather)
    b.finds = [{ id: 'w6_pocket', x: c + 1292, floor: WATER + 170, plain: true }];
  }

  if (on(6)) {
    beat('6 let go', 0.42);
    // BARS a firefly fits through and a sloth does not, his pod just past them. He stops AT the bars, and the way round is there: back, up a root, up the next,
    // two hops in the dark without him; and from the last root, down there, one small warm circle
    // (first A LEAP: off a high root into a light that passes under it, in front of its bunch and not on it. From the end of the root he sees all of its way; it never
    //  comes to the lip beneath, so nobody walks in. A root like the one the last pod of beat 4 hung from)
    const f = bank(330); flag(f[0] + 90);
    const [o] = gray('pass', 710, [['by', 270, easy ? 150 : 176], ['shore', 630, easy ? 100 : 110]]); bunch(o + 345, LOW, { light: 'by' }); drift('by', 120); bunch(o + 645, HIGH, { light: 'shore' });
    // (its way is short: where the root's end lets him down it is light at any time, so nobody pays for WHEN he came; and a still pool by the bank to come up in)
    pale(o - 130, 280, 140); marks.roots.leap = [o - 130, o + 150];
    const n = bank(140); flag(n[0] + 60); const dip = bank(90, -58); petal(dip[0] + 45, -58); bank(300); const wall = x; marks.roots.bars = [wall, wall + 40];
    b.floors!.push({ x0: wall, x1: wall + 40, y: LAND - 256 }); b.fireflies!.bars = [{ x0: wall, x1: wall + 40 }]; x += 40; bank(20);
    const [c] = gray('go', 980, [['c', 640, 262]]); pod(wall + 100, 'c', [wall - 296, wall - 4]);
    const limb = (n: string, x0: number, x1: number, up: number, from: 'left' | 'right' = 'left') => { b.clawRoots!.push({ x0, x1, y: LAND - up, roll: true, from }); marks.roots[n] = [x0, x1]; };
    // (the climb is AT the bars, and only by it is the first root in reach: nobody goes up before he has been stopped)
    b.climbs = [{ x: wall - 40, top: LAND - 200, bottom: LAND }];
    limb('back', wall - 380, wall - 58, 200); limb('over', wall - 238, wall - 20, 330); limb('hop', c + 90, c + 210, 344, 'right'); limb('last', c + 390, c + 540, 344);
    petal(wall - 330, 198); petal(c + 150, 344); petal(c + 450, 344);
    // (a living tree stands in the pool, its trunk up out of the picture: the leaf does not carry him past the drop; he swims through beneath it)
    b.clawRoots!.push({ x0: c + 750, x1: c + 900, y: LAND - 120, roll: true, trunk: { x0: c + 780, x1: c + 870 } });
  }

  if (on(7)) {
    beat('7 the edge of the light', 0.4);
    // FOUR CROSSINGS, two bunches going to and fro over each, against one another, their water with them; the V paces outside and never comes in. ALL OF THEM KEEP ONE TIME, and it is
    // as long as his swim over: when he is set down at a root the next one is just coming in at its far side. The first root stands high (he jumps out), the second has the flag. Between the third and
    // the fourth he need not rest at all: the lights meet at an old narrow root, and he goes down under it, out of the one and up in the other (who cannot, climbs out on it)
    bank(76, 54); const f = bank(200); flag(f[0] + 50);
    const W = easy ? 530 : 560, R = 130, r = easy ? 146 : 176, way = W - 2 * r + 20, a0 = x;
    const from = [r - 10, W + R + r - 10, 2 * (W + R) + r - 10]; from.push(from[2] + way + 370);
    // (a low bunch rests a dive and a breath short of the bank, and he comes up before it)
    const w = from[3] + way + r + 140, roots = [['v0', W, R, 56], ['v1', 2 * W + R, R], ['v2', from[2] + way + 130, 110]] as const;
    gray('edge', w, from.flatMap((u, i) => [[`v${i}a`, u, r], [`v${i}b`, u + way, r]] as const), roots);
    const q = b.water!.at(-1)!; b.water![b.water!.length - 1] = { ...q, lights: q.lights!.map((k, i) => ({ ...k, to: i % 2 ? k.x - way : k.x + way, secs: way / 99, wait: 0.3 })) };
    // (over the third it rides ahead of him; over the last it is low, too)
    from.forEach((u, i) => { bunch(a0 + u + (i === 2 ? 84 : 0), OVER, { light: `v${i}a` }); bunch(a0 + u + way + (i === 3 ? 84 : 0), i === 3 ? LOW : OVER, { light: `v${i}b` }); });
    rootFlag(a0 + 2 * W + 1.5 * R, WATER - ROOT, 40);
    b.theV = [{ x0: a0 + 20, x1: a0 + w - 20, reach: 40, mud: roots.map(([, at, rw]) => ({ x0: a0 + at + 20, x1: a0 + at + rw - 20 })) }];
    // (nothing to do for a long root's length: he looks to his shoulder. The ground itself is quiet)
    petal(a0 + W + R / 2, 42); petal(a0 + roots[2][1] + roots[2][2] / 2, 8);
    bank(76, 54); const g = bank(230); flag(g[0] + 60); const k = bank(300, -50); for (const d of [80, 150, 220]) petal(k[0] + d, -50);

    // AND THEN HE GOES FIRST, root by root, as she did: he sits down on the next one and waits. What he has lit stays lit. The darkest water of the level
    b.x1 = x; beat('7 he goes first, as she did', 0.5);
    const h = bank(280); void h;
    // (each asks another step of him: a hop, UP to a high one, DOWN again, UNDER one with an old stump on it, and one LONGER LEAP. Where a miss is likely his light is on the water: it is a swim)
    const [d] = gray('first', 2300, [['g1', 528, 262], ['g3', 1250, 340], ['g5', 1880, 200]], [['g0', 126, 170], ['g2', 760, 160], ['g4', 1580, 160], ['g5', 2020, 150]]);
    petal(d + 211, 8); pale(d + 430, 140, 150); petal(d + 1660, 8); petal(d + 2095, 8);
    b.clawRoots!.push({ x0: d + 1060, x1: d + 1440, y: LAND - 132, roll: true, from: 'left', stumps: [{ x0: d + 1200, x1: d + 1290, up: 300 }] }); petal(d + 1100, 132); petal(d + 1245, 10); petal(d + 1400, 132);
    rootFlag(d + 840, WATER - ROOT, 55);
    const sits = ([at, up, light]: readonly [number, number, string?]) => ({ x: d + at, y: LAND - up - 112, ...(light ? { light } : {}) });
    b.fireflies!.guides = [{ x0: d - 140, stops: ([[211, 0], [500, 150, 'g1'], [840, 0], [1120, 132, 'g3'], [1390, 132], [1660, 0], [2095, 0, 'g5'], [2360, 8]] as const).map(sits) }];
  }

  if (on(8)) {
    beat('8 the crux', 0.44);
    // ONE CIRCLE, and it goes only with him in it. The low bunches come in pairs, a stroke to come up in between two, a longer one under a high bunch between pairs: down for both,
    // or up in the middle? A root half way with a flag, where it waits for him (far enough on that he has come up again). Three bumps at once are all of it. Easy: fewer
    const f = bank(130); flag(f[0] + 20); const st = bank(110, 60); petal(st[0] + 55, 60); bank(150);
    const r = 190, w = 3640, mid = [1780, 1900] as const;
    const [a] = gray('wide', w, [['boat', 170, r]], [['half', mid[0], mid[1] - mid[0]]]);
    const q = b.water!.at(-1)!; b.water![b.water!.length - 1] = { ...q, lights: [{ ...q.lights![0], to: a + w - 170, secs: (w - 340) / 98 }],
      // (one petal in the water under each high bunch, on the way of whoever stays down)
      petals: (easy ? [960, 2580] : [935, 2570]).map((at): [number, number] => [a + at, WATER + 64]) };
    pod(a + 170, 'boat', [a - 130, a + TOES], WATER - 66);
    rootFlag(a + 1840, WATER - ROOT, 40);
    for (const [at, y] of easy ? [[640, LOW], [960, HIGH], [1300, LOW], [2230, LOW], [2580, HIGH], [2920, LOW]] : [[480, LOW], [750, LOW], [935, HIGH], [1120, LOW], [1390, LOW], [2120, LOW], [2380, LOW], [2570, HIGH], [2760, LOW], [3020, LOW], [3280, LOW]]) (b.fireflies!.bunches as unknown[]).push({ x: a + at, y, dims: 'boat' }), marks.bunches.push(a + at);
  }

  if (on(9)) {
    beat('9 the gap beside his head', 0.4);
    // (dry land. They settle all over him, but for a place beside his head; Flicker sits in it)
    bank(76, 54); const f = bank(344); flag(f[0] + 60); petal(f[0] + 230, 0); const e = bank(300, 46); for (const d of [90, 170, 250]) petal(e[0] + d, 46);
    // (the door is close by: him, Flicker and the door in one picture, upright too)
    const g = bank(650); b.fireflies!.settle = { x0: g[0] + 170, x1: g[0] + 380 };
    b.says = [{ x: g[0] + 170, text: LINES_66.slow, story: 'Flicker', on: FIREFLIES_MOMENTS.gap }];
  }

  if (to < 9) bank(900);
  b.x1 = x;
  for (const q of beats) {
    for (const k of ['petals', 'flags', 'hearts', 'water', 'clawRoots', 'floors'] as const) if (!q[k]!.length) delete q[k];
    const f = q.fireflies!; if (!f.bunches!.length) delete f.bunches; if (!f.lanterns!.length) delete f.lanterns; if (!Object.keys(f).length) delete q.fireflies;
  }
  return { layout: { width: x, height: HEIGHT, spawn: { x: 170, floor: LAND }, exit: { x: x - 220, floor: LAND }, dotAway: true, beats }, marks };
}

const N = build66('normal'), E = build66('easy');
export const MARKS_66: Record<Setting, Marks66> = { normal: N.marks, easy: E.marks };
export const LEVEL_66: DirectLevel = { id: '6-6', layouts: [{ normal: N.layout, easy: E.layout }] };
