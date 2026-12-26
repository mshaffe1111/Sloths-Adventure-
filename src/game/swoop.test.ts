/**
 * LET GO TO FALL, HOLD TO FLY, LAND LIKE A FEATHER (swoop.ts, swoopShadow.ts, pieces/swoopPiece.ts; 8-6, ENG-SWIM), the lead's measures and what keeps them so: holding on gets nowhere, a
 * deeper drop always rises higher, a tenth of a second costs a little and never everything, no fixed beat fits; soft wakes nobody, hard wakes them all; who follows the second shadow gets
 * there. Hands: tools/inspect/swoopHands.ts, on the real piece.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pendingSheets } from './atlasLoader.ts';
import { bedsOn, crestsOf, keepOf, newFlight, riseOf, SWOOP, swoopFaults, swoopStep, treetops, type SwoopEvent, type SwoopRow, type Wave } from './swoop.ts';
import { AHEAD, shadowAt, shadowWay, wayOver } from './swoopShadow.ts';
import { SwoopPiece } from './pieces/swoopPiece.ts';
import { BREATH, Lungs } from './swoopBreath.ts';
import { inWindow, QUIET } from './swoopQuiet.ts';
import { peekAt } from './swoopSleepers.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { SWOOP_LEVEL_TOY, SWOOP_PAINT_TOY, swoopRow, swoopToyLayout } from './direct/swoopHarness.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { TouchGestures } from './touchGestures.ts';
import type { ThumbReader } from './thumbs.ts';
import { ENDS } from './swoopEnds.ts';
import { seen } from '../../tools/inspect/swoopSeen.ts';
import type { Person } from '../../tools/inspect/swoopPeople.ts';
import { onBreath } from '../../tools/inspect/swoopBreathSeen.ts';
import { chance, clock, flyWith, HOLDS, NEVER, PEOPLE, person, windowOf } from '../../tools/inspect/swoopHands.ts';
import { neverLearns } from '../../tools/inspect/swoopPeople.ts';
import { flightSpots, setAloft } from '../../tools/perf/flight.mjs';

const DT = 1 / 30, SIX = swoopRow('six'), WHOLE = swoopRow('whole'), LAND = swoopRow('land'), AIR = swoopRow('breath');
const hostAt = (): PieceHost & { t: number } => ({ t: 0, player: {}, shake() {}, fell() {}, respawnAt() {}, thumbs() {} }) as unknown as PieceHost & { t: number };
/** out of a glide in open air: folded so long, then held: how deep the drop was, and the height won or lost by the top */
function drop(folded: number): { fell: number; v: number; net: number } {
  const T = treetops([[-1e5, 1e6], [1e6, 1e6]]), f = newFlight(0, 0), ev: SwoopEvent[] = [];
  Object.assign(f, { mode: 'glide', vx: SWOOP.cruise, vy: SWOOP.sink });
  for (let t = 0; t < folded - 1e-6; t += DT) swoopStep(f, false, T, DT, ev);
  const fell = f.y, v = f.vy;
  for (let t = 0; t < 4 && f.mode !== 'glide'; t += DT) swoopStep(f, true, T, DT, ev);
  return { fell, v, net: -f.y };
}
/** let fall on to the first family's crown, x from its middle, from `high`, the leaf opened `open` px over it (0: never): the piece a second later */
function comeDown(x: number, high: number, open: number): { q: SwoopPiece; host: PieceHost & { t: number } } {
  const q = new SwoopPiece(LAND), host = hostAt(), c = q.crests[1];
  Object.assign(q.f, { x: c.x + x, y: c.y - high, vx: 0, vy: SWOOP.sink, mode: 'dive' });
  for (let i = 0; i < 90 && !q.log.some((e) => e.what === 'soft' || e.what === 'thump'); i++) { if (open && c.y - q.f.y <= open) q.thumb.down(1); q.step(DT, host); host.t += DT; }
  return { q, host };
}

test('a deeper drop always rises higher, by nothing but its speed; a short one gives less back than it cost, a deep one more', () => {
  for (let v: number = SWOOP.from; v < SWOOP.most; v += 10) assert.ok(riseOf(v + 10) > riseOf(v) && keepOf(v + 10) > keepOf(v), `${v}`);
  const all = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(drop);
  all.forEach((d, i) => { if (i) assert.ok(d.v > all[i - 1].v && d.fell + d.net > all[i - 1].fell + all[i - 1].net, `the rise after ${d.fell.toFixed(0)} px`); });
  assert.ok(all[1].net < -30, `0.3 s: ${all[1].net.toFixed(0)}`);
  assert.ok(all[7].net > 30, `0.9 s: ${all[7].net.toFixed(0)}`);
});

test('holding on all the way does not get there, nor never holding, nor chance, and a fixed beat gets over six waves at most 2 times in 10', () => {
  for (const [n, h] of [['holds', HOLDS], ['never', NEVER]] as const) { const f = flyWith(SIX, h, 40); assert.ok(!f.done && f.crest === 0, `${n}: crest ${f.crest}`); }
  const beats: Array<[number, number]> = []; for (let off = 0.2; off < 1.01; off += 0.05) for (let on = 0.3; on < 1.91; on += 0.1) beats.push([off, on]);
  const as = (f: { done: boolean; lost: number }) => f.done && f.lost <= 2, fit = beats.filter(([off, on]) => as(flyWith(SIX, clock(off, on), 60)));
  assert.ok(fit.length <= beats.length * 0.2, `${fit.length} of ${beats.length} beats`);
  // (1 in 20, over 200 runs: 40 were too few to tell 1 in 20 from 1 in 13)
  const luck = Array.from({ length: 200 }, (_, i) => flyWith(SIX, chance(i + 1), 60)).filter(as).length; assert.ok(luck <= 10, `chance: ${luck} of 200`);
  assert.ok(!beats.some(([off, on]) => flyWith(WHOLE, clock(off, on), 60).done), 'a beat, all the whole flight');
});

test('opened too early he is never thrown back: he slides up over the hill to a stand on its crown; but a tap is no dive', () => {
  const early = (folded: number) => { const T = treetops([[0, 0], [100, 0], [350, 500], [600, -20], [700, -20], [950, 500]]), f = newFlight(90, 0), ev: SwoopEvent[] = []; Object.assign(f, { x: 95, y: -90, mode: 'glide', vx: SWOOP.cruise, vy: SWOOP.sink }); for (let t = 0; t < 12 && !(f.mode === 'perch' || f.mode === 'down'); t += DT) swoopStep(f, t > folded, T, DT, ev); return { f, ev, T }; };
  for (const s of [0.4, 0.45, 0.5]) { const { f, ev, T } = early(s); assert.ok(f.mode === 'perch' && T.crown(f.x) && f.x > 500, `${s} s: ${f.mode} at ${f.x.toFixed(0)}, ${ev.map((e) => e.what)}`); }
  assert.equal(early(0.1).f.mode, 'down');
});

test('gently down on a crown is on it, its very edge too: he rolls in, and no try is lost', () => {
  const q = new SwoopPiece(LAND), host = hostAt(), c = q.crests[1]; q.crest = 0; q.step(DT, host);
  Object.assign(q.f, { mode: 'glide', x: c.x - c.flat[0] - 60, y: q.tops.at(c.x - c.flat[0] - 60) - 6, vx: 60, vy: SWOOP.sink }); q.thumb.down(1);
  for (let t = 0; t < 2; t += DT) { host.t += DT; q.step(DT, host); }
  assert.ok(q.lost === 0 && q.crest === 1 && q.f.mode === 'perch' && q.f.x >= c.x - c.flat[0], `lost ${q.lost}, crest ${q.crest}, ${q.f.mode} ${(q.f.x - c.x).toFixed(0)}`);
});

test('the last bed missed, his thumb is not empty for long: thrown back he may let go again within a second and a half of his leap', () => {
  const q = new SwoopPiece(WHOLE), n = q.crests.length - 1, L = q.crests[n], bed = bedsOn(L).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
  // (he comes down too hard on it, and is thrown back)
  const host = hostAt(), run = (held: boolean, until: () => boolean) => { let t = 0; if (held) q.thumb.down(1); else q.thumb.up(1); while (t < 9 && !until()) { host.t += DT; q.step(DT, host); t += DT; } return t; };
  q.crest = n - 1; q.step(DT, host); Object.assign(q.f, { mode: 'dive', x: L.x, y: L.y - 200, vx: 100, vy: 900 }); run(false, () => q.lost === 1); run(false, () => q.f.mode === 'perch');
  assert.equal(q.crest, n - 1);
  const leapt = run(true, () => q.f.x + 60 > L.x + bed[0]); run(false, () => q.f.vy > 420); run(true, () => q.f.mode === 'perch' || q.lost > 1);
  assert.ok(leapt <= 1.5, `${leapt.toFixed(2)} s of sailing`); assert.ok(q.lost === 1 && q.crest === n, `down on the bed: lost ${q.lost}, crest ${q.crest}`);
});

test('thrown back with the thumb still down he stands: it must lift before it means anything (every World 8 toy keeps this)', () => {
  const q = new SwoopPiece(SIX), host = hostAt(); q.thumb.down(1);
  while (host.t < 20 && q.lost === 0) { q.step(DT, host); host.t += DT; }
  while (host.t < 30 && q.f.mode !== 'perch') { q.step(DT, host); host.t += DT; }
  const x = q.f.x; for (let k = 0; k < 90; k++) { q.step(DT, host); host.t += DT; }
  assert.ok(q.f.mode === 'perch' && q.f.x === x && q.lost === 1, `${q.f.mode}, ${(q.f.x - x).toFixed(0)} px on`);
  q.thumb.up(1); q.step(DT, host); q.thumb.down(2); q.step(DT, host); assert.equal(q.f.mode, 'rise');
});

test('never blind, the phone turned or not: who sleeps in a dip or on a crown and the bed he must come down on are themselves in the picture a full second before he is down there', () => {
  for (const [w, h] of [[844, 390], [667, 375], [390, 844]]) for (const e of seen(w, h, 8)) {
    if (e.what === 'the next top') continue; // (its own test, below)
    if (e.what === "the dip's bottom" || (h > w && e.wave === WHOLE.waves.length - 1 && e.what.startsWith('asleep'))) continue; // (nobody is hurt by a bottom he has a second to pull up from; and upright the last seven sleep on beyond the picture's right)
    assert.ok(e.low >= 1, `${w} x ${h}, wave ${e.wave + 1}, ${e.what}: ${e.low.toFixed(2)} s`);
  }
});

