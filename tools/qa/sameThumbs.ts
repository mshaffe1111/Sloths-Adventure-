/**
 * THE SAME THUMBS ON EVERY LEVEL (ENG-W5D, 12-30): a child's strokes, half a minute of them and more, always the same ones for a level and a seed, through the phone's own chain. One line a run: where he ends, and what he has
 * been through on the way. Run it on two versions and lay the lines side by side: a run that ends elsewhere was answered otherwise somewhere, and says at which stroke.
 *   npx tsx tools/qa/sameThumbs.ts <out.json> [--secs 40] [--seeds 2] [--pulls] [--part i/n] [--only 3-5]
 * --held: a phone keeps every finger's first 15 px back (strokeTable.ts); --raw: none (half of them, else).
 * Without --pulls no stroke is meant to go down: nothing may change by a rule for pulls.
 */
import { writeFileSync } from 'node:fs';
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { drifts, finger, held, homes, rnd, rolls, runs, seed } from './strokeTable.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, SECS = Number(arg('--secs') ?? 40), SEEDS = Number(arg('--seeds') ?? 2), PULLS = process.argv.includes('--pulls'), [pi, pn] = (arg('--part') ?? '1/1').split('/').map(Number), only = arg('--only');
const X = (w: number) => w * rnd(0.18, 0.42), R = (w: number) => w * rnd(0.58, 0.85), H = () => rnd(480, 640), sg = () => (rnd(0, 1) < 0.35 ? -1 : 1);
type Stroke = [string, (w: number) => TouchEv[]];
const S: Stroke[] = [
  ['runs', (w) => finger(1, X(w), H(), { d: rnd(35, 90), lean: 90 * sg() + rnd(-20, 20), ms: rnd(80, 300), hold: rnd(500, 2600) })], ['runs', (w) => finger(1, X(w), H(), { d: rnd(35, 90), lean: 90 + rnd(-15, 15), ms: rnd(80, 300), hold: rnd(900, 3200) })],
  ['runs and hops', (w) => { const f = finger(1, X(w), H(), { d: rnd(40, 80), lean: 90 + rnd(-15, 15), ms: rnd(90, 250), hold: rnd(1500, 2800) }); return [...f, ...finger(2, R(w), H(), { from: rnd(400, 900), d: rnd(35, 95), lean: rnd(-35, 35), ms: rnd(80, 260), hold: rnd(0, 250) }), ...finger(3, R(w), H(), { from: rnd(1250, 1400), d: rnd(35, 95), lean: rnd(-35, 35), ms: rnd(80, 260), hold: rnd(0, 100) })]; }],
  ['flicks up', (w) => finger(1, R(w), H(), { d: rnd(30, 95), lean: rnd(-40, 40), ms: rnd(70, 320), hold: rnd(0, 300) })], ['taps', (w) => finger(1, R(w), H(), { d: rnd(0, 14), lean: rnd(-180, 180), ms: rnd(40, 160), hold: 0 })], ['rests', (w) => finger(1, rnd(0, 1) < 0.5 ? X(w) : R(w), H(), { rest: rnd(300, 900), d: rnd(4, 24), lean: rnd(-180, 180), ms: rnd(500, 1000), hold: rnd(0, 400) })],
  ['to and fro', rolls], ['drifts', drifts], ['hops and hops', homes], ['runs', runs],
];
const P: Stroke[] = [['PULLS', (w) => finger(1, rnd(0, 1) < 0.5 ? X(w) : R(w), H(), { d: rnd(40, 90), lean: 180 + rnd(-28, 28), ms: rnd(60, 220), hold: rnd(0, 400) })]];
const LV = Array.from({ length: 10 }, (_, w) => Array.from({ length: 10 }, (_, n) => `${w + 1}-${n + 1}`)).flat().filter((l, i) => (only ? only.split(',').includes(l) : i % pn === pi - 1)), out: Record<string, unknown> = {};
for (const level of LV) for (const w of [390, 844]) for (let sd = 1; sd <= SEEDS; sd++) { const key = `${level} ${w === 390 ? 'upright' : 'sideways'} ${sd}`;
  // (the bosses roll dice of their own: the same ones for every run)
  { let q = 12345 + sd; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; }
  try { const rig = new TouchRig(level, 1, w), p = rig.p, e = rig.r.e as unknown as { gameTime: number }; seed(25 + sd * 9176 + w + [...level].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)); rig.run(1200); const marks: Array<[number, string, number, number]> = []; let ducks = 0, was = false; const t0 = rig.now;
    // (he is kept alive: a run that ends at the third snake says nothing about the other half)
    while (rig.now - t0 < SECS * 1000) { const [name, s] = PULLS && rnd(0, 1) < 0.2 ? P[0] : S[Math.floor(rnd(0, S.length - 0.001))]; let evs = s(w).sort((a, b) => a.t - b.t); { const h = rnd(0, 1) < 0.5; if (process.argv.includes('--held') || (h && !process.argv.includes('--raw'))) evs = held(evs); } const wait = rnd(60, 500); p.hp = Math.max(p.hp, 5); rig.push(evs); rig.run(evs[evs.length - 1].t + wait, () => { if (p.ducking && !was) ducks++; was = !!p.ducking; }); marks.push([Math.round(rig.now - t0), name, Math.round(p.x), Math.round(p.y)]); }
    out[key] = { x: Math.round(p.x), y: Math.round(p.y), t: +e.gameTime.toFixed(2), ducks, marks }; } catch (q) { out[key] = { error: String(q).slice(0, 160) }; } }
writeFileSync(process.argv[2], JSON.stringify(out)); console.log(Object.keys(out).length, 'runs,', Object.values(out).filter((q) => 'error' in (q as object)).length, 'cried out'); process.exit(0);
