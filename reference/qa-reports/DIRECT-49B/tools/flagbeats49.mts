// DIRECT-49B: stills at every new flag (MORE_FLAGS) and the three named spots, for DIRECT-49's stills49.mjs (it stands him at x, y and
// lets the page's own loop run). Each flag: he stands 40 px before it, facing on, so the flag and the next move's mouth share the screen.
//   npx tsx flagbeats49.mts <normal|easy>
import { LEVEL_49, MORE_FLAGS, START, ringY, doorsOf, DOOR } from '../../../../src/game/direct/level49.ts';
const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const L = LEVEL_49.layouts[0][s], d = doorsOf(), sp = L.spire!;
const look = L.beats.flatMap((b) => b.looks ?? [])[0];
const R = 'ArrowRight';
const C = 2 * Math.PI * sp.r;
// (the foot where the far face is round at the front: the falls behind the spire and the rock's cut under the foot)
const farOnFoot = ((d[DOOR.first].to! - sp.x0) % C) + sp.x0;
const beats: unknown[] = [];
for (const [k, rows] of Object.entries(MORE_FLAGS)) for (const [x] of rows) beats.push({ name: `flag-r${k}-${x}`, x: x - 40, y: ringY(Number(k)), wait: 1.6, tap: true });
beats.push({ name: 'named-1-rock-cut-under-the-foot-far', x: Math.round(farOnFoot), y: ringY(0), wait: 2, tap: true });
beats.push({ name: 'named-1-rock-cut-under-the-foot-far2', x: Math.round(farOnFoot + C), y: ringY(0), wait: 2, tap: true });
// (the look down walked through, never stopping: what a walking player sees)
beats.push({ name: 'named-2-look-down-walking', x: look.x0 - 260, y: ringY(6), moves: [[R, 3]], wait: 4, shots: [0.8, 1.6, 2.4, 3.2] });
// (the pillars, drawn: ring 1's first pillar between frond 1 and frond 2, and ring 5's)
const pil = (k: number) => L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.y === ringY(k) && !f.thin && f.x1 - f.x0 === 70 && f.x0 > START[k]);
for (const k of [1, 5]) { const p = pil(k)[0]; if (p) beats.push({ name: `named-3-pillar-r${k}-${p.x0}`, x: p.x0 - 120, y: ringY(k), wait: 1.4, tap: true }); }
console.log(JSON.stringify(beats));