test('the painted flight asks for every picture of its own the moment it is made, so whoever starts it can wait for them: none comes in play, with a gray stand-in till then (12-25: on a phone line it began on code-drawn hills)', () => {
  // (no pictures in node: something that can be asked for one, for this moment)
  const g = globalThis as { Image?: unknown }, was = g.Image; g.Image = class { src = ''; complete = false; addEventListener() {} removeEventListener() {} decode() { return new Promise(() => {}); } };
  try { new SwoopPiece(swoopRow('painted')); } finally { if (was === undefined) delete g.Image; else g.Image = was; }
  const dir = new URL('./', import.meta.url), asked = pendingSheets().join(' '), own = fs.readdirSync(dir).filter((f) => /^swoop\w*\.ts$/.test(f) && !f.endsWith('.test.ts')).flatMap((f) => [...fs.readFileSync(new URL(f, dir), 'utf8').matchAll(/assets\/w8\/([\w-]+\.webp)/g)].map((m) => m[1]));
  assert.ok(own.length >= 9, `only ${own.length} pictures found in swoop*.ts`);
  for (const n of own) assert.ok(asked.includes(`/w8/${n}`), `${n} is asked for only when it is first drawn`);
});

test('the draw check can fly 8-6: from every spot it looks at he is in the air as long as it looks, and its spots go from the first crown to the last bed (tools/perf/flight.mjs; it stood him on floors, and found none)', () => {
  const crests = crestsOf(WHOLE), spots = flightSpots(crests, 8);
  assert.ok(spots.length === 8 && spots[0].flight === 0 && spots[7].flight === crests.length - 1 && spots.every((s, i) => !i || s.flight > spots[i - 1].flight));
  for (const { flight } of spots) {
    const q = new SwoopPiece(WHOLE), host = hostAt(), p = q as unknown as { back: unknown; sentBack: number }; setAloft(q, flight);
    for (let i = 0; i < 24; i++) { q.step(DT, host); host.t += DT; assert.ok(q.part === 'flies' && !p.back && !p.sentBack && (q.f.mode !== 'perch' || flight === crests.length - 1), `crown ${flight}, after ${(i * DT).toFixed(1)} s: ${q.f.mode}`); }
  }
});

test("nobody says a word at 8-6's door, and it does not call either; every other door does as before (the lead, 12-25)", () => {
  for (const set of ['normal', 'easy'] as const) for (const id of [SWOOP_PAINT_TOY, SWOOP_LEVEL_TOY]) { const st = buildThreadFixtureStage(threadFixtureLevel(id), set); assert.ok(st.quietDoor && st.noDoorCall, `${id}, ${set}`); }
  assert.equal(buildThreadFixtureStage(threadFixtureLevel('8-8'), 'normal').noDoorCall, undefined);
});

test("sideways, in the deep valleys whose floor he comes near, the floor is in the picture a third of a second before he is lowest, and he is never cut off at the top (W8-PITCH-2, 12-25: \"it comes late\"; head first his leaf points down, so the picture may go down sooner)", () => {
  for (const e of seen(844, 390, 8)) if (e.what === "the dip's bottom" && [11, 12, 13, 15].includes(e.wave)) assert.ok(e.low >= 0.33, `wave ${e.wave}: ${e.low.toFixed(2)} s`);
  const q = new SwoopPiece(WHOLE), view = { x: 0, y: 0, w: 1688, h: 780, zoom: 1 }, host = Object.assign(hostAt(), { view }), hand = person(PEOPLE['an ordinary hand, 0.3 s'], 3); let held = false, least = Infinity;
  while (host.t < 200 && !q.ends()) {
    const h = hand(q, host.t); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); }
    q.step(DT, host); host.t += DT; q.layView(host, view); const p = q as unknown as { back: unknown; rig: { headDown: boolean } }; if (q.f.mode !== 'perch' && !p.back) least = Math.min(least, q.f.y - (p.rig.headDown ? 70 : 150) - view.y);
  }
  assert.ok(least >= -2, `${least.toFixed(0)} px over the top of the picture`);
});

test('the next crown, how high and how far: its near shoulder is in the picture half a second before he lets go over a wave, or half a second before he is lowest, the phone turned or not', () => {
  for (const [w, h] of [[844, 390], [667, 375], [390, 844], [360, 640]]) for (const e of seen(w, h, 8)) if (e.what === 'the next top') assert.ok(Math.max(e.fold, e.low) >= 0.5, `${w} x ${h}, wave ${e.wave + 1}: ${e.fold.toFixed(2)} s, ${e.low.toFixed(2)} s`);
});

/** set down on the last crest, he lets go `fold` px past its edge and opens `open` s later (never, if it is not finite), and holds on */
const lastBed = (fold: number, open: number, missed = 0) => {
  const q = new SwoopPiece(WHOLE), host = hostAt(), n = q.crests.length - 2, c = q.crests[n]; let at = NaN, call = 0, folded = 0, swells = 0, bright = false; const dim: number[] = [];
  q.crest = n; q.step(DT, host); Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, rested: true, stale: false }); (q as unknown as { missed: number }).missed = missed;
  while (host.t < 12 && !q.lost && q.crest === n) {
    if (Number.isNaN(at) && q.f.mode !== 'perch' && q.f.x > c.x + c.flat[1] + fold) at = host.t;
    if (host.t - at < open) q.thumb.up(1); else q.thumb.down(1);
    host.t += DT; q.step(DT, host); if (q.f.mode === 'dive') folded = Math.max(folded, q.call); else if (!q.f.dropped) call = Math.max(call, q.call);
    if (q.call > 0.8 !== bright) { bright = !bright; if (bright) swells++; } if (q.f.mode !== 'perch' && q.f.x < c.x + c.flat[1] + 60) dim.push(q.call);
  }
  return { q, off: q.f.x - q.crests[n + 1].x, call, folded, swells, dim };
};
test('the last bed: who lets go, opens and holds on is carried down into the light, however early he opened and wherever he let go; still folded he thumps, never having let go he sails past', () => {
  const [a, b] = bedsOn(crestsOf(WHOLE)[WHOLE.waves.length]).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
  for (const fold of [0, 40, 80, 120, 160, 200, 240]) for (const open of [0.07, 0.13, 0.2, 0.3, 0.4, 0.5]) { const { q, off } = lastBed(fold, open); assert.ok(!q.lost && q.crest === q.crests.length - 1 && off > a && off < b, `let go ${fold} px past the edge, open after ${open} s: lost ${q.lost}, ${off.toFixed(0)} px from its middle`); }
  assert.ok(lastBed(60, Infinity).q.log.some((e) => e.what === 'thump')); assert.ok(lastBed(1e6, 0).q.log.some((e) => e.what === 'gust'));
});
test('two tries lost there, the light calls: dim till it is time, one swell to let go, and still folded low over the bed one to open; before that it never does', () => {
  for (const m of [0, 1]) for (const r of [lastBed(1e6, 0, m), lastBed(60, Infinity, m)]) assert.equal(Math.max(r.call, r.folded), 0);
  const sails = lastBed(1e6, 0, 2), falls = lastBed(150, Infinity, 2);
  assert.ok(sails.call > 0.9 && sails.swells === 1 && Math.max(...sails.dim) <= 0, `sailing on: ${sails.swells} swells, ${sails.call.toFixed(2)}`); assert.ok(falls.folded > 0.9 && falls.swells === 2, `falling: ${falls.swells} swells`);
});

/** THE TREE THAT BREATHES. From the rim of crown w he leaps as the breath begins (or `late` s into the next in-breath), lets go `fold` px past its edge and opens `open` s later */
const breath = (w: number, fold: number, open: number, late = 0) => {
  const q = new SwoopPiece(AIR), host = hostAt(), c = q.crests[w], l = q.lungs.find((k) => k.i === w)!; let at = NaN, top = Infinity, hangs = 0;
  q.crest = w; q.step(DT, host); Object.assign(q.f, { mode: 'perch', x: c.x - c.flat[0] + 36, y: c.y, rested: true, stale: false }); l.set(); l.t = late ? BREATH.out + late : 0.2;
  while (host.t < 12 && !q.lost && q.crest === w && Number.isNaN(q.masts[0].found) && !q.log.some((e) => e.what === 'float')) {
    if (Number.isNaN(at) && q.f.mode !== 'perch' && q.f.x > c.x + c.flat[1] + fold) at = host.t;
    if (host.t - at < open) q.thumb.up(1); else q.thumb.down(1);
    host.t += DT; q.step(DT, host); if (Number.isNaN(at)) { top = Math.min(top, q.f.y); if (q.f.mode === 'glide' && l.over(q.f.x) && Math.abs(q.f.vy) < 40) hangs += DT; }
  }
  return { up: c.y - top, hangs, there: !q.lost && q.crest > w, floats: q.log.some((e) => e.what === 'float'), q, mast: !Number.isNaN(q.masts[0].found) };
};
const TREES = crestsOf(AIR).flatMap((c, i) => (c.breath ? [i] : []));
test('a tree that breathes: an open leaf goes up with the breath, high over the wood, and is out over the edge when it ends: he never hangs there half a second', () => {
  for (const w of TREES) { const b = breath(w, 30, 0.7); assert.ok(b.up > 330 && b.up < 460 && b.hangs < 0.5 && (b.there || b.mast), `tree ${w}: ${b.up.toFixed(0)} px up, hangs ${b.hangs.toFixed(2)} s, there ${b.there}`); }
  // (and breathing in it does not carry him)
  for (const w of TREES) assert.ok(breath(w, 30, 0.7, 0.1).up < 140);
});
test('it is never against him: the first tree sets him down on its rim; at the others, whenever he comes flying they begin to breathe out as he comes over them; thrown back on to the rim he waits half a second, no more', () => {
  for (const w of TREES) for (let t = 0; t < BREATH.out + BREATH.in; t += 0.25) {
    const sets = !!crestsOf(AIR)[w].rest;
    const q = new SwoopPiece(AIR), host = hostAt(), c = q.crests[w], l = q.lungs.find((k) => k.i === w)!; let top = Infinity;
    q.crest = w - 1; q.thumb.down(1); q.step(DT, host); Object.assign(q.f, { mode: 'glide', x: c.x - c.flat[0] - 200, y: c.y - 150, vx: 170, vy: 95, stale: false }); l.t = t;
    while (host.t < 6 && q.f.x < c.x + c.flat[1] && !(sets && q.crest === w)) { host.t += DT; q.step(DT, host); top = Math.min(top, q.f.y); }
    if (sets) assert.ok(q.crest === w && q.f.mode === 'perch' && q.lost === 0 && host.t < 2.5 && l.over(q.f.x + 40), `set down after ${host.t.toFixed(1)} s`);
    else assert.ok(c.y - top > 340, `tree ${w}, ${t.toFixed(2)} s into its breath: ${(c.y - top).toFixed(0)} px`);
  }
  const l = new Lungs(crestsOf(AIR)[TREES[0]], TREES[0]); l.set(); let t = 0; while (!l.out) { l.step(DT, null, true); t += DT; } assert.ok(t < 0.55, `${t.toFixed(2)} s`);
});
test('who only floats comes down short of the next crown, whichever tree it was, and it costs him nothing: the wind takes him back, and he may go again', () => {
  for (const w of TREES) {
    const { q, floats } = breath(w, 1e6, 0); assert.ok(floats && !q.lost && q.crest === w, `tree ${w}: floats ${floats}, lost ${q.lost}, crest ${q.crest}`);
    const host = hostAt(); q.thumb.up(1); for (let t = 0; t < 1.2; t += DT) { host.t += DT; q.step(DT, host); } assert.ok(q.f.mode === 'perch' && q.lungs.find((k) => k.i === w)!.over(q.f.x), `tree ${w}: ${q.f.mode}`);
  }
});
test('wherever he lets go past the edge a dive gets him on, a quarter of a second wide; the crown behind the second tree stands higher than any swoop: without the breath he never gets there', () => {
  for (const w of TREES) for (const fold of [0, 40, 80]) { let all = 0; for (let d = 0.4; d < 1.3; d += DT) { const b = breath(w, fold, d); if (b.there || b.mast) all++; } assert.ok(all * DT > 0.25, `tree ${w}, let go ${fold} px past the edge: ${(all * DT).toFixed(2)} s`); }
  for (const fold of [-20, 0, 40, 80, 120, 160]) for (let d = 0.2; d < 1.3; d += DT) assert.equal(breath(TREES[1], fold, d, 0.1).there, false, `no breath, let go ${fold} px past, open after ${d.toFixed(2)} s`);
});
test('the third tree has two good answers: let go early he gets on and does not come near the dead top; from the very top of the breath he comes up on it, for a fifth of a second and more', () => {
  const w = TREES[2]; let early = 0; for (let d = 0.4; d < 1.3; d += DT) for (const fold of [-40, -20]) { const b = breath(w, fold, d); assert.equal(b.mast, false); if (b.there) early++; } assert.ok(early >= 8, `${early}`);
  for (const fold of [20, 40]) { let n = 0; for (let d = 0.4; d < 1.3; d += DT) if (breath(w, fold, d).mast) n++; assert.ok(n * DT >= 0.2, `let go ${fold} px past the edge: ${(n * DT).toFixed(2)} s`); }
  for (const fold of [0, 20, 40]) assert.equal(breath(w, fold, 0.4).mast, false);
});
test('in the picture, the phone turned or not: he and the edge of the next crown together from when he lets go; the dead top a second and more before he does', () => {
  for (const way of ['breath', 'whole'] as const) for (const [w, h] of [[844, 390], [667, 375], [390, 844], [360, 640]]) for (const e of onBreath(w, h, 6, way)) { if (!Number.isNaN(e.both)) assert.ok(e.both > 0.8, `${way} ${w} x ${h}, tree ${e.tree}: ${(100 * e.both).toFixed(0)} %`); if (!Number.isNaN(e.mast)) assert.ok(e.mast >= 1, `${way} ${w} x ${h}: ${e.mast.toFixed(2)} s`); }
});
/** he stands on the rim of tree w, at any moment of its breath, and flies till he is over: tries lost, and sent back */
const fromRim = (w: number, o: Person, seed: number) => {
  const q = new SwoopPiece(WHOLE), host = hostAt(), c = q.crests[w], l = q.lungs.find((k) => k.i === w)!, h = person(o, seed); let on = false;
  q.crest = w; q.step(DT, host); Object.assign(q.f, { mode: 'perch', x: c.x - c.flat[0] + 36, y: c.y, rested: true, stale: false }); l.set(); l.t = (seed * 0.618 * 3.5) % (BREATH.out + BREATH.in);
  while (host.t < 60 && q.crest === w) { const v = h(q, host.t); if (v !== on) { on = v; if (v) q.thumb.down(1); else q.thumb.up(1); } host.t += DT; q.step(DT, host); }
  return { lost: q.lost, back: q.sentBack, over: q.crest > w };
};
test('to go with the breath is learned where it costs nothing (the lead, 12-24): the first tree sets him down, and asks for it; a hand that never looks loses at most two tries at the second, thumbs 0.15 and 0.3 s late', () => {
  const [a, b, c] = crestsOf(WHOLE).flatMap((q, i) => (q.breath ? [i] : [])), first = crestsOf(WHOLE)[a]; assert.ok(first.rest && first.land && !crestsOf(WHOLE)[b].rest);
  for (const late of [0.15, 0.3]) for (let s = 1; s <= 60; s++) {
    const blind: Person = { blind: true, late, wobble: 0.04, guess: 0.2 }, one = fromRim(a, blind, s), two = fromRim(b, blind, s), three = fromRim(c, blind, s);
    assert.ok(one.over && one.lost === 0, `the first tree, seed ${s}: lost ${one.lost}`); assert.ok(two.over && two.lost <= 2, `the second, ${late} s, seed ${s}: lost ${two.lost}`); assert.ok(three.over && three.lost <= 2);
  }
  // (and it does ask: against the breath nobody gets on from the first tree either; half a second later, with it, he does)
  let against = 0, withIt = 0; for (let d = 0.5; d < 1.2; d += DT) { if (breath(TREES[0], 20, d, 0.1).there) against++; if (breath(TREES[0], 20, d).there) withIt++; } assert.ok(against === 0 && withIt * DT > 0.4, `against ${against}, with ${withIt}`);
});
test('a hand that looks loses nothing at the three trees on its way through the whole flight', () => {
  for (const late of [0.15, 0.3]) for (let s = 1; s <= 30; s++) { const f = flyWith(WHOLE, person({ late, wobble: 0.04, guess: 0.2 }, s), 240); crestsOf(WHOLE).forEach((c, i) => { if (c.breath) assert.equal(f.fell[i + 1], 0, `${late} s, seed ${s}, tree at crest ${i}`); }); }
});
test('what is seen first is the reason: chests full and the leaves of the rim up before the breath comes, and its light only after them', () => {
  const l = new Lungs(crestsOf(AIR)[TREES[0]], TREES[0]); l.set(); l.t = BREATH.out + 0.1; assert.ok(l.stirs === 0 && l.full < 0.1); let stirs = 0, full = 0; while (!l.out) { l.step(DT, null, true); if (!l.out) { stirs = l.stirs; full = l.full; assert.equal(l.shine, 0); } }
  assert.ok(stirs > 0.8 && full > 0.8, `${stirs.toFixed(2)}, ${full.toFixed(2)}`); assert.ok(l.shine === 0); while (l.t < 0.6) l.step(DT, null, true); assert.ok(l.shine > 0.9);
  // (who sets off late in it has the whole of it)
  l.t = 1.5; l.go(false); assert.ok(l.t <= BREATH.whole); l.t = BREATH.out + 0.5; l.go(false); assert.ok(!l.out); l.go(true); assert.ok(l.out);
});
test('the three trees by hand: everybody gets there with less than one try lost on average, holding on or never holding does not, and hardly a steady beat does', () => {
  for (const o of Object.values(PEOPLE)) { const all = Array.from({ length: 40 }, (_, i) => flyWith(AIR, person(o, i + 1), 200)); assert.ok(all.every((f) => f.done)); assert.ok(all.reduce((a, f) => a + f.lost, 0) < all.length); }
  assert.equal(flyWith(AIR, HOLDS).done, false); assert.equal(flyWith(AIR, NEVER).done, false);
  let n = 0, there = 0; for (let off = 0.2; off < 1.05; off += 0.05) for (let on = 0.2; on < 1.85; on += 0.1) { n++; if (flyWith(AIR, clock(off, on)).done) there++; } assert.ok(there / n < 0.1, `${there} of ${n} beats`);
});

test('the last bed: who has rested on the last crest gets down on it, every hand, one more try at most in the middle; and a thumb that never lets go there is set down after three', () => {
  for (const o of Object.values(PEOPLE)) { const all = Array.from({ length: 40 }, (_, i) => flyWith(WHOLE, person(o, i + 1), 200)); assert.ok(all.every((f) => f.done), 'somebody never gets down'); assert.ok(all.reduce((a, f) => a + f.fell[WHOLE.waves.length], 0) <= all.length, 'more than one try each'); }
  const q = new SwoopPiece(WHOLE), host = hostAt(), c = q.crests[q.crests.length - 2]; q.crest = q.crests.length - 2; q.step(DT, host); Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, rested: true });
  while (host.t < 30 && q.crest < q.crests.length - 1) { if (q.f.mode === 'perch' && q.f.stale) q.thumb.up(1); else q.thumb.down(1); host.t += DT; q.step(DT, host); }
  assert.ok(q.crest === q.crests.length - 1 && q.lost === 3, `crest ${q.crest}, lost ${q.lost}`);
});

test('a tenth of a second costs a little: on every wave he may open for nearly a quarter of a second and more, wherever he let go', () => {
  SIX.waves.forEach((_, i) => { for (const fold of [-10, 30, 60, 100, 140]) { const w = windowOf(SIX, i, fold); assert.ok(w.last - w.first >= 0.19, `wave ${i + 1}, folded ${fold} px past the edge: ${(w.last - w.first).toFixed(2)} s`); } });
});

test('people get there: an ordinary hand and a slow one; behind the second shadow all of them, with few tries lost', () => {
  for (const [n, o] of Object.entries(PEOPLE)) {
    const six = Array.from({ length: 20 }, (_, i) => flyWith(SIX, person(o, i + 1), 120)); assert.ok(six.every((f) => f.done), `${n}, six waves`);
    const all = Array.from({ length: 20 }, (_, i) => flyWith(WHOLE, person(o, i + 1, true), 240)), lost = all.map((f) => f.lost).sort((a, b) => a - b);
    assert.ok(all.filter((f) => f.done).length >= 19, `${n}: ${all.filter((f) => f.done).length} of 20`);
    assert.ok(lost[10] <= 5, `${n}: ${lost[10]} lost in the middle`);
    // ("Follow it, and he flies perfectly": while the second shadow is there who follows it misses nothing, in one flight of ten at most)
    const there = all.reduce((a, f) => a + f.fell.slice(WHOLE.shadow! + 1).reduce((x, y) => x + y, 0), 0); assert.ok(there <= 2, `${n}: ${there} tries lost behind the shadow in 20 flights`);
  }
});

test('no valley holds anybody: a hand 0.22 to 0.38 s late that never learns is through each within six tries, and home (W8-PITCH-2 lost 25 in one; the lead: "that hand is my measure for an ordinary child")', () => {
  for (const opens of [200, 225, 250]) for (let s = 1; s <= 8; s++) { const f = flyWith(WHOLE, neverLearns(0.22, 0.38, s, opens), 300); assert.ok(f.done && f.fell.every((n) => n <= 5), `opens ${opens}, hand ${s}: ${f.done ? 'home' : 'not home'}, ${f.fell.join(' ')}`); }
  for (const opens of [200, 225, 250]) { const f = flyWith(WHOLE, neverLearns(0.25, 0.25, 1, opens), 300); assert.ok(f.done && f.fell.every((n) => n <= 5), `always 0.25 s, opens ${opens}: ${f.fell.join(' ')}`); }
  // (and over the whole flight: 16 at most when this was written, where it had been 39)
  for (const opens of [200, 225, 250]) for (let s = 1; s <= 8; s++) { const f = flyWith(WHOLE, neverLearns(0.22, 0.38, s, opens), 300), all = f.fell.reduce((a, n) => a + n, 0); assert.ok(all <= 20, `opens ${opens}, hand ${s}: ${all} lost in one flight`); }
  // (the air is there only where he is, and only as much as he needs: at the first try over an empty dip in the second half, none)
  const q = new SwoopPiece(WHOLE), host = hostAt(); q.crest = 7; Object.assign(q.f, { mode: 'glide', x: q.crests[7].x + 100, y: q.crests[7].y - 80, vx: 170, vy: 95 }); q.step(DT, host); assert.equal(q.tops.air, undefined);
});

/** over the middle of the valley behind crown `i`, at his first try there */
const overDip = (q: SwoopPiece, i: number) => { q.crest = i; Object.assign(q.f, { mode: 'glide', x: q.crests[i].x + 100, y: q.crests[i].y - 80, vx: 170, vy: 95 }); q.step(DT, hostAt()); return q.tops.air; };
/** a valley with a crown beyond it, and not a bed straight under the crest (which helps in its own way) */
const valleys = WHOLE.waves.map((w, i) => ({ w, i })).filter(({ w }) => w.air >= 360).map(({ i }) => i);

test('Easy: warm air out of every valley from the first try, its valleys a little narrower, and nothing else is different (the lead, 12-24 and 12-25)', () => {
  const easy = swoopRow('whole', 'easy'), { warm, ...rest } = easy, air = (r: SwoopRow) => r.waves.reduce((a, w) => a + w.air, 0); assert.ok(warm! > 0); assert.equal(WHOLE.warm, undefined); assert.deepEqual(swoopFaults(easy), []);
  assert.deepEqual({ ...rest, waves: rest.waves.map((w, i) => ({ ...w, air: WHOLE.waves[i].air })) }, WHOLE); easy.waves.forEach((w, i) => assert.ok(w.air <= WHOLE.waves[i].air, `valley ${i} is wider on Easy`)); assert.ok(air(easy) < 0.98 * air(WHOLE) && warm! > 0.8, `${air(easy)} of ${air(WHOLE)} px, air ${warm}`);
  assert.deepEqual(swoopRow('whole', 'normal'), WHOLE);
  for (const i of valleys) assert.ok((overDip(new SwoopPiece(easy), i)?.k ?? 0) >= warm!, `valley ${i}: no air at the first try`);
  // (and it plays nothing for him: a thumb that is pressed on her crown and only held is not over, as on Normal)
  for (const i of easy.waves.map((_, k) => k).filter((k) => crestsOf(easy)[k].turns)) for (const x of [-40, 0, 40]) {
    const q = new SwoopPiece(easy), host = hostAt(), c = q.crests[i]; q.crest = i; Object.assign(q.f, { mode: 'settle', x: c.x + x, y: c.y - 40, vx: 0, vy: 150 });
    let down = false; while (host.t < 12 && q.crest === i) { if (!down && q.f.mode === 'perch' && host.t > 0.7) { q.thumb.down(1); down = true; } q.step(DT, host); host.t += DT; }
    assert.ok(down && q.crest === i, `she carried him past, crown ${i}, ${x}`);
  }
  // (the hand that never learns: 6 lost at most when this was written)
  for (const opens of [200, 225, 250]) for (let s = 1; s <= 8; s++) { const f = flyWith(easy, neverLearns(0.22, 0.38, s, opens), 300), all = f.fell.reduce((a, n) => a + n, 0); assert.ok(f.done && all <= 8, `opens ${opens}, hand ${s}: ${f.done ? 'home' : 'not home'}, ${f.fell.join(' ')}`); }
});

test('the second shadow is there on Easy too, her way is true in its air, and the end is played (12-25: worked out for it she had no way at all, was gone, and the end with her; a count of who follows her saw nothing)', () => {
  for (const set of ['normal', 'easy'] as const) for (const w of ['whole', 'level', 'painted'] as const) assert.ok(shadowWay(swoopRow(w, set)), `${w}, ${set}: no way for her`);
  // (and worked out once, however often he starts again; Easy's is another than Normal's)
  const one = shadowWay(swoopRow('whole')); assert.equal(shadowWay(swoopRow('whole')), one); assert.notEqual(shadowWay(swoopRow('whole', 'easy')), one);
  for (const set of ['normal', 'easy'] as const) {
    const row = swoopRow('whole', set), q = new SwoopPiece(row), host = hostAt(), hand = person(PEOPLE['an ordinary hand, 0.3 s'], 3), seen = new Set<number>(); let held = false, home = NaN;
    while (host.t < 200 && !q.ends()) {
      const h = hand(q, host.t); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); }
      q.step(DT, host); host.t += DT; if (q.other()) seen.add(q.crest); if (Number.isNaN(home) && q.crest === row.waves.length && q.f.mode === 'perch') home = host.t;
    }
    for (let i = row.shadow!; i < row.waves.length - 1; i++) assert.ok(seen.has(i), `${set}: she is not there over valley ${i}`);
    assert.ok(q.ends() && host.t - home > 3, `${set}: the end took ${(host.t - home).toFixed(1)} s`);
  }
  const easy = swoopRow('whole', 'easy');
  for (const [name, o] of Object.entries(PEOPLE)) {
    const clean = (follows: boolean) => Array.from({ length: 20 }, (_, i) => flyWith(easy, person(o, i + 1, follows), 180)).filter((f) => f.done && !f.lost).length;
    assert.ok(clean(true) >= clean(false) - 2, `${name}: ${clean(true)} of 20 clean who follow her, ${clean(false)} who do not`);
  }
});

test('over the last bed, on Easy, who only holds on is set down in it, softly and nobody woken; on Normal the wind has him back (W8-PITCH-2 and the lead, 12-25)', () => {
  for (const set of ['easy', 'normal'] as const) for (const x of [-60, -20, 20, 50]) {
    const q = new SwoopPiece(swoopRow('whole', set)), host = hostAt(), w = q.crests.length - 2, c = q.crests[w]; q.crest = w; Object.assign(q.f, { mode: 'perch', x: c.x + x, y: c.y, vx: 0, vy: 0, t: 1 }); q.thumb.down(1);
    while (host.t < 10 && q.crest === w && !q.lost) { q.step(DT, host); host.t += DT; }
    assert.equal(q.crest === w + 1 && !q.lost && !q.woken, set === 'easy', `${set}, from ${x}: crest ${q.crest}, lost ${q.lost}, woken ${q.woken}`);
  }
});

test('over the last bed on Easy he may open a sixth of a second later than on Normal, from the first try (W8-PITCH-2, 12-25: the slow hand lets go there and opens too late)', () => {
  /** let go 160 px past the edge, open again after so many frames: the last of them that is not too late */
  const latest = (set: 'normal' | 'easy'): number => {
    const row = swoopRow('whole', set); let last = 0;
    for (let n = 5; n < 45; n++) {
      const q = new SwoopPiece(row), host = hostAt(), w = q.crests.length - 2, c = q.crests[w]; q.crest = w; Object.assign(q.f, { mode: 'perch', x: c.x, y: c.y, vx: 0, vy: 0, t: 1 }); q.thumb.down(1);
      let up = -1; for (let k = 0; k < 300 && q.crest === w && !q.lost; k++) { if (up < 0 && q.f.x > c.x + c.flat[1] + 160) { up = k; q.thumb.up(1); } if (up >= 0 && k === up + n) q.thumb.down(1); q.step(DT, host); host.t += DT; }
      if (q.crest > w && !q.woken) last = n;
    }
    return last;
  };
  assert.ok(latest('easy') >= latest('normal') + 5, `Easy ${latest('easy')}, Normal ${latest('normal')} frames`);
});

test("the dead top can be found on both settings: from the breath before it, a long fall opened in time throws him up on it, for a fifth of a second and more (12-25: on Easy the rising air took the long fall away, and no timing at all got him there; Dot's map hangs on it)", () => {
  for (const set of ['normal', 'easy'] as const) for (const fold of [20, 40, 60]) {
    const row = swoopRow('whole', set), w = row.waves.findIndex((v) => v.crown?.mast), c = crestsOf(row)[w]; let got = 0;
    for (let open = 0.3; open < 1.4; open += DT) {
      const q = new SwoopPiece(row), host = hostAt(), l = q.lungs.find((k) => k.i === w)!; let at = NaN; q.crest = w; q.step(DT, host); Object.assign(q.f, { mode: 'perch', x: c.x - c.flat[0] + 36, y: c.y, rested: true, stale: false }); l.set(); l.t = 0.2;
      while (host.t < 12 && !q.lost && q.crest === w && Number.isNaN(q.masts[0].found)) { if (Number.isNaN(at) && q.f.mode !== 'perch' && q.f.x > c.x + c.flat[1] + fold) at = host.t; if (host.t - at < open) q.thumb.up(1); else q.thumb.down(1); host.t += DT; q.step(DT, host); }
      if (!Number.isNaN(q.masts[0].found)) got++;
    }
    assert.ok(got * DT >= 0.2, `${set}, let go ${fold} px past the edge: ${(got * DT).toFixed(2)} s`);
  }
});

test('the help comes after the third loss in one valley; and once three valleys have had to give it, it stays (the lead, 12-24)', () => {
  const at = valleys.filter((i) => !WHOLE.waves[i].warm), q = new SwoopPiece(WHOLE), p = q as unknown as { missed: number; backs: number };
  const lost = (i: number, n: number) => { p.missed = p.backs = n; return overDip(q, i)?.k ?? 0; };
  assert.ok(at.length > 5);
  for (const i of at.slice(0, 3)) { assert.equal(lost(i, 0), 0, `valley ${i}, first try`); assert.equal(lost(i, 2), 0, `valley ${i}, two lost`); assert.ok(lost(i, 3) > 0, `valley ${i}, three lost`); }
  for (const i of at.slice(3)) assert.ok(lost(i, 0) > 0, `valley ${i}: the help has gone again`);
});

test('the second shadow goes by HIS place: half a second on along a way that is true, whatever the clock says; and it folds before he should', () => {
  const way = wayOver(WHOLE, WHOLE.shadow)!, c = crestsOf(WHOLE), end = way[way.length - 1], bed = bedsOn(c[c.length - 1]).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
  assert.ok(end.mode === 'perch' && end.x > c[c.length - 1].x + bed[0] && end.x < c[c.length - 1].x + bed[1], 'it ends on the bed');
  for (let x = way[0].x; x < end.x - 200; x += 37) { const here = way.find((q) => q.x >= x)!, on = shadowAt(way, x); assert.ok(Math.abs(on.t - here.t - AHEAD) < 0.05, `at ${x.toFixed(0)}: ${(on.t - here.t).toFixed(2)} s`); assert.equal(shadowAt(way, x), on); }
  // (she lets go, then he should)
  const lets = way.findIndex((q, i) => i > 0 && way[i - 1].held && !q.held), at = way[lets].x;
  let first = way[0].x; while (shadowAt(way, first).held) first += 4;
  assert.ok(first < at - 40, `she folds as he is at ${first.toFixed(0)}, he should at ${at.toFixed(0)}`);
});

test('land like a feather: opened in the last of the drop he comes down soft and nobody wakes; not at all, and every eye on that crown is open and they put him back', () => {
  const soft = comeDown(0, 300, 170).q;
  assert.ok(soft.log.some((e) => e.what === 'soft') && !soft.woken && !soft.lost, JSON.stringify(soft.log.map((e) => e.what)));
  const { q, host } = comeDown(0, 300, 0);
  assert.equal(q.woken, 1);
  assert.ok(q.asleep.filter((s) => s.crown === 1).every((s) => !Number.isNaN(s.woke)) && q.asleep.filter((s) => s.crown !== 1).every((s) => Number.isNaN(s.woke)));
  for (let i = 0; i < 90; i++) { q.step(DT, host); host.t += DT; }
  assert.ok(q.lost === 1 && q.crest === 0 && Math.abs(q.f.x - q.crests[0].x) < 60, 'back on the crown before');
});

test('a little late is a bump: one of them opens one eye, and he stays', () => {
  const { q } = comeDown(0, 600, 90);
  assert.ok(q.bumps === 1 && !q.woken && !q.lost, `bumps ${q.bumps}, woke ${q.woken}`);
  assert.equal(q.asleep.filter((s) => !Number.isNaN(s.peeks)).length, 1);
  // (his head comes up slowly, he looks, and sinks back; before and long after there is nothing)
  const up = Array.from({ length: 60 }, (_, i) => peekAt(i * DT)), most = up.indexOf(1);
  assert.ok(peekAt(NaN) === 0 && peekAt(-1) === 0 && up[0] === 0 && most > 4 && up[59] === 0);
  assert.ok(up.every((v, i) => !i || Math.abs(v - up[i - 1]) < 0.3), `it jumps: ${up.map((v) => v.toFixed(1)).join(' ')}`);
});

test('softly on top of somebody: nobody is frightened, and he slides down into the bed', () => {
  const { q, host } = comeDown(170, 300, 150), c = q.crests[1];
  assert.ok(q.asleep.some((s) => !Number.isNaN(s.sat)) && !q.woken);
  for (let i = 0; i < 40; i++) { q.step(DT, host); host.t += DT; }
  const at = q.f.x - c.x;
  assert.ok(bedsOn(c).some(([a, b]) => at >= a && at <= b) && !q.lost && q.crest === 1, `he lies at ${at.toFixed(0)}`);
});

test('nobody sails on over the last bed with his thumb down: the hill behind it has him, and he is put back', () => {
  const q = new SwoopPiece(WHOLE), host = hostAt(), n = q.crests.length;
  q.crest = n - 2; Object.assign(q.f, { x: q.crests[n - 2].x + 60, y: q.crests[n - 2].y - 130, vx: SWOOP.cruise, vy: SWOOP.sink, mode: 'glide' });
  q.thumb.down(1);
  for (let i = 0; i < 600 && !q.lost && !q.done; i++) { q.step(DT, host); host.t += DT; }
  assert.ok(q.lost === 1 && !q.done && !q.ends(), `lost ${q.lost}, at ${(q.f.x - q.crests[n - 1].x).toFixed(0)} px from the last crown`);
  assert.match(swoopFaults({ ...WHOLE, hill: undefined }).join(), /no hill behind the last bed/);
});

// ── THE ONE LAW OF WAKING (the lead, 12-25, after READ-1: "who wakes looks like chance")
const LEVEL = swoopRow('painted');
/** him over a place, the leaf shut and falling hard; `open`: it opens this near the leaves (px; 0 never): the piece as something has come of it */
function hit(x: number, crest: number, open: number): { q: SwoopPiece; host: PieceHost & { t: number } } {
  const q = new SwoopPiece(LEVEL), host = hostAt(); q.crest = crest; q.step(DT, host); Object.assign(q.f, { x, y: q.tops.at(x) - 420, vx: 0, vy: 300, mode: 'dive', dropped: true, rested: false });
  for (let i = 0; i < 60 && !q.log.some((e) => ['soft', 'thump', 'open', 'climb'].includes(e.what)); i++) { if (open && q.tops.at(q.f.x) - q.f.y <= open) q.thumb.down(1); q.step(DT, host); host.t += DT; }
  return { q, host };
}
test('WITH THE LEAF OPEN NOBODY WAKES; A HARD FALL WAKES WHOEVER HE HITS: on every crown somebody sleeps on, in the nests, in the trees that breathe, on her who turns over and at the last bed; and one eye opens where it is learned, no more', () => {
  const n = new SwoopPiece(LEVEL), at: Array<[string, number, number]> = [];
  n.crests.forEach((c, i) => { if ((c.sleepers || c.breath || c.turns) && !c.learns) at.push([`crown ${i}`, c.turns ? n.turners.find((q) => q.i === i)!.x : c.breath ? c.x : c.x + (bedsOn(c).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0][0] + 20), i]); });
  for (const d of new Set(n.asleep.filter((q) => q.dip >= 0).map((q) => q.dip))) at.push([`nest ${d}`, n.asleep.find((q) => q.dip === d)!.x, d + 1]);
  assert.ok(at.length >= 10, at.map((a) => a[0]).join());
  for (const [name, x, i] of at) {
    const hard = hit(x, i - 1, 0).q; assert.equal(hard.woken, 1, `${name}: a hard fall, and ${hard.woken} woke`);
    const eyes = hard.asleep.some((q) => q.woke > 0) || hard.lungs.some((q) => q.woke > 0) || hard.turners.some((q) => q.woke > 0); assert.ok(eyes, `${name}: nobody is seen to wake`);
    // (opened ever so late, a frame over the leaves: a bump)
    for (const late of [40, 90, 200]) { const { q, host } = hit(x, i - 1, late); for (let k = 0; k < 30; k++) { q.step(DT, host); host.t += DT; } assert.equal(q.woken, 0, `${name}: the leaf open ${late} px over them, and somebody woke`); }
  }
  // (where it is learned: one eye, he is told, he stays there, and nothing is lost)
  const c = n.crests[1]; assert.ok(c.learns && c.sleepers?.length);
  for (const x of [-140, -98, -52, 60]) { const { q, host } = hit(c.x + x, 0, 0); assert.ok(q.asleep.filter((k) => k.peeks > 0).length === 1 && !q.woken, `${x}: ${q.woken} woke`); assert.equal((q as unknown as { told: number }).told > 0, true); for (let k = 0; k < 60; k++) { q.step(DT, host); host.t += DT; } assert.ok(q.f.mode === 'perch' && q.crest === 1 && !q.lost && !q.sentBack && !q.asleep.some((k) => k.crown === 1 && Math.abs(k.x - q.f.x) < 30), `${x}: ${q.f.mode}, crest ${q.crest}, ${q.f.x - c.x}`); }
});
test('thrown back he comes down on that crown with his leaf open, and lies on nobody (READ-1: "threw him back onto four of them, leaf shut, and they slept on")', () => {
  for (let i = 1; i < crestsOf(LEVEL).length - 1; i++) {
    const { q, host } = hit(crestsOf(LEVEL)[i].x + crestsOf(LEVEL)[i].flat[1] + 200, i, 0); let open = 0, n = 0; if (q.crest !== i) continue;
    for (; n < 90 && q.f.mode !== 'perch'; n++) { q.step(DT, host); host.t += DT; open = (q as unknown as { rig: { open: number } }).rig.open || open; }
    assert.ok(open > 0.6, `crown ${i}: his leaf is ${open.toFixed(2)} open`); assert.ok(!q.asleep.some((k) => k.crown === i && Math.abs(k.x - q.f.x) < 30), `crown ${i}: he stands on somebody`);
  }
});
test('down on the last bed he is home, off a belly too: whatever his thumb does as he slides, he does not hop, and nobody wakes (12-25: he fell on all of them)', () => {
  for (const x of [128, 110, 95]) for (const press of [0, 4, 10, 17, 22]) { const n = crestsOf(LEVEL).length - 1, { q, host } = hit(crestsOf(LEVEL)[n].x + x, n - 1, 120); q.thumb.up(1); for (let k = 0; k < 70; k++) { if (k >= press) q.thumb.down(2); q.step(DT, host); host.t += DT; } assert.ok(!q.woken && !q.log.some((e) => e.what === 'leap'), `${x}, pressed ${press} frames on: ${q.log.map((e) => e.what)}`); }
});
test('on Easy, after two misses in one valley, all of the air rises out of it; on Normal after five, some after three (the lead, 12-25)', () => {
  const k = (s: 'normal' | 'easy', missed: number) => { const q = new SwoopPiece(swoopRow('painted', s)); q.crest = 4; Object.assign(q, { missed }); return +((q as unknown as { airOver(): { k: number } | undefined }).airOver()?.k ?? 0).toFixed(2); };
  assert.deepEqual([0, 1, 2, 3].map((n) => k('easy', n)), [0.85, 0.85, 1, 1]); assert.deepEqual([2, 3, 4, 5].map((n) => k('normal', n)), [0.3, 0.65, 0.65, 1]);
});

// ── SHE TURNS OVER (swoopTurns.ts)
const TURNS = swoopRow('turns');
/** set down beside her on the first of her crowns, `x` from its middle; then his thumb by `hand`, till `until` says so */
function beside(x: number, hand: (t: number, q: SwoopPiece) => boolean, until: (q: SwoopPiece) => boolean, most = 12, open = true): { q: SwoopPiece; t: number } {
  const q = new SwoopPiece(TURNS), host = hostAt(), c = q.crests[1]; q.crest = 1; Object.assign(q.f, { mode: open ? 'settle' : 'dive', x: c.x + x, y: c.y - (open ? 30 : 260), vx: 0, vy: 150, rested: true }); if (open) q.thumb.down(1);
  while (q.f.mode !== 'perch' && q.f.mode !== 'down' && host.t < 3) { q.step(DT, host); host.t += DT; }
  const t0 = host.t; while (host.t - t0 < most && !until(q)) { if (hand(host.t - t0, q)) q.thumb.down(1); else q.thumb.up(1); q.step(DT, host); host.t += DT; }
  return { q, t: host.t - t0 };
}
test('she turns over by herself, and sighs long before she moves; the room beside her is then on the other side; the rows are sound', () => {
  assert.deepEqual(swoopFaults(TURNS), []); assert.ok(swoopFaults({ ...TURNS, waves: TURNS.waves.map((w) => (w.crown?.turns ? { ...w, crown: { ...w.crown, spring: 100 } } : w)) }).length > 0 && swoopFaults({ ...TURNS, waves: TURNS.waves.slice(3) }).length > 0);
  const q = new SwoopPiece(TURNS), host = hostAt(), her = q.turners[0]; let sighed = NaN, sides: number[] = [], was = her.what;
  for (let i = 0; i < 300; i++) { const x = her.x; q.step(DT, host); host.t += DT; if (her.what !== was) { if (her.what === 'sighs') sighed = host.t; was = her.what; } if (Math.abs(her.x - x) > 0.5) assert.ok(host.t - sighed > 0.85, 'moved without a sigh'); if (her.what === 'sleeps' && sides.at(-1) !== her.side) { sides.push(her.side); const [a, b] = her.free(); assert.ok(b - a >= 100 && (her.side > 0 ? b < her.x : a > her.x)); } }
  assert.deepEqual(sides, [1, -1, 1]);
});
test('down beside her like a feather: she sighs, turns over, and up he goes; whenever his thumb comes down it is never dead and never too early, and nothing is lost', () => {
  for (const x of [-100, -70, 90]) for (const at of [0.1, 0.2, 0.35, 0.5, 0.8, 1.1, 1.4]) {
    const { q, t: up } = beside(x, (s) => s > at, (p) => p.f.y < p.crests[1].y - 60);
    assert.ok(q.lost === 0 && q.sentBack === 0 && up - at < 1.05 && up < 2.1, `x ${x}, thumb at ${at}: up after ${up.toFixed(2)} s, ${q.log.map((e) => e.what)}`);
  }
  // (she throws him four times as high as he leaps; and only to hold on does not get him on: he has to dive, as everywhere)
  const { q } = beside(-80, (s) => s > 0.4, (p) => p.f.mode === 'glide'); assert.ok(q.crests[1].y - q.f.y > 420, `${(q.crests[1].y - q.f.y).toFixed(0)} px`);
  const on = beside(-80, (s) => s > 0.4, (p) => p.sentBack > 0 || p.crest >= 2).q; assert.ok(on.sentBack === 1 && on.lost === 0 && on.crest === 1);
  assert.ok(Number.isNaN(on.turners[0].smiles)); assert.ok(!Number.isNaN(beside(-80, () => false, () => false, 10).q.turners[0].smiles), 'thrown for nothing three times, she smiles');
});
test('who only holds is not carried past her, whichever way she lies and whenever he comes (W8-PITCH-2: "she plays my level for me"); who lets go once, early or late, is over', () => {
  // (one thumb held down from the valley before her on, for ever: she tosses him over her belly, and that is all)
  for (let wait = 0; wait < 3.6; wait += 0.3) {
    const q = new SwoopPiece(TURNS), host = hostAt(), look = person({ late: 0.15, wobble: 0, guess: 0.2 }, 3); let held = false;
    while (host.t < 40 && q.crest < 2 && !(q.crest === 0 && q.lost > 3)) { const on = held || (host.t > wait && look(q, host.t)); if (!held && q.crest === 0 && q.f.dropped && on && q.f.mode !== 'dive') held = true; if (on) q.thumb.down(1); else q.thumb.up(1); q.step(DT, host); host.t += DT; }
    assert.ok(q.crest <= 1, `held from the valley on, off at ${wait.toFixed(1)} s: crest ${q.crest}`); if (q.crest === 1) assert.ok(q.log.filter((e) => e.what === 'boing').length > 3);
  }
  /** thrown from the side she is not on, `turns` half turns later; then the thumb goes up `at` px past the edge (never: NaN) and down again low */
  const thrown = (w: number, x: number, turns: number, at: number, low: number) => {
    const q = new SwoopPiece(TURNS), host = hostAt(), c = q.crests[w]; q.crest = w; for (let i = 0; i < turns * 104; i++) for (const t of q.turners) t.step(DT, false, false);
    Object.assign(q.f, { mode: 'settle', x: c.x + x, y: c.y - 40, vx: 0, vy: 150, rested: true }); q.thumb.down(1); let t0 = NaN, off = false, on = false;
    while (host.t < 12 && q.crest === w && q.sentBack === 0) {
      if (q.f.mode === 'perch' && Number.isNaN(t0)) t0 = host.t; const t = host.t - t0; if (t > 0.1 && t < 0.4) q.thumb.up(1); else if (t >= 0.4 && !off) q.thumb.down(1);
      if (!off && t > 0.4 && q.f.mode !== 'perch' && q.f.x > c.x + c.flat[1] + at) { off = true; q.thumb.up(1); } else if (off && !on && (q.tops.at(q.f.x + 40) - q.f.y < low || q.f.y > q.crests[w + 1].y + 200)) { on = true; q.thumb.down(1); }
      q.step(DT, host); host.t += DT;
    }
    return q.crest > w;
  };
  for (const w of [1, 3]) for (const x of [-100, -60, 60, 100]) for (const turns of [0, 1]) assert.ok(!thrown(w, x, turns, NaN, 0), `only holds, crown ${w}, ${x}, ${turns}`);
  for (const x of [-100, -60, 60, 100]) for (const turns of [0, 1]) for (const at of [40, 150, 250]) for (const low of [180, 260]) assert.ok(thrown(1, x, turns, at, low), `lets go ${at} px past the edge, opens ${low} over the leaves, from ${x}, ${turns}`);
});
test('nobody holds: she throws him all the same, he comes down on her belly, and she sighs again; till he holds, however long that is, and nothing is lost', () => {
  const { q } = beside(-80, (s, p) => s > 9 && !p.f.stale, (p) => p.crests[1].y - p.f.y > 300 && p.thumb.held && p.f.mode !== 'dive', 16), boings = q.log.filter((e) => e.what === 'boing').length;
  assert.ok(boings >= 2 && q.crests[1].y - q.f.y > 300 && q.lost === 0 && q.woken === 0, `${boings}, crest ${q.crest}, ${q.log.map((e) => e.what)}`);
});
test('softly on her: she gives, and he slides off; hard, and her eyes are open and he is out', () => {
  const soft = beside(40, () => false, (p) => p.f.mode === 'perch' && Math.abs(p.f.x - p.turners[0].x) > 74, 1); assert.ok(soft.q.lost === 0 && soft.q.woken === 0 && soft.t < 1);
  const hard = beside(40, () => false, (p) => p.lost > 0, 1, false); assert.ok(hard.q.lost === 1 && hard.q.woken === 1 && !Number.isNaN(hard.q.turners[0].woke));
});
test('and when she throws him the small ones on the next crown roll over one after the other: the free place runs along to the other end while he is in the air, and has come to rest before he is there', () => {
  for (const [n, o] of Object.entries(PEOPLE)) for (let s = 1; s <= 6; s++) {
    const q = new SwoopPiece(TURNS), host = hostAt(), h = person(o, s); let from: number[] | null = null, rolled = 0, ended = NaN, there = NaN, left = NaN;
    while (host.t < 120 && q.crest < 4) {
      if (h(q, host.t)) q.thumb.down(1); else q.thumb.up(1);
      const up = q.crest === 3 && q.f.mode !== 'perch' && !(q as unknown as { back: unknown }).back; if (up && !from) { from = q.freeOn(4)[0]; left = host.t; }
      q.step(DT, host); host.t += DT;
      const now = q.asleep.filter((a) => a.roll && host.t >= a.roll.at).length; if (from && up) { rolled = Math.max(rolled, now); if (q.asleep.some((a) => a.roll)) ended = host.t; }
      if (q.crest === 3 && q.f.mode === 'perch') from = null;
      if (from && Number.isNaN(there) && q.crest === 3 && q.f.x > q.crests[4].x - q.crests[4].flat[0]) there = host.t;
    }
    assert.ok(q.crest >= 4 && rolled >= 2 && ended - left < 2.4, `${n} ${s}: crest ${q.crest}, ${rolled} at once, at rest after ${(ended - left).toFixed(1)} s`);
    const lost = q.lost; assert.ok(lost <= 6, `${n} ${s}: ${lost}`);
  }
});

test('the quiet place, the highest crown there is: stands he still, his thumb off, so does somebody, turns to him, and is gone; moves he, they walk on; and no second shadow while he stands there', () => {
  const at = WHOLE.waves.findIndex((w) => w.crown?.quiet) + 1, c = crestsOf(WHOLE); assert.ok(at === WHOLE.shadow && c.every((k, i) => i === at || k.y > c[at].y + 30));
  const stand = (thumb: (t: number) => boolean, most = 6) => {
    const q = new SwoopPiece(WHOLE), host = hostAt(); q.crest = at; Object.assign(q.f, { mode: 'perch', x: c[at].x - 40, y: c[at].y, vx: 0, vy: 0, stale: true, rested: true }); q.thumb.down(1);
    while (host.t < most) { if (thumb(host.t)) q.thumb.down(1); else q.thumb.up(1); q.step(DT, host); host.t += DT; if (q.f.mode === 'perch' && q.crest === at) assert.equal(q.other(), null); }
    return { q, t: host.t };
  };
  // (he comes down with his thumb on the glass: only from when he lifts it)
  const { q } = stand((t) => t < 0.4), at0 = q.watcher.seen; assert.ok(at0 > 0.4 + QUIET.still - 0.1 && at0 < 0.4 + QUIET.still + 0.1 && q.f.mode === 'perch', `noticed at ${at0.toFixed(2)}`);
  const w = (n: number) => inWindow(at0 + n, at0), Q = QUIET, walks = inWindow(at0 - DT, at0);
  assert.ok(walks.steps && walks.turned === 0 && Math.abs(w(0).at - walks.at) < 0.02, 'no jump in its step');
  const looks = w(Q.stops + Q.turns + 0.05); assert.ok(!looks.steps && looks.turned === 1 && looks.there === 1 && w(Q.stops + Q.turns + Q.looks - 0.05).at === looks.at, 'it stands, and looks');
  assert.ok([Q.stops + Q.turns + Q.looks + Q.goes + 0.05, 60, 6000].every((n) => w(n).there === 0), 'and does not come back');
  // (nor is it there before he has been up here)
  { const p = new SwoopPiece(WHOLE), host = hostAt(); p.crest = at - 1; Object.assign(p.f, { mode: 'glide', x: c[at].x - 60, y: c[at].y - 90, vx: 200, vy: 40 }); p.step(DT, host); assert.ok(p.crest === at - 1 && p.other() === null); }
  // on at once, or before it has noticed: then he has seen nothing but somebody who walks; and the second shadow comes with him
  for (const on of [0.3, 0.9]) { const { q: p, t } = stand((s) => s > on, on + 0.9); assert.ok(Number.isNaN(p.watcher.seen) && p.f.mode !== 'perch' && inWindow(t, p.watcher.seen).there === 1 && p.other(), `on after ${on} s: ${p.f.mode}`); }
});

test('the way on: his legs are his own till he takes the leaf at the brink, then his thumbs are the flight\'s; the first step is over solid ground: whatever his thumb does there, he loses nothing', () => {
  const row = swoopRow('level'); assert.deepEqual(swoopFaults(row), []);
  const from = (hand: (t: number, q: SwoopPiece) => boolean) => {
    const q = new SwoopPiece(row), p = { x: row.x - 400, y: row.y, grounded: true }, got: unknown[] = [], host = { ...hostAt(), player: p, thumbs: (k: unknown) => { got.push(k); } } as unknown as PieceHost & { t: number };
    for (let i = 0; i < 30; i++) { host.t += DT; q.step(DT, host); assert.ok(!q.places(host) && got.length === 0 && q.comesIn() === 1); }
    p.x = row.x + 10; host.t += DT; q.step(DT, host); assert.ok(q.places(host) && got.length === 1 && got[0] === q.thumb, 'he has the leaf');
    const t0 = host.t; while (host.t < t0 + 20 && q.crest < 1) { if (hand(host.t - t0, q)) q.thumb.down(1); else q.thumb.up(1); host.t += DT; q.step(DT, host); }
    assert.ok(q.crest === 1 && q.lost === 0, `crest ${q.crest}, lost ${q.lost}`); assert.equal(q.comesIn(), 0);
  };
  from((t) => t > 1.2); for (const [off, on] of [[0.2, 0.2], [0.5, 0.3], [0.9, 0.2], [0.3, 1.2]]) from((t) => t % (off + on) >= off);
});
test('nobody is woken but by a fall: no cheer, no chime, no punch in it, the only loud thing is a thump; and he does not yawn, arms up, as he comes down among them (the lead, 12-24)', () => {
  assert.equal(new SwoopPiece(WHOLE).softly, true); const src = fs.readFileSync(new URL('./pieces/swoopPiece.ts', import.meta.url), 'utf8');
  assert.deepEqual([...src.matchAll(/sound\.play(\w+)\(/g)].map((m) => m[1]).filter((w) => /Chime|Punch|Victory|Sting|Cheer|Pickup$/.test(w) && w !== 'LeafPickup'), []);
  assert.ok([...src.matchAll(/playLand\(([\d.]+)\)/g)].every((m) => Number(m[1]) <= 0.4)); assert.match(src, /stayAwake\(host\.t\);\n    if \(this\.done\) return;/);
  for (const w of ['whole', 'level', 'painted'] as const) assert.deepEqual(swoopToyLayout('normal', w).grows, []);
});
test('the first hold with the leaf in his paw flies him, however his thumbs come to be there: real fingers through the touch layer (W8-PITCH-2: "the first hold does nothing")', () => {
  type Do = ['down' | 'move' | 'up', number, number]; // (what, which finger, s since he took the leaf; before 0: on the way)
  const none = () => {}, row = swoopRow('level');
  const fly = (does: Do[], most = 6) => {
    let owner: ThumbReader | null = null; const g = new TouchGestures({ move: none, duck: none, jumpPress: none, jumpRelease: none, punch: none, punchCancel: none, kick: none, mega: none, climb: none, feedback: none } as never, () => 390, { assist: () => false, air: () => false, megaReady: () => false, thumbs: () => owner } as never);
    const q = new SwoopPiece(row), p = { x: row.x - 200, y: row.y, grounded: true }, host = { ...hostAt(), steer: 1, player: p, thumbs: (k: ThumbReader | null) => { if (k !== owner) { k?.reset(); owner = k; } } } as unknown as PieceHost & { t: number }, todo = [...does];
    let leapt = NaN, folded = NaN;
    for (let t = -1; t < most; t += DT) {
      while (todo.length && todo[0][2] <= t + 1e-6) { const [w, id] = todo.shift()!, x = 90 + id * 200 + (w === 'move' ? 60 + t * 3 : 0); if (w === 'down') g.down(id, x, 700, t * 1000); else if (w === 'move') g.move(id, x, 700, t * 1000); else g.up(id, x, 700, t * 1000); }
      if (g.active) g.tick(t * 1000);
      if (t >= -1e-6) p.x = row.x + 10;
      q.step(DT, host); host.t += DT;
      if (Number.isNaN(leapt) && q.log.some((e) => e.what === 'leap')) leapt = t; if (Number.isNaN(folded) && q.log.some((e) => e.what === 'fold')) folded = t;
    }
    assert.equal(q.lost, 0); return { leapt, folded };
  };
  const run: Do[] = [['down', 0, -0.9], ['move', 0, -0.8]], at = (r: { leapt: number }, a: number, w: string) => assert.ok(Math.abs(r.leapt - a) < 0.12, `${w}: off at ${r.leapt.toFixed(2)}, not ${a}`);
  at(fly([...run, ['up', 0, 0.3], ['down', 0, 1.6]]), 1.6, 'it lifts without a tremble, and presses again (the same finger, by its number)');
  at(fly([...run, ['move', 0, 0.2], ['up', 0, 0.3], ['down', 1, 1.6]]), 1.6, 'it trembles, lifts, presses');
  at(fly([...run, ['up', 0, -0.05], ['down', 1, 1.5]]), 1.5, 'it lifted a moment before');
  at(fly([...run, ['up', 0, 0.2], ['down', 1, 0.5]]), ENDS.takes, 'it presses while he is still taking it: off as soon as he has');
  at(fly([...run, ['down', 1, 1.4], ['up', 0, 3]]), 1.4, 'the other thumb, the first still lying there');
  at(fly([...run, ['move', 0, 0.4], ['down', 1, 1.3], ['move', 0, 1.5]]), 1.3, 'the other thumb, the first trembling');
  const two = fly([...run, ['move', 0, 0.4], ['down', 1, 1.3], ['move', 0, 1.8], ['move', 0, 2], ['up', 1, 2.2]]); assert.ok(Math.abs(two.folded - 2.2) < 0.12, `the other thumb lifts: he falls, whatever the first does (${two.folded.toFixed(2)})`);
  const held = fly([...run, ['move', 0, 0.4], ['move', 0, 1], ['move', 0, 2], ['up', 0, 2.6]]); at(held, ENDS.means, 'it never lifts: 0.4 s after the leaf is his it is a hold');
  assert.ok(ENDS.means <= ENDS.takes + 0.41); at(fly(run), ENDS.means, 'it never lifts, and never stirs'); at(fly([['down', 0, -0.9], ['move', 0, -0.8], ['up', 0, -0.4], ['down', 1, -0.1]]), ENDS.means, 'another one, pressed a moment before the leaf, and it never stirs'); assert.ok(Math.abs(held.folded - 2.6) < 0.12);
  assert.ok(Number.isNaN(fly([...run, ['move', 0, 0.4], ['up', 0, 0.7]]).leapt), 'nobody presses: he stands');
});
test('the way off: the leaf is laid over the smallest one, it goes dark, he is set down once at the foot of the wood with his thumbs his own again; the door ends it, not the flight', () => {
  const row = swoopRow('level'), q = new SwoopPiece({ ...row, walk: undefined }), down: number[][] = [], got: unknown[] = [], n = q.crests.length - 1, c = q.crests[n];
  const host = { ...hostAt(), thumbs: (k: unknown) => { got.push(k); }, setDown: (...a: number[]) => { down.push(a); } } as unknown as PieceHost & { t: number };
  q.crest = n - 1; q.step(DT, host); Object.assign(q.f, { mode: 'settle', x: c.x + 26, y: c.y - 60, vx: 0, vy: 150, dropped: true }); q.thumb.down(1);
  const parts: string[] = []; let dark = false; for (let i = 0; i < 400 && !q.done; i++) { host.t += DT; q.step(DT, host); if (parts[parts.length - 1] !== q.part) parts.push(q.part); if (q.allDark()) dark = true; if (down.length === 0) assert.ok(q.places(host)); }
  assert.deepEqual(parts, ['flies', 'lays', 'foot']); assert.ok(q.done && dark && !q.allDark() && !q.ends() && !q.places(host) && q.comesIn() === 1);
  assert.deepEqual(down, [[row.foot!.x, row.foot!.y, 1]]); assert.equal(got[got.length - 1], null);
});

test('the rows: what nobody can fly, and what everybody can asleep, throws in words', () => {
  for (const w of ['six', 'on', 'land', 'whole'] as const) { assert.deepEqual(swoopFaults(swoopRow(w)), [], w); if (w !== 'on' && w !== 'whole') assert.ok(wayOver(swoopRow(w)), `${w}: no way over`); }
  // (the planner knows no breath: the whole flight up to its three trees, and on from the crown after them; over the trees fly the tests above)
  const from = crestsOf(WHOLE).findIndex((c) => c.breath) - 1, on = crestsOf(WHOLE).findIndex((c) => c.mast);
  assert.ok(from === 7 && on === 12 && wayOver({ ...WHOLE, waves: WHOLE.waves.slice(0, from) }) && wayOver(WHOLE, on), `whole: no way over (${from}, ${on})`);
  assert.deepEqual(swoopFaults(AIR), []); // (its way over needs the breath: the hands above fly it)
  const says = (waves: Wave[]) => swoopFaults({ x: 0, y: 0, waves } as SwoopRow).join('; '), W: Wave = { air: 540, deep: 540, up: 0 };
  assert.match(says([{ ...W, air: 300 }]), /300 px of air/);
  assert.match(says([{ ...W, deep: 300, up: -40 }]), /300 px deep/);
  assert.match(says([{ ...W, deep: 380 }]), /gives less back/);
  assert.match(says([{ ...W, up: 90 }]), /climbs 90/);
  assert.match(says([W, W, W]), /third in a row/);
  assert.match(says([{ ...W, nest: [0] }]), /no basin/);
  assert.match(says([{ ...W, crown: { flat: [100, 100], land: true, sleepers: [-60, 0, 60] } }]), /no bed/);
  assert.match(says([{ ...W, crown: { flat: [100, 100], land: true, spring: 480 } }, { ...W, air: 460, up: 200 }]), /needs 520/);
  assert.match(says([{ ...W, crown: { flat: [110, 110], breath: 400 } }, { ...W, up: 320 }]), /needs 100 more/);
  assert.match(says([{ ...W, crown: { flat: [60, 60], breath: 400 } }, W]), /narrower than 170/);
});

// ── HER THREE VALLEYS (swoopHer.ts; the lead, 12-25: "in each she does something she has not done yet, and he copies it. No new danger, no word")
test('her three valleys: she combs the treetops and petals fly for her and for him; she turns over once and his leaf turns him after her; she comes beside him over a long glide, for a breath, and is gone; on both settings, every hand', () => {
  for (const set of ['normal', 'easy'] as const) for (const [name, o] of Object.entries(PEOPLE)) for (const seed of [1, 2, 3, 4]) {
    const row = swoopRow('painted', set), q = new SwoopPiece(row), host = hostAt(), hand = person(o, seed), at = (t: string) => row.waves.findIndex((w) => w.her === t), [a, b, c] = ['combs', 'rolls', 'beside'].map(at), by = `${set}, ${name}, ${seed}`;
    assert.ok(a > row.shadow! && b === a + 1 && c === b + 1 && c < row.waves.length - 2, 'behind the quiet place, and the last one before the bed he flies alone');
    let held = false, before = 0, turned = 0, hers = 0, near = 0, was = 0; const petals = () => q.her.petals.filter((p) => !Number.isNaN(p.up)).length;
    q.part = 'flies'; q.crest = a; Object.assign(q.f, { mode: 'perch', x: q.crests[a].x, y: q.crests[a].y, rested: true, stale: false });
    while (host.t < 90 && q.crest <= c + 1) {
      const h = hand(q, host.t); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); } q.step(DT, host); host.t += DT;
      const o_ = q.other(), look = o_ && q.her.look(o_.x, q.f.x, q.crest);
      if (q.crest === a && !before && petals()) before = q.her.petals.some((p) => Math.abs(p.x - q.f.x) < 64) && q.tops.at(q.f.x) - q.f.y < 130 ? 2 : 1; // (2: he was there himself)
      if (q.crest === b) { if (look && look.turn < 0) hers++; const u = q.her.turned; if (u) { turned = Math.min(turned, u); if (!was) assert.ok(hers > 0, `${by}: he turns before she has`); } was = u; }
      if (look && q.her.glides && Math.abs(look.x - q.f.x - 112) < 12 && q.f.mode !== 'perch') near += DT;
    }
    assert.equal(before, 1, `${by}: her wing lifts the first petals, before he is there`); assert.ok(petals() >= 18, `${by}: ${petals()} petals`);
    assert.ok(turned < -5.5 && q.her.turned === 0, `${by}: he turned ${turned.toFixed(1)}`); assert.ok(near > 1.5, `${by}: beside him ${near.toFixed(1)} s`); assert.ok(q.her.leaves && !q.other(), `${by}: and gone`);
  }
});
test('and nothing of it moves him: over the first two the same thumb flies the same way, step by step, whether she does it or not; and her way there is worked out in a moment, or the level would stand still as it starts', () => {
  const row = swoopRow('painted'), bare: SwoopRow = { ...row, waves: row.waves.map(({ her, ...w }) => (her === 'beside' ? { ...w, her } : w)) }, i = row.waves.findIndex((w) => w.her === 'combs');
  const fly = (r: SwoopRow) => { const q = new SwoopPiece(r), host = hostAt(), hand = person(PEOPLE['an ordinary hand, 0.3 s'], 7), out: string[] = []; let held = false; q.part = 'flies'; q.crest = i; Object.assign(q.f, { mode: 'perch', x: q.crests[i].x, y: q.crests[i].y, rested: true, stale: false }); while (host.t < 12) { const h = hand(q, host.t); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); } q.step(DT, host); host.t += DT; out.push(`${q.f.x.toFixed(3)} ${q.f.y.toFixed(3)} ${q.f.mode}`); } return out; };
  assert.deepEqual(fly(row), fly(bare));
  // (12-25: with a crown a little longer there was no way for her at all, and the search for one took 51 s)
  for (const s of ['normal', 'easy'] as const) { const r = { ...swoopRow('painted', s), x: 3001 }, t = performance.now(); assert.ok(shadowWay(r)?.length, s); assert.ok(performance.now() - t < 6000, `${s}: ${((performance.now() - t) / 1000).toFixed(1)} s`); }
});
test('WHERE TO, before he goes (READ-2, 12-26: "the leap into the big valley starts blind"): as he stands at the edge of a crown, the phone turned or not, the top of the next one is in the picture; the last bed alone he comes to falling', () => {
  // (upright the picture is as wide as one valley: how far along he sees there is asked above, as he glides up to where he lets go)
  const row = swoopRow('painted'), blind: string[] = [];
  for (const [w, h, name] of [[1688, 780, 'turned'], [720, 1558, 'upright']] as const) for (let i = 1; i < row.waves.length - 1; i++) {
    const q = new SwoopPiece(row), host = Object.assign(hostAt(), { view: { x: 0, y: 0, w, h } }) as unknown as PieceHost & { t: number }, c = q.crests[i], next = q.crests[i + 1], cam = { x: 0, y: c.y - 400 }; q.part = 'flies'; q.crest = i;
    Object.assign(q.f, { mode: 'perch', x: c.x + c.flat[1] - 16, y: c.y, rested: true, stale: false }); for (let k = 0; k < 60; k++) { q.layView(host, cam); }
    const under = cam.y + h - next.y, along = cam.x + w - (next.x - next.flat[0]), over = q.f.y - 120 - cam.y; if (under < 40 || (name === 'turned' && along < 20) || next.y < cam.y || over < 0) blind.push(`${name}, crown ${i}: ${Math.round(under)} px of the next one under its top, ${Math.round(along)} along, he ${Math.round(over)} from the picture's top`);
  }
  assert.deepEqual(blind, []);
});
