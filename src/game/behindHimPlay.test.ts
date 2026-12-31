/** 9-8's GRAY TOY on the real engine (direct/behindHarness.ts; ENG-W5D), played by three hands (tools/testlink/w98hand.mjs): every one of them gets to the end, on both settings, and nobody is
 *  ever stuck; a gate never comes down on him; standing still anywhere costs nothing but the way from the last knot. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { behindLayout, behindPaintLayout, behindRoute, S98, THREAD98_TOY, type Way98 } from './direct/behindHarness.ts';
import { by, level98 } from './direct/level98.ts';
import { BEHIND, behindFaults, Seesaw } from './behindHim.ts';
import { GameEngine } from './engine.ts';
import type { RealPlay } from './realPlay.ts';
import type { BehindHimPiece } from './pieces/behindHimPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand98 } from '../../tools/testlink/w98hand.mjs';

const heartsOf = (r: RealPlay) => r.p.hp;
const open = (way: Way98, set: 'normal' | 'easy') => {
  const r = chairToy(THREAD98_TOY, (s) => behindLayout(s, way), set), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void } };
  const q = e.pieces.find((k) => k.kind === 'behindHim') as unknown as BehindHimPiece, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; };
  for (let k = 0; k < 25; k++) r.frame({});
  return { r, q, end };
};

test('three hands, both settings, three ways each: all of them hold the last ring, it stands beside them, and goes out with them', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['late', 'child', 'never']) for (let seed = 1; seed <= 3; seed++) {
    const { r, q, end } = open('whole', set), h = hand98(r.e, behindRoute('whole'), who, seed), hearts = heartsOf(r);
    let k = 0, was = [...q.up];
    for (; k < 30 * 200 && !end.won; k++) {
      r.frame(h.pad());
      // (it never comes down on him)
      q.row.gates.forEach((g, n) => { if (Math.abs(r.p.x - g.x) < 28 && r.p.y > g.top && r.p.y <= g.floor) assert.ok(q.up[n] >= was[n], `${set} ${who} ${seed}: gate ${n} comes down on him`); });
      was = [...q.up];
    }
    assert.ok(end.won, `${set} ${who} ${seed}: not at the end after ${(k / 30).toFixed(0)} s, step ${h.n}, zings ${q.it.count.zings}`);
    assert.ok(q.it.stays && q.it.stood >= BEHIND.opens, 'it stands beside him, and he has looked at it');
    assert.ok(Math.abs(q.beside!.x - r.p.x) < 120 && Math.abs(q.beside!.y - (r.p.y - 30)) < 30, `it goes out with him: at ${q.beside!.x.toFixed(0)}, he at ${r.p.x.toFixed(0)}`);
    assert.equal(heartsOf(r), hearts, 'it takes no heart');
    // (no hand that ever stops is under two minutes; the one that never does takes 1:54 to 1:56: the lead, 12-26, no filler for it)
    assert.ok(k / 30 >= (who === 'never' ? 112 : 120) && k / 30 < 190, `${set} ${who} ${seed}: ${(k / 30).toFixed(0)} s`);
  }
});

test('THE SHAFT LETS NOBODY FALL FROM ITS TOP (the lead, 12-28: nine catches there): a vine that ends in the air ends the climb, however long he pushes up; the middle one swings him out to the right, whatever side he faced; and out there a step keeps him from walking back in', () => {
  const { r, q } = open('shaft', 'normal'), X = S98.x0, V = (r.e as unknown as { vines: Array<{ x: number; topY: number; ends?: true }> }).vines, roof = S98.over + 24;
  const up = (x: number, face: 1 | -1, pad: object, secs: number) => { q.it.back(); r.stand(X + x, S98.shaft); r.p.facing = face; for (let k = 0; k < 4; k++) r.frame({}); for (let k = 0; k < 30 * secs; k++) { q.it.back(); r.frame({ up: true, ...pad }); } };
  for (const x of [162, 338]) {
    const v = V.find((w) => w.x === X + x)!; assert.ok(v.ends);
    up(x, 1, {}, 6);
    assert.ok(r.p.climbing && r.p.x === v.x && Math.abs(r.p.y - v.topY) < 14, `he hangs at the top of the vine at ${x}: ${Math.round(r.p.x - X)}, ${Math.round(r.p.y - v.topY)}`);
    assert.ok(r.p.y - 70 > roof, 'and his head is clear of the floor over it');
  }
  for (const face of [1, -1] as const) {
    up(250, face, {}, 6);
    for (let k = 0; k < 30; k++) { q.it.back(); r.frame({}); }
    assert.ok(r.p.grounded && r.p.x > X + 262 && r.p.y <= S98.over && r.p.y >= S98.over - 60, `facing ${face} he stands out there: ${Math.round(r.p.x - X)}, ${Math.round(r.p.y - S98.over)}`);
  }
  r.stand(X + 380, S98.over); for (let k = 0; k < 60; k++) { q.it.back(); r.frame({ left: true }); }
  assert.ok(r.p.grounded && r.p.y === S98.over && r.p.x > X + 300, `he runs back and stands before the step: ${Math.round(r.p.x - X)}`);
});

test('NOBODY STANDS FOUR SECONDS WITHOUT AN ANSWER (READ-2 and the lead, 12-28: he waited under the lantern, the right thing, and nothing came for 50 s): at every knot, from every spot of its floor he can walk to and stand on, it is out within three seconds, and after that something happens every four till it has him; and under a dark lantern it comes and lights it', () => {
  const X = S98.x0, knots = open('whole', 'normal').q.row.knots, asked = knots.map(() => 0); let longest = 0;
  for (const set of ['normal', 'easy'] as const) for (let k = 0; k < knots.length; k++) for (let x = 24; x <= 476; x += k === 1 ? 10 : 28) {
    const { r, q } = open('whole', set), K = knots[k], here = () => Math.abs(r.p.y - K.floor) < 90;
    if (Math.abs(X + x - K.x) < 40) continue;
    q.it.knot = k; q.it.back(); q.it.afar = false; r.stand(K.x, K.floor); for (let i = 0; i < 6; i++) r.frame({});
    const n0 = q.told.length, since = () => q.told.slice(n0);
    // (the last knot stands between a gate and a stone: over that he hops)
    if (k === knots.length - 1 && x > 380 && x < 440) r.stand(X + x, K.floor);
    for (let i = 0; i < 60 && Math.abs(r.p.x - X - x) > 14 && here(); i++) r.frame({ [X + x > K.x ? 'right' : 'left']: true });
    if (Math.abs(r.p.x - X - x) > 16 || !here()) continue;
    asked[k]++;
    const lamp = q.row.lanterns.findIndex((l) => !l.wicks && !l.rides && !l.bud && !l.cord && l.y > K.floor - 60 && l.y < K.floor && Math.abs(l.x - r.p.x) < 42), from = q.it.t;
    let last = from, silent = 0;
    for (let i = 0; i < 30 * 14 && !q.it.count.zings; i++) { r.frame({}); const t = since().at(-1)?.t ?? from; if (t > last) last = t; silent = Math.max(silent, q.it.soft && q.it.it ? 0 : q.it.t - last); }
    const out = (since().find((e) => e.what === 'comes')?.t ?? 99) - from, at = `${set}, knot ${k}, he stands at ${x}`;
    assert.ok(out < 3, `${at}: it is out after ${out.toFixed(1)} s`); assert.ok(silent < 4, `${at}: nothing for ${silent.toFixed(1)} s`);
    if (lamp >= 0) { const lit = (since().find((e) => e.what === 'lights' && e.n === lamp)?.t ?? 99) - from; assert.ok(lit < 4, `${at}, under lantern ${lamp}: lit after ${lit.toFixed(1)} s`); }
    longest = Math.max(longest, out, silent);
  }
  assert.ok(asked.every((n) => n >= 2), `spots asked, knot by knot: ${asked}`);
  // (READ-2's other one: to the gate, to the lantern, back to the gate, and there he waits: it goes his way, by the lantern, and the gate goes up)
  for (const set of ['normal', 'easy'] as const) {
    const { r, q } = open('turn', set), go = (x: number) => { for (let i = 0; i < 90 && Math.abs(r.p.x - X - x) > 12; i++) r.frame({ [X + x > r.p.x ? 'right' : 'left']: true }); };
    go(210); for (let i = 0; i < 10; i++) r.frame({});
    const gate = q.row.gates.findIndex((g) => g.floor === S98.turn), n0 = q.told.length;
    go(110); go(340); if (!q.it.it) go(110); const t = q.it.t; let i = 0; for (; i < 30 * 8 && q.up[gate] < 1 && !q.it.count.zings; i++) r.frame({});
    assert.ok(q.up[gate] >= 1 && q.it.t - t < 6, `${set}: the gate after ${(q.it.t - t).toFixed(1)} s, ${q.told.slice(n0).map((e) => e.what).join(' ')}`);
  }
  // (and it sits before him, he looks at it for 6 s or for 18 before he hops over it and goes to the lantern: what he thought about it for is no part of his way; it repeated that, 14 s later)
  for (const set of ['normal', 'easy'] as const) for (const looks of [2, 6, 18]) {
    const { r, q } = open('turn', set), gate = q.row.gates.findIndex((g) => g.floor === S98.turn);
    for (let i = 0; i < 90 && Math.abs(r.p.x - X - 110) > 12; i++) r.frame({ left: true });
    for (let i = 0; i < 90 && q.it.shyT < 0; i++) r.frame({}); assert.ok(q.it.shyT >= 0, 'it sits before him');
    for (let i = 0; i < 30 * looks; i++) r.frame({});
    for (let i = 0; i < 60 && r.p.x < X + 330; i++) { const z = q.it.it!, by = z.x - r.p.x; r.frame({ right: true, press: r.p.grounded && by > 0 && by < 90, jump: true }); }
    assert.equal(q.it.count.zings, 0, `${set}, ${looks} s: over it`); const t = q.it.t; let i = 0; for (; i < 30 * 8 && q.up[gate] < 1 && !q.it.count.zings; i++) r.frame({});
    assert.ok(q.up[gate] >= 1 && q.it.t - t < 4, `${set}, he looked for ${looks} s: the gate ${(q.it.t - t).toFixed(1)} s after he was at the lantern`);
  }
});

test('WHO FALLS BACK GETS UP AGAIN, below every knot, at every hole of its floor, whether he had come by the knot up there or not (the lead, 12-28: he had not, what follows him waited up there, and he hopped under dead buds for good)', () => {
  const S = level98('normal').beats[0].floors!, X = S98.x0, knots = open('whole', 'normal').q.row.knots; let asked = 0;
  for (const set of ['normal', 'easy'] as const) for (const by of [false, true]) for (let k = 1; k < knots.length; k++) for (const x of [36, 60, 100, 404, 440, 464]) {
    const K = knots[k], under = (y: number, x0: number) => S.filter((f) => f.y > y && f.x0 <= x0 && f.x1 >= x0).map((f) => f.y), { r, q } = open('whole', set);
    if (S.some((f) => f.y === K.floor && f.x0 - 8 <= X + x && f.x1 + 8 >= X + x)) continue;
    // (a gate that has shut behind him stands between him and that hole: he never comes to it)
    if (q.row.gates.some((g) => g.floor === K.floor && (K.x - g.x) * (X + x - g.x) < 0)) continue;
    q.it.knot = k; q.it.back(); q.it.afar = true;
    if (by) { r.stand(K.x, K.floor); for (let i = 0; i < 8; i++) r.frame({}); assert.ok(!q.it.afar); }
    r.stand(X + x, Math.min(...under(K.floor, X + x))); asked++;
    const h = hand98(r.e, behindRoute('whole'), 'late', 1); h.to(k);
    let i = 0; for (; i < 30 * 45 && !(i > 10 && q.it.knot === k && !q.it.afar && r.p.grounded && Math.abs(r.p.y - K.floor) < 4); i++) r.frame(h.pad());
    assert.ok(i < 30 * 45, `${set}, ${by ? 'he had' : 'he had not'} come by knot ${k}, and fell at ${x}: he stands at ${Math.round(r.p.x - X)}, ${Math.round(r.p.y - K.floor)} below it`);
  }
  assert.ok(asked > 60, `${asked} falls`);
});

test('NOBODY IS KEPT: the smallest hand, half a second behind all it sees, goes up too, both settings, and no floor has it more than a few times (12-26: one gate kept it for good)', () => {
  for (const set of ['normal', 'easy'] as const) for (let seed = 1; seed <= 4; seed++) {
    const { r, q, end } = open('whole', set), h = hand98(r.e, behindRoute('whole'), 'small', seed), at: Record<number, number> = {};
    let was = 0, k = 0;
    for (; k < 30 * 190 && !end.won; k++) { r.frame(h.pad()); if (q.it.count.zings > was) { was = q.it.count.zings; at[q.it.knot] = (at[q.it.knot] ?? 0) + 1; } }
    assert.ok(end.won, `${set} ${seed}: at step ${h.n} after ${(k / 30).toFixed(0)} s, caught by knot ${JSON.stringify(at)}`);
    assert.ok(Object.values(at).every((n) => n <= 5), `${set} ${seed}: ${JSON.stringify(at)}`);
  }
});

test('he stands still on every storey: a breath, and he is at the last knot again, whole, with nothing burning', () => {
  for (const [way, at] of [['turn', S98.turn], ['hop', S98.hop], ['cords', S98.cords], ['row', S98.row], ['throw', S98.throw], ['shaft', S98.shaft], ['slide', S98.slide], ['round', S98.round], ['under', S98.under], ['stair', S98.stair], ['run', S98.run], ['all', S98.all]] as const) {
    const { r, q } = open(way, 'normal'), K = { ...q.it.home }, hearts = heartsOf(r);
    assert.equal(K.floor, at);
    for (let k = 0; k < 9; k++) r.frame({ [way === 'all' || way === 'shaft' || way === 'round' /* (at their right the way he came up by lies open) */ || way === 'stair' || way === 'throw' /* (... and here its first bud hangs, or a step stands) */ ? 'left' : 'right']: true });
    let n = 0;
    for (; n < 90 && !q.it.count.zings; n++) r.frame({});
    // (beside a knot that teaches him it is out in time too, and sits before him: it does him nothing till he runs into it)
    if (q.row.knots[q.it.knot].shy) { assert.equal(q.it.count.zings, 0, way); assert.ok(q.it.it && q.it.shyT >= 0, `${way}: it sits there`); continue; }
    // (nor does one whose light follows him closer come out at his heels: it lets him go first, for a second and a half)
    assert.ok(n / 30 > 1 && n / 30 < (q.row.knots[q.it.knot].nearer ? 2.2 : 2.1), `${way}: it had him after ${(n / 30).toFixed(2)} s`);
    for (let k = 0; k < 40; k++) r.frame({});
    assert.ok(Math.abs(r.p.x - K.x) < 3 && Math.abs(r.p.y - K.floor) < 3, `${way}: at (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}), the knot at (${K.x}, ${K.floor})`);
    assert.ok(hearts > 0); assert.equal(heartsOf(r), hearts);
    assert.ok(q.it.lit.every((l) => l === 0) && q.it.it === null);
  }
});

/**
 * IT NEVER LIES STILL FOR GOOD (the law, the lead, 12-28: he stood at the third room's gate, 23 px from its knot, and the light lay under the dark lantern for four minutes): whatever he does and wherever he stands,
 * it rests no longer than three seconds while there is way of his left that it has not gone (the thread between it and him, the last of it beside him left out). The one thing it may wait for is he himself, the
 * first time it sits down before him (a shy knot): he has been by no lantern yet, and it stirs. In the last room it comes to him, and not along his way
 */
const LIES = 3;
const watch = (r: RealPlay, q: BehindHimPiece) => {
  let at = '', still = 0;
  return () => {
    const b = q.it, now = b.it ? `${Math.round(b.it.x)},${Math.round(b.it.y)}` : 'in the knot', lesson = b.shyT >= 0 && !((b as unknown as { lampAt: number }).lampAt > 0);
    const left = !b.stays && !b.soft && !lesson && !b.afar && b.thread.some((w) => (Math.abs(w.x - r.p.x) > 60 || Math.abs(w.y - r.p.y) > 165));
    still = left && now === at ? still + 1 / 30 : 0; at = now;
    assert.ok(still <= LIES, `it has lain ${still.toFixed(1)} s at ${now} (tower ${b.it ? Math.round(b.it.x - S98.x0) : '-'}), he at ${Math.round(r.p.x - S98.x0)}, ${Math.round(r.p.y)}, knot ${b.knot}; the last of it: ${q.told.slice(-6).map((e) => `${e.t.toFixed(1)} ${e.what}${e.n ?? ''}`).join(', ')}`);
  };
};

test('THE LAW, walked at random: in every room, both settings, he goes, hops, climbs and stops as it comes, and stands now and then half a minute', () => {
  for (const set of ['normal', 'easy'] as const) for (const way of ['whole', 'turn', 'hop', 'cords', 'row', 'throw', 'shaft', 'slide', 'round', 'under', 'stair', 'run', 'all'] as const) for (let seed = 1; seed <= 6; seed++) {
    const { r, q } = open(way, set), sees = watch(r, q); let s = seed * 7919 + way.length * 101; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 30 * 100 && !q.it.stays;) {
      const u = rnd(), n = Math.round(30 * (u < 0.55 ? 0.15 + rnd() * 1.1 : u < 0.9 ? 0.2 + rnd() * 2 : 5 + rnd() * 25)), side = rnd() < 0.5 ? 'left' : 'right', go = u < 0.55, up = rnd() < 0.35, hop = go && rnd() < 0.5;
      for (let i = 0; i < n; i++, k++) { r.frame({ ...(go ? { [side]: true } : {}), ...(go && up ? { up: true } : {}), press: hop && r.p.grounded && i % 12 === 0, jump: hop }); try { sees(); } catch (e) { throw new Error(`${set}, ${way}, walk ${seed}, ${(k / 30).toFixed(1)} s: ${(e as Error).message}`); } }
    }
  }
});

test('THE LAW, at every gate and every knot: he does the room as he should, or only a part of it, in any order, and then stands half a minute at the gate, on the knot, or between them', () => {
  for (const way of ['turn', 'hop', 'cords', 'row', 'throw', 'shaft', 'slide', 'round', 'under', 'stair', 'run', 'all'] as const) {
    const n0 = open(way, 'normal').q.it.knot, knots = open(way, 'normal').q.row.knots, K = knots[n0], gates = open(way, 'normal').q.row.gates.filter((g) => g.floor <= K.floor + 4 && g.floor > (knots[n0 + 1]?.floor ?? -Infinity) - 4 && !g.out);
    for (const who of ['late', 'child', 'small'] as const) for (const stop of [1, 2, 3, 4, 5, 6, 8, 10, 12]) for (const place of ['here', 'gate', 'knot', 'by the knot'] as const) {
      const { r, q } = open(way, 'normal'), h = hand98(r.e, behindRoute(way), who, 11), sees = watch(r, q), say = (e: unknown) => new Error(`${way}, ${who}, ${stop} s of it, then ${place}: ${(e as Error).message}`);
      try {
        for (let k = 0; k < 30 * stop && q.it.knot === n0; k++) { r.frame(h.pad()); sees(); }
        const g = gates.find((w) => Math.abs(w.floor - r.p.y) < 60), H = q.it.home, to = place === 'here' ? r.p.x : place === 'gate' ? (g ? g.x + Math.sign(r.p.x - g.x) * 30 : NaN) : place === 'knot' ? H.x : H.x + (seedOf(stop) ? 22 : -22);
        if (Number.isNaN(to)) continue;
        for (let k = 0; k < 150 && Math.abs(r.p.x - to) > 6; k++) { const it = q.it.it, near = !!it && Math.abs(it.y - r.p.y) < 40 && (it.x - r.p.x) * (to - r.p.x) > 0 && Math.abs(it.x - r.p.x) < 95; r.frame({ [r.p.x < to ? 'right' : 'left']: true, press: near && r.p.grounded, jump: true }); sees(); }
        for (let k = 0; k < 30 * 30; k++) { r.frame({}); sees(); }
      } catch (e) { throw say(e); }
    }
  }
});
const seedOf = (n: number) => n % 2 === 0;

test('PUT BACK, HE GETS AWAY (the law, the lead, 12-28: it had him again before he was off the spot, up to eight times on end): from the knot he is set back to nothing has him for the next two and a half seconds after he has set out, whatever he does, in every room, both settings, by hands however late', () => {
  let asked = 0;
  for (const set of ['normal', 'easy'] as const) for (const way of ['whole', 'turn', 'hop', 'cords', 'row', 'throw', 'shaft', 'slide', 'round', 'under', 'stair', 'run', 'all'] as const) for (const late of [0, 3, 6]) for (let seed = 1; seed <= 8; seed++) {
    const { r, q } = open(way, set), h = hand98(r.e, behindRoute(way), ['late', 'child', 'small', 'child'][seed % 4], seed), line: object[] = []; let s = seed * 5077 + late; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // (every other one does not even do what he should: to and fro, hopping, by the knot)
    let left = NaN, was = 0, n = 0, pad: object = {};
    for (let k = 0; k < 30 * 40; k++) {
      if (seed % 2) line.push({ ...h.pad() }); else { if (n-- <= 0) { n = 4 + Math.round(rnd() * 22); const u = rnd(); pad = u < 0.4 ? { left: true } : u < 0.8 ? { right: true } : {}; if (rnd() < 0.4) pad = { ...pad, press: true, jump: true }; } line.push(pad); pad = { ...pad, press: false }; }
      r.frame(line.length > late ? line.shift()! : {});
      const H = q.it.home, off = Math.hypot(r.p.x - H.x, r.p.y - H.floor) > BEHIND.lets;
      if (q.it.count.zings > was) { if (was && !Number.isNaN(left)) { asked++; assert.ok(q.it.t - left > 2.5, `${set}, ${way}, hand ${seed}, ${late} steps late, ${(k / 30).toFixed(1)} s: caught again ${(q.it.t - left).toFixed(2)} s after he had set out, at ${Math.round(r.p.x - S98.x0)}, ${Math.round(r.p.y)}`); } was = q.it.count.zings; left = NaN; }
      else if (was && !((q as unknown as { burn: number }).burn > 0) && off && Number.isNaN(left) && q.it.misses > 0) left = q.it.t;
      if (q.it.misses === 0) { was = 0; q.it.count.zings = 0; left = NaN; }
    }
  }
  assert.ok(asked > 300, `it was asked ${asked} times`);
});

test('HELP HELPS (12-28: from the third catch on it came slower and later, and under the shelf and round the stone that let nobody through any more): helped from his first step, every hand gets through every room, prompt or a fifth of a second late, and is caught once at the most', () => {
  for (const set of ['normal', 'easy'] as const) for (const way of ['turn', 'hop', 'cords', 'row', 'throw', 'shaft', 'slide', 'round', 'under', 'stair', 'run', 'all'] as const) for (const who of ['never', 'late', 'child', 'small'] as const) for (const late of [0, 3]) for (let seed = 1; seed <= 2; seed++) {
    const { r, q } = open(way, set), h = hand98(r.e, behindRoute(way), who, seed), line: Array<Record<string, unknown>> = [], n0 = q.it.knot; q.it.misses = 4; q.it.helped = true; q.it.back();
    let k = 0; for (; k < 30 * 50 && q.it.knot === n0; k++) { line.push({ ...h.pad() }); r.frame(line.length > late ? line.shift()! : {}); }
    assert.ok(q.it.knot > n0, `${set}, ${way}, ${who} ${seed}, ${late} steps late: still there after 50 s, caught ${q.it.count.zings} times`); assert.ok(q.it.count.zings <= (late ? 4 : 1), `${set}, ${way}, ${who} ${seed}, ${late} steps late: caught ${q.it.count.zings} times`);
  }
});

test('A CATCH COSTS HIM ABOUT SIX SECONDS AT THE MOST (the law, the lead, 12-28: twelve in the shaft, three times on end): put back at any moment of a room, he is through it no more than six seconds later than without, on the whole; no single one costs eight; and nobody is put back above a lantern that is dark', () => {
  const run = (way: Way98, who: string, at: number) => {
    const { r, q } = open(way, 'normal'), h = hand98(r.e, behindRoute(way), who, 1), n0 = q.it.knot, it = q.it as unknown as { has: boolean; climbs(): { x: number; floor: number } | null }, piece = q as unknown as { burn: number }; let k = 0, done = false;
    for (; k < 30 * 60 && q.it.knot === n0; k++) {
      r.frame(h.pad());
      if (done || at < 0 || k < at || !q.it.it || piece.burn > 0) continue;
      done = true; it.has = true; q.it.misses++; q.it.count.zings++; q.it.rung = it.climbs(); piece.burn = 0.5; const g = q.it.rung;
      if (g) q.row.gates.forEach((G) => { if (G.by.some((n) => q.row.lanterns[n].holds === g)) assert.ok(G.by.every((n) => q.it.lit[n] > 0 || q.row.lanterns[n].y < g.floor), `${way}, ${who}: put back above a dark lantern`); });
    }
    assert.ok(q.it.knot > n0, `${way}, ${who}, caught at step ${at}: still there`); return k / 30;
  };
  for (const way of ['turn', 'hop', 'cords', 'row', 'shaft', 'slide', 'round', 'under', 'stair', 'run', 'all'] as const) {
    const all: number[] = [];
    for (const who of ['late', 'child', 'small']) { const T = run(way, who, -1); for (const f of [0.35, 0.5, 0.65, 0.8, 0.92]) { const d = run(way, who, Math.round(T * 30 * f)) - T; all.push(d); assert.ok(d < 8, `${way}, ${who}, at ${f}: ${d.toFixed(1)} s`); } }
    const mean = all.reduce((a, b) => a + b, 0) / all.length; assert.ok(mean < 6, `${way}: ${mean.toFixed(1)} s`);
  }
});

test('AN OPEN GATE NEVER SHUTS AGAIN (the law, the lead, 12-29; READ-1: the lamp lit, the gate open, and it shut before them, seven times), in every room: he waits, goes back to the lanterns and the knot, is caught, or goes about at random for a minute', () => {
  for (const way of ['whole', 'turn', 'hop', 'cords', 'row', 'shaft', 'slide', 'round', 'under', 'run', 'all'] as const) for (const then of ['waits', 'walks', 'caught'] as const) for (const seed of [1, 2, 3]) {
    const { r, q } = open(way, 'normal'), h = hand98(r.e, behindRoute(way), ['late', 'child', 'small'][seed - 1], seed), gates = q.row.gates.map((g, i) => i).filter((i) => q.row.gates[i].by.length); let k = 0, s = seed * 911 + way.length; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (; k < 30 * 60 && !gates.some((i) => q.up[i] >= 1); k++) r.frame(h.pad());
    const g = gates.find((i) => q.up[i] >= 1); assert.ok(g !== undefined, `${way}, hand ${seed}: no gate has opened`);
    let pad: object = {}, n = 0; const piece = q as unknown as { burn: number }, it = q.it as unknown as { has: boolean };
    for (let i = 0; i < 30 * 60; i++) {
      if (then === 'caught' && i % 240 === 20 && piece.burn <= 0) { it.has = true; q.it.misses++; piece.burn = 0.5; }
      if (then !== 'waits' && n-- <= 0) { n = 6 + Math.round(rnd() * 40); const u = rnd(); pad = u < 0.42 ? { left: true } : u < 0.84 ? { right: true } : {}; if (rnd() < 0.35) pad = { ...pad, press: true, jump: true }; if (rnd() < 0.2) pad = { ...pad, up: true }; }
      r.frame(then === 'waits' ? {} : pad); pad = { ...pad, press: false };
      assert.ok(q.up[g] >= 1, `${way}, hand ${seed}, ${then}: gate ${g} has shut again after ${(i / 30).toFixed(1)} s`);
    }
  }
});

test('WHAT SITS BEFORE HIM IS SEEN 0.9 s BEFORE IT CAN TOUCH HIM, on his way back as on his way in (the lead, 12-29: he set out to hop over it as it sat there, and it got up and ran at him in that step): from the moment it gets up, whenever he sets out towards it', () => {
  let met = 0;
  for (const set of ['normal', 'easy'] as const) for (const way of ['turn', 'hop'] as const) for (const seed of [1, 2, 3, 4]) for (const after of [0, 3, 6, 10, 15]) {
    const { r, q } = open(way, set), h = hand98(r.e, behindRoute(way), 'late', seed), it = q.it as unknown as { wasShy: boolean }; let was = -1, k = 0;
    // (as he does it, but he stands under the lantern till it gets up)
    for (; k < 30 * 25 && !(was >= 0 && q.it.shyT < 0 && !it.wasShy); k++) { was = q.it.shyT; r.frame(was >= 0 && r.p.grounded ? {} : h.pad()); }
    if (k >= 30 * 25 || !q.it.it) continue;
    met++; const z = q.it.count.zings;
    for (let i = 0; i < 27; i++) { const d = (q.it.it?.x ?? r.p.x) - r.p.x; r.frame(i < after ? {} : d > 0 ? { right: true } : { left: true }); assert.equal(q.it.count.zings, z, `${set} ${way} ${seed}: he sets out ${(after / 30).toFixed(2)} s after it got up, and it has him ${(i / 30).toFixed(2)} s after`); }
  }
  assert.ok(met >= 40, `it got up before him ${met} times`);
});

test('IT RIDES AWAY, and he was caught there once: from then on the lamp stays at home, and a hop under it is a hop under it (the lead, 12-29: the second try is quieter)', () => {
  const { r, q } = open('slide', 'normal'), n = q.row.lanterns.findIndex((l) => l.rides), h = hand98(r.e, behindRoute('slide'), 'small', 1); let far = 0;
  for (let k = 0; k < 90; k++) { r.frame({}); far = Math.max(far, Math.abs(q.it.where(n) - q.row.lanterns[n].x)); } assert.ok(far > 60, 'before that it rides');
  for (let k = 0; k < 30 * 60 && q.it.count.zings === 0; k++) r.frame(q.it.it ? { [q.it.it.x > r.p.x ? 'right' : 'left']: true } : h.pad());
  assert.equal(q.it.count.zings, 1); for (let k = 0; k < 30 * 3.2; k++) r.frame({});
  for (let k = 0; k < 90; k++) { r.frame({}); assert.ok(Math.abs(q.it.where(n) - q.row.lanterns[n].x) < 2, 'it stays'); }
});

test('A SHUT GATE CALLS ITS DARK LANTERN, as long as he stands there: a bright bit runs to it as he comes, and again every five or six seconds, on the first visit and on every one after a catch; at every gate that waits for a lantern', () => {
  const rooms = { turn: 1, hop: 2, cords: 3, row: 5, slide: 7, round: 8, under: 9 } as const, X = S98.x0;
  for (const [way, gate] of Object.entries(rooms) as Array<[Way98, number]>) for (const visits of [1, 2]) {
    const { r, q } = open(way, 'normal'), g = q.row.gates[gate], asks = () => q.told.filter((e) => e.what === 'asks' && e.n === gate);
    for (let v = 1; v <= visits; v++) {
      if (v > 1) { q.it.back(); r.stand(q.it.home.x, q.it.home.floor); for (let k = 0; k < 6; k++) r.frame({}); }
      const n0 = asks().length, side = Math.sign(q.it.home.x - g.x); r.stand(g.x + side * 30, g.floor); const t0 = q.it.t;
      for (let k = 0; k < 30 * 17; k++) { /* (what follows him is kept in its knot: here it is asked what the gate does) */ if (k % 15 === 0) q.it.back(); r.frame({}); }
      const t = asks().slice(n0).map((e) => e.t - t0), gaps = t.slice(1).map((u, k) => u - t[k]);
      assert.ok(t.length >= 3 && t[0] < 0.3 && gaps.every((d) => d > 4.5 && d < 6.3), `${way}, visit ${v}, tower ${Math.round(g.x - X)}: it calls after ${t.map((u) => u.toFixed(1)).join(', ')} s`);
    }
  }
});

test('ON A KNOT nothing has him, for as long as he likes: it comes, goes his way to its end, lights what it is to light, and lies down before him; and as he goes on it lets him get ahead first', () => {
  const { r, q } = open('hop', 'normal'), h = hand98(r.e, behindRoute('hop'), 'child', 11), X = S98.x0, told = (w: string) => q.told.filter((e) => e.what === w);
  // (the play it was found in: under the lantern, back over what sat there, and to the gate; there he stops a little short, by the knot)
  for (let k = 0, over = false; k < 900 && !(over && r.p.grounded && r.p.x >= X + 340); k++) { r.frame(h.pad()); over ||= !!q.it.it && told('passes').length > 0 && r.p.x > q.it.it.x + 20; }
  for (let k = 0; k < 40 && Math.abs(r.p.x - X - 364) > 6; k++) r.frame({ [r.p.x < X + 364 ? 'right' : 'left']: true });
  const t0 = q.it.t; assert.ok(Math.abs(r.p.x - q.it.home.x) < BEHIND.ties, `he stands by the knot: ${Math.round(r.p.x - X)}`);
  for (let k = 0; k < 30 * 40; k++) r.frame({});
  assert.equal(q.it.count.zings, 0);
  assert.ok(told('lights').length === 1 && told('lights')[0].t - t0 < 4, `it lit the lantern after ${((told('lights')[0]?.t ?? Infinity) - t0).toFixed(1)} s`);
  const d = Math.hypot(q.it.it!.x - r.p.x, q.it.it!.y - r.p.y); assert.ok(d > 34 && d < 75, `it lies before him: ${Math.round(d)}`);
  // (off he goes, away from it: it lets him have his second first; the gate is shut again by now, and further he cannot go)
  const away = q.it.it!.x < r.p.x ? 'right' : 'left'; for (let k = 0; k < 30; k++) r.frame({ [away]: true });
  assert.equal(q.it.count.zings, 0);
});

test('he walks through under a lantern that hangs high, and nothing lights: only the hop does it', () => {
  const { r, q } = open('hop', 'normal'), it = () => q.it.it;
  for (let k = 0; k < 90 && r.p.x > S98.x0 + 74; k++) r.frame({ left: true });
  for (let k = 0; k < 60; k++) r.frame({});
  assert.ok(it() && q.it.shyT >= 0, 'it sits before its knot');
  // (over it, and on: now it goes where he went, under the lantern and back to him)
  for (let k = 0; k < 60 && r.p.x < S98.x0 + 400; k++) { const near = !!it() && r.p.x < it()!.x && it()!.x - r.p.x < 100; r.frame({ right: true, press: near && r.p.grounded, jump: r.p.x < S98.x0 + 330 }); }
  assert.equal(q.it.count.zings, 0);
  for (let k = 0; k < 150 && !q.it.count.zings; k++) r.frame({});
  assert.equal(q.it.count.zings, 1);
  assert.equal(q.it.count.lit, 0);
});

test('A RING, long before the end: he holds it, and it goes at less than half its pace, and what burns burns slower with it; he lets go, and it runs', () => {
  const pace = (holds: boolean) => {
    const { r, q } = open('row', 'normal'), R = q.row.rings![0];
    for (let k = 0; k < 200 && Math.abs(r.p.x - R.x) > 6; k++) r.frame({ [R.side < 0 ? 'left' : 'right']: true });
    for (let k = 0; k < 120 && !q.it.it; k++) r.frame({ [R.side < 0 ? 'left' : 'right']: true });
    const x = q.it.it!.x;
    for (let k = 0; k < 15; k++) r.frame(holds ? { [R.side < 0 ? 'left' : 'right']: true } : {});
    assert.equal(q.it.held, holds);
    return Math.abs(q.it.it!.x - x);
  };
  const slow = pace(true), fast = pace(false);
  assert.ok(slow > 10 && slow < fast * 0.6, `${slow.toFixed(0)} px and ${fast.toFixed(0)} in half a second`);
});

test('TWO LAMPS NEVER FALL TO ONE JUMP: from everywhere on their floor, both ways, one hop or two', () => {
  const { r, q } = open('row', 'normal'), L = q.row.lanterns, floor = r.p.y;
  let one = 0;
  for (let x = 40; x < 430; x += 10) for (const to of ['left', 'right'] as const) for (const second of [0, 8, 11, 14]) {
    r.p.x = S98.x0 + x; r.p.y = floor; r.p.vx = to === 'left' ? -285 : 285; r.p.vy = 0;
    q.respawn();
    r.frame({ [to]: true });
    const hit = new Set<number>();
    r.frame({ [to]: true, press: true, jump: true });
    for (let k = 1; k < 60; k++) {
      r.frame({ [to]: true, jump: k < 26, press: k === second });
      for (const n of by('one', 'other')) if (Math.abs(r.p.x - L[n].x) < L[n].near! && Math.abs(r.p.y - BEHIND.up - L[n].y) < BEHIND.tall) hit.add(n);
      if (k > 6 && r.p.grounded) break;
    }
    one += hit.size === 1 ? 1 : 0;
    assert.ok(hit.size < 2, `from ${x} to the ${to}, the second hop after ${second} steps: both`);
  }
  assert.ok(one > 20, `${one} jumps reach one of them`);
});

test('the first lamp stays lit once it has burned: a catch does not shut its gate again', () => {
  const { r, q } = open('whole', 'normal'), h = hand98(r.e, behindRoute('whole'), 'late', 1);
  for (let k = 0; k < 900 && !q.it.lit[0]; k++) r.frame(h.pad());
  assert.ok(q.it.lit[0] > 0);
  for (let k = 0; k < 400 && !q.it.count.zings; k++) r.frame({});
  for (let k = 0; k < 300; k++) r.frame({});
  assert.equal(q.it.count.zings, 1);
  assert.equal(q.it.open(0), true);
});

test('THE LAST ROOM costs him nothing: who flees twice is told, once, and is through within fifteen seconds; who holds may stand for good (the lead, 12-27: READ-2 was caught nine times there and never found it)', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, q, end } = open('last', set), h = hand98(r.e, behindRoute('last'), 'never', 1), told98 = (r.e as unknown as { callbacks: { onGuide?: (t: string) => void } }).callbacks, said: string[] = [];
    // (what reaches the screen, on a level where Dot is away)
    (r.e as unknown as { currentStage: { dotAway?: true } }).currentStage.dotAway = true; told98.onGuide = (t) => { if (t) said.push(t); };
    let lets = 0, was1 = false, flees = 0, told = -1, through = -1;
    for (let k = 0; k < 30 * 60 && !end.won; k++) {
      if (was1 && !q.it.held && !q.it.stays) lets++;
      was1 = q.it.held;
      // (he holds till it comes near, and runs; twice)
      if (lets < 2 && q.it.held && q.it.it && Math.abs(q.it.it.x - r.p.x) < 92) flees = 26;
      if (said.length && told < 0) told = k;
      if (q.it.stays && through < 0) through = k;
      if (flees > 0) { flees--; r.frame({ left: true }); } else r.frame(h.pad());
    }
    assert.ok(end.won, set); assert.equal(q.it.count.zings, 0); assert.equal(lets, 2);
    assert.deepEqual(said, ['Keep pushing. It comes to you.']);
    assert.ok(told > 0 && (through - told) / 30 < 15, `${set}: through ${((through - told) / 30).toFixed(1)} s after`);
  }
});

test('OUT WITH HIM: from the open gate about a second and a half of walk to the cloth, all of it at his side; HIS WAY IS SEWN; the cloth comes down, and at the door he is in first and it goes in after him', () => {
  const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1), c = q.cloth!, at = { open: 0, cloth: 0, down: 0, touch: 0, him: 0, it: 0, end: 0 };
  let far = 0, sewed = 0, stood: number | undefined;
  for (let k = 0; k < 1200 && !end.won; k++) {
    if (q.it.stays && q.it.stood >= BEHIND.opens) at.open ||= k;
    r.frame(at.open ? { right: true } : h.pad());
    const beside = Math.abs(q.beside ? q.beside.x - r.p.x : 0);
    if (at.open && !at.cloth && k > at.open + 6) far = Math.max(far, beside);
    if (c.t >= 0) at.cloth ||= k;
    if (c.holds) { stood ??= r.p.x; assert.ok(Math.abs(r.p.x - stood) < 12, 'he stands before it'); if (c.needle(q.beside!)) sewed++; }
    if (c.done) at.down ||= k;
    if (q.exitHolds()) at.touch ||= k;
    if (!q.seen.him) at.him ||= k;
    if (!q.seen.it) at.it ||= k;
    at.end = k;
  }
  assert.ok(end.won);
  assert.ok((at.cloth - at.open) / 30 > 0.8 && (at.cloth - at.open) / 30 < 1.8, `${((at.cloth - at.open) / 30).toFixed(2)} s of walk`);
  assert.ok(far < 60, `${far.toFixed(0)} px from him`);
  assert.ok(sewed / 30 > 6 && (at.down - at.cloth) / 30 < 13, `it sews ${(sewed / 30).toFixed(1)} s, he stands ${((at.down - at.cloth) / 30).toFixed(1)}`);
  assert.ok(at.him > at.touch && at.it - at.him > 9 && at.it - at.him < 24 && at.end >= at.it, JSON.stringify(at));
});

test('a tap while it sews makes it quicker, a tap at the picture takes it down: nobody has to wait for it', () => {
  const secs = (taps: boolean) => {
    const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1);
    let n = 0;
    for (let k = 0; k < 1200 && !end.won && !q.cloth!.done; k++) { const c = q.cloth!; r.frame(c.holds ? { punch: taps && k % 12 === 0 } : q.it.stays && q.it.stood >= BEHIND.opens ? { right: true } : h.pad()); if (c.holds) { n++; if (taps && k % 12 === 0) q.tap(); } }
    return n / 30;
  };
  const slow = secs(false), quick = secs(true);
  assert.ok(quick < slow * 0.5, `${quick.toFixed(1)} s and ${slow.toFixed(1)}`);
});

test('HE STANDS ON A SEESAW, IT COMES DOWN ON THE OTHER END: up he goes, higher than two hops, and lands a storey up', () => {
  const { r, q } = open('throw', 'normal'), h = hand98(r.e, behindRoute('throw'), 'late', 1);
  let top = r.p.y;
  for (let k = 0; k < 300 && q.it.knot < 6; k++) { r.frame(h.pad()); top = Math.min(top, r.p.y); }
  assert.equal(q.it.count.throws, 1);
  assert.ok(r.p.y <= S98.rest && top < S98.rest - 20);
  // (by himself he never gets up there: two hops from an end that is up)
  const b = open('throw', 'normal'), seat = b.q.it.boards[0].seat(-1);
  b.r.p.x = seat.x; b.r.p.y = seat.y;
  let best = seat.y;
  for (let k = 0; k < 60; k++) { b.r.frame({ jump: k > 1 && k < 40, press: k === 2 || k === 12 }); best = Math.min(best, b.r.p.y); }
  assert.ok(best > S98.rest + 30, `${(best - S98.rest).toFixed(0)} px under it`);
});

test('AN OPEN FLOWER SHELTERS HIM, for two and a half seconds: he stands on it, and leaps from it, and what follows him does him nothing; if he stays, or stands beside it, it has him', () => {
  const lie = (x: number, y: number, lit: boolean, hop: boolean, secs = 2) => { const { r, q } = open('stair', 'normal'), low = q.row.lanterns[by('low')[0]]; for (let k = 0; k < 40; k++) r.frame({ right: true }); for (let k = 0; k < 90 && !q.it.it; k++) r.frame({}); for (let k = 0; k < 5; k++) r.frame({}); const z0 = q.it.count.zings;
    if (lit) { q.it.lit[by('low')[0]] = 6; for (let k = 0; k < 2; k++) { q.it.lit[by('low')[0]] = 6; r.frame({}); } }
    r.stand(low.x + x, low.y + y); for (let k = 0; k < 30 * secs && q.it.count.zings === z0; k++) { if (lit) q.it.lit[by('low')[0]] = 6; r.frame(hop && k === 45 ? { press: true, jump: true } : hop && k > 45 ? { jump: true } : {}); } return q.it.count.zings - z0; };
  assert.equal(lie(0, 0, true, false), 0, 'on it'); assert.equal(lie(0, 0, true, true), 0, 'and as he leaps'); assert.equal(lie(70, 96, true, false), 1, 'beside it, on the floor'); assert.equal(lie(0, 0, true, false, 8), 1, 'it is no place to stay');
});

test('A GATE BEHIND HIM asks nothing of him: he is through it and at the next knot, stands beside it, shut, and it does not call the lanterns below', () => {
  const { r, q } = open('all', 'normal'), g = q.row.gates[11]; r.stand(g.x - 28, g.floor);
  for (let k = 0; k < 30 * 8; k++) { if (k % 15 === 0) q.it.back(); r.frame({}); }
  assert.equal(q.told.filter((e) => e.what === 'asks').length, 0);
});

test('UP THROUGH AN OPEN FLOWER its petals are between him and what stands on them: he hops up from under it, lands on it, and nothing has him (the lead, 12-30: a late hand was caught so 24 times on end)', () => {
  const up = () => { const { r, q } = open('stair', 'normal'), n = by('low')[0], low = q.row.lanterns[n]; for (let k = 0; k < 40; k++) r.frame({ right: true }); for (let k = 0; k < 90 && !q.it.it; k++) r.frame({}); for (let k = 0; k < 5; k++) r.frame({});
    const own = q.it.step.bind(q.it); r.stand(low.x, S98.stair); const z0 = q.it.count.zings; let on = false;
    // (it stands on the flower the whole time, as it does where he has stood on it)
    q.it.step = (dt, him) => { q.it.lit[n] = 6; const w = q.it as unknown as { path: { at(t: number): object | null } }, was = w.path.at.bind(w.path); w.path.at = (t) => ({ ...was(t), x: low.x, y: low.y, air: false }); const out = own(dt, him); w.path.at = was; return out; };
    for (let k = 0; k < 75 && q.it.count.zings === z0 && !on; k++) { r.frame({ jump: k > 1 && k < 40, press: k === 2 || k === 12 }); on = r.p.grounded && Math.abs(r.p.y - low.y) < 4; } return { zings: q.it.count.zings - z0, on }; };
  assert.deepEqual(up(), { zings: 0, on: true });
});

test('THE BUDS: shut, there is no way up; open, there is', () => {
  const { r, q } = open('stair', 'normal'), top = (x: number) => { let best = 9e9; r.p.x = S98.x0 + x; r.p.y = S98.stair; q.respawn(); for (let k = 0; k < 60; k++) { r.frame({ jump: k > 1 && k < 40, press: k === 2 || k === 12 }); best = Math.min(best, r.p.y); } return best; };
  for (const x of [320, 380, 438, 470]) assert.ok(top(x) > S98.run + 100);
});

test('HE HOLDS A RING in the pose his paws meet it in: drawn within a step of where he stands, never by the way he does not push', () => {
  for (const way of ['row', 'last'] as const) {
    const { r, q } = open(way, 'normal'), L = q.row.rings![way === 'row' ? 0 : 1], push = { [L.side < 0 ? 'left' : 'right']: true };
    const h = way === 'last' ? hand98(r.e, behindRoute('last'), 'never', 1) : null;
    assert.equal(q.grips, null);
    for (let k = 0; k < 300 && !q.it.held; k++) { r.frame(h ? h.pad() : push); }
    for (let k = 0; k < 6; k++) r.frame(push);
    const g = q.grips!;
    assert.ok(g, `${way}: he holds it`);
    assert.ok(Math.abs(g.stands - r.p.x) <= 12, `${way}: drawn at ${g.stands}, he stands at ${r.p.x.toFixed(0)}`);
    assert.equal(g.side, L.side);
  }
});

test('a row that cannot be played is said', () => {
  const row = behindLayout('normal').beats[0].behind!;
  assert.deepEqual(behindFaults(row), []);
  assert.equal(behindFaults({ ...row, knots: [] }).length, 1);
  assert.equal(behindFaults({ ...row, gates: [{ x: 0, top: 0, floor: 200, by: [99] }] }).length, 1);
  assert.equal(behindFaults({ ...row, lanterns: [...row.lanterns, { x: row.knots[1].x + 20, y: row.knots[1].floor - 40 }] }).length, 1);
});

test('PETALS: most of them lie on the way itself, and none by a lamp that hangs high', () => {
  const { r, q } = open('whole', 'normal'), P = (r.e as unknown as { collectibles: Array<{ type: string; x: number; y: number }> }).collectibles.filter((c) => c.type === 'flower');
  assert.ok(P.length >= 24, `${P.length}`); /* (39 till 12-30: up to ten on a tall phone's screen; six is Matt's most) */
  for (const p of P) for (const [n, l] of q.row.lanterns.entries()) if (l.near && !l.cord) assert.ok(Math.abs(p.x - l.x) > l.near + 24 || Math.abs(p.y - l.y) > 80, `a petal at ${p.x - S98.x0}, ${p.y} by lamp ${n}`);
  const h = hand98(r.e, behindRoute('whole'), 'late', 1);
  for (let k = 0; k < 30 * 150 && !q.it.stays; k++) r.frame(h.pad());
  assert.ok(r.p.fruitsCollected !== undefined);
  const got = (r.e as unknown as { liveStats(): { floraCollected: number; floraTotal: number } }).liveStats();
  assert.ok(got.floraCollected >= (got.floraTotal - 2) * 0.85, `${got.floraCollected} of ${got.floraTotal} without looking for any`);
});

test('A FLAG IS A KNOT: opened again at one of them, he has it, and the way goes on from there', () => {
  const { r, q } = open('whole', 'normal'), F = (r.e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number }> } }).currentStage.checkpoints;
  assert.equal(F.length, 3);
  for (const f of F) {
    r.stand(f.x, f.y);
    for (let k = 0; k < 90; k++) r.frame({});
    assert.deepEqual([q.it.home.x, q.it.home.floor, q.it.count.zings, Math.round(r.p.y)], [f.x, f.y, 0, f.y]);
  }
});

test('HOLDING HELPS, once before the end: at the gate over the last seesaw it is on him as the gate goes up; with the ring in his paws he has the time of a slow child', () => {
  const secs = (holds: boolean) => {
    const { r, q } = open('all', 'normal'), h = hand98(r.e, behindRoute('all'), 'late', 1), g = q.row.gates.findIndex((x) => !x.out && x.floor === S98.last);
    let opened = -1;
    for (let k = 0; k < 900; k++) {
      const there = Math.abs(r.p.x - q.row.gates[g].x) < 34 && r.p.y === S98.last;
      r.frame(there ? (holds && q.up[g] < 1 ? { right: true } : {}) : h.pad());
      if (opened < 0 && q.up[g] >= 1) opened = k;
      if (opened >= 0 && (q.it.count.zings || k > opened + 90)) return (k - opened) / 30;
    }
    return -1;
  };
  const free = secs(false), held = secs(true);
  assert.ok(free >= 0 && free < 0.8, `without: ${free.toFixed(2)} s`);
  assert.ok(held > free + 0.3, `with it: ${held.toFixed(2)} s`);
});

test('PAINTED OVER NOTHING: in paint the tower is laid over the picture, so petals and finds are drawn after it (12-26: nobody could see them)', () => {
  const over = (lay: typeof behindLayout) => (chairToy(THREAD98_TOY, (s) => lay(s, 'whole'), 'normal').e as unknown as { pieces: Array<{ kind: string; paintsOver?: string }> }).pieces.find((k) => k.kind === 'behindHim')!.paintsOver;
  assert.equal(over(behindPaintLayout), 'world'); assert.equal(over(behindLayout), undefined);
});

test('STONE IS STONE: he stands nowhere on a step with his head in the end of the floor over it, or he jumps through it (12-26: so the last gate of the shaft was passed shut)', () => {
  const S = level98('normal').beats[0].floors!, HEAD = 89, EDGE = 10, HALF = 19, bad = (floors: typeof S) => floors.flatMap((s) => floors.filter((r) => r.roof && r !== s && r.y < s.y && r.y + r.thin! > s.y - HEAD && /* (a stone that hangs from it is no step) */ r.y + r.thin! < s.y - 2 && s.x0 - EDGE - HALF < r.x1 && s.x1 + EDGE + HALF > r.x0).map((r) => `a floor at ${s.x0 - S98.x0}..${s.x1 - S98.x0}, ${s.y}, under the one at ${r.x0 - S98.x0}..${r.x1 - S98.x0}, ${r.y}`));
  assert.deepEqual(bad(S), []);
  const old = S.map((q) => (q.y === S98.all && q.roof ? { ...q, x1: S98.x0 + 426 } : q.x0 === S98.x0 + 456 ? { ...q, x0: S98.x0 + 410 } : q));
  assert.equal(bad(old).length, 1, 'planted: as it was');
});
test('THE SHAFT\'S LAST GATE holds him: shut, no jump from the step under it gets him by', () => {
  const { r, q } = open('whole', 'normal'), X = S98.x0, foot = S98.all + 88; let n = 0;
  for (let x = 462; x <= 494; x += 8) for (let lean = 0; lean <= 20; lean += 4) for (const two of [-1, 10, 18, 26]) for (const held of [false, true]) {
    q.it.back(); q.it.knot = 14; r.stand(X + x, foot); for (let k = 0; k < 3; k++) r.frame({}); let up = false;
    for (let k = 0; k < 60; k++) { r.frame({ press: k === 0 || k === two, jump: k < 12 || (two > 0 && k >= two && k < two + 14), left: k >= lean && (held || k < lean + 14) }); if (r.p.grounded && Math.abs(r.p.y - S98.all) < 2) up = true; assert.ok(!(r.p.y <= S98.all + 1 && r.p.x < X + 356), `from ${x}, lean ${lean}, second ${two}: at ${(r.p.x - X).toFixed(0)}`); }
    if (up) n++;
  }
  assert.ok(n > 20, `and ${n} of them stand before it`);
});
test('HE GOES BACK FOR A LAMP, and what comes at him sits down before him: no hand is caught there, not the smallest', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['late', 'child', 'small']) for (let seed = 1; seed <= 4; seed++) {
    const { r, q } = open('hop', set), h = hand98(r.e, behindRoute('hop'), who, seed); let sat = 0;
    for (let k = 0; k < 30 * 25 && q.it.knot < 3; k++) { r.frame(h.pad()); if (q.it.shyT >= 0) sat++; }
    assert.ok(q.it.knot === 3 && sat > 10 && q.it.count.zings === 0, `${set} ${who} ${seed}: knot ${q.it.knot}, sat ${sat}, caught ${q.it.count.zings}`);
  }
});

test('HE CATCHES HIS BREATH: up every vine, thrown or carried up, he stands where he comes out as long as he likes; nothing comes before he has come by the knot', () => {
  const { r, q } = open('whole', 'normal'), h = hand98(r.e, behindRoute('whole'), 'never', 1), K = q.row.knots;
  let stops = 0;
  for (let k = 0; k < 30 * 170 && !q.it.stays; k++) {
    const was = q.it.knot;
    r.frame(h.pad());
    if (q.it.knot === was || !q.it.afar) continue;
    // (he lets go, and slides to a stand: a third of a second; and then six seconds, right there)
    const zings = q.it.count.zings;
    for (let n = 0; n < 12; n++) r.frame({});
    const x = r.p.x; assert.ok(r.p.grounded, `knot ${was + 1}: he stands`);
    for (let n = 0; n < 180; n++) { r.frame({}); assert.ok(!q.it.it, `knot ${was + 1}: it has come out`); }
    assert.ok(Math.abs(r.p.x - x) < 2 && q.it.count.zings === zings && !q.it.it, `on the storey of knot ${was + 1}, at ${(r.p.x - S98.x0).toFixed(0)}, ${Math.abs(r.p.x - K[was + 1].x).toFixed(0)} px from it`);
    stops++;
  }
  assert.ok(q.it.stays, `he is not at the end: knot ${q.it.knot}`);
  assert.ok(stops >= 10, `${stops} storeys`);
});

test('a knot behind a gate is not his before he is through: its lamps would go out, and the gate shut before him', () => {
  for (const [way, floor, x] of [['run', S98.all, 406], ['all', S98.last, 180]] as const) {
    const { r, q } = open(way, 'normal'), was = q.it.knot;
    r.stand(S98.x0 + x, floor);
    for (let k = 0; k < 10; k++) r.frame({});
    assert.equal(q.it.knot, was);
  }
});

test('THREE VINES: a thumb held to one side takes him from the first to the last, and does not leave him hanging there', () => {
  const { r, q } = open('shaft', 'normal'), V = [162, 250, 338].map((x) => S98.x0 + x);
  r.stand(V[0], S98.shaft);
  for (let k = 0; k < 24; k++) r.frame({ up: true });
  assert.ok(r.p.climbing && Math.abs(r.p.x - V[0]) < 4);
  const seen = new Set<number>([0]);
  let off = 0;
  for (let k = 1; k <= 75; k++) { r.frame({ right: true }); if (r.p.climbing) V.forEach((x, n) => { if (Math.abs(r.p.x - x) < 3) seen.add(n); }); else off ||= k; }
  assert.deepEqual([...seen], [0, 1, 2]);
  assert.ok(off > 0 && off / 30 < 2.2, `off the last one after ${(off / 30).toFixed(1)} s`);
  assert.ok(q.it.count.zings <= 1);
});

test('ROUND AND ROUND: after the second catch in a row a small light goes the way round once before him, and lights nothing; not after the first', () => {
  const { r, q } = open('round', 'normal'), caught = () => { for (let k = 0; k < 12; k++) r.frame({ right: true }); const z = q.it.count.zings; for (let k = 0; k < 120 && q.it.count.zings === z; k++) r.frame({}); for (let k = 0; k < 20; k++) r.frame({}); }, W = q.row.lanterns[by('wicks')[0]];
  const looks = (secs: number) => { const at: Array<{ x: number; y: number }> = []; for (let k = 0; k < secs * 30; k++) { r.frame({}); if (q.it.guide) at.push(q.it.guide); } return at; };
  caught();
  assert.equal(looks(4).length, 0);
  caught();
  const at = looks(8);
  assert.ok(at.length > 60 && at.length < 210, `${(at.length / 30).toFixed(1)} s`);
  assert.ok(at.some((p) => Math.abs(p.x - W.x) < 20 && p.y < S98.round - 120) && at.some((p) => Math.abs(p.x - W.x) < 20 && p.y > S98.round - 40), 'over the stone, and back under it');
  assert.equal(q.it.flames[by('wicks')[0]].length, 0);
  assert.equal(looks(4).length, 0, 'once');
});

test('WHO HOPS UNDER A DEAD LANTERN IS TOLD WHERE IT BEGINS (READ-2 and the lead, 12-29: up the vine, straight under it, and 40 s of nothing but the small light): after three hops, or ten seconds of going about; not who comes by the knot, nor who only stands there', () => {
  const told = (pad: (k: number, x: number) => object, secs: number) => { const { r, q } = open('turn', 'normal'), K = q.row.knots.findIndex((k) => k.floor === S98.hop); r.stand(S98.x0 + 60, S98.hop); let at = -1, hops = 0; const n0 = q.told.length; for (let k = 0; k < secs * 30 && at < 0; k++) { r.frame(pad(k, r.p.x - S98.x0)); const t = q.told.slice(n0); hops = t.filter((e) => e.what === 'dull').length; if (t.some((e) => e.what === 'wonders')) at = k / 30; } assert.equal(q.it.knot, K); return { at, hops, afar: q.it.afar }; };
  const under = (k: number, x: number) => (Math.abs(x - 84) > 10 ? { [x < 84 ? 'right' : 'left']: true } : k % 45 === 0 ? { press: true, jump: true } : k % 45 < 12 ? { jump: true } : {});
  const a = told(under, 40); assert.ok(a.at > 0 && a.at < 8 && a.hops === 3 && a.afar, `after ${a.at} s and ${a.hops} hops`);
  const b = told((k) => ({ [k % 40 < 20 ? 'right' : 'left']: true }), 40); assert.ok(b.at > 8 && b.at < 13, `after ${b.at} s of going about`);
  assert.equal(told(() => ({}), 20).at, -1, 'who only stands there');
  assert.equal(told((_k, x) => (x < 345 ? { right: true } : {}), 20).at, -1, 'who comes by the knot');
});

test('THE FIRST SEESAW LETS A SLOW THUMB THROUGH (the lead, 12-30: one of twelve never came up): thrown, he has time to steer before he falls back past the ledge; the end he steps on is down before what follows him comes; and twelve slow hands, a quarter of a second late and unevenly, all get up there, nine of ten in a minute', () => {
  // (he is thrown from the end's middle, and pushes right only so long after)
  const lands = (after: number) => { const { r, q } = open('throw', 'normal'), b = q.it.boards[0]; q.it.back(); b.tilt = -1; r.stand(b.seat(-1).x, b.seat(-1).y); r.frame({}); const own = q.it.step.bind(q.it); let thrown = false;
    q.it.step = (dt, him) => { const out = own(dt, him).filter((e) => e.what !== 'zing'); if (!thrown) { thrown = true; out.push({ what: 'throws', board: 0 }); } return out; };
    for (let k = 0; k < 60; k++) { r.frame(k > 30 * after ? { right: true } : {}); if (k > 6 && r.p.grounded) break; } return r.p.grounded && r.p.y <= S98.rest; };
  for (const after of [0, 0.3, 0.6, 0.75]) assert.ok(lands(after), `he pushes right ${after} s after the throw, and falls back`);
  // (the end that was up, and he on it: down in a tenth of a second)
  const s = new Seesaw({ x: 0, floor: 0, half: 92, throws: 300 }); for (let k = 0; k < 3; k++) s.step(1 / 30, -1, 0); assert.equal(s.step(1 / 30, -1, 1), 'throws');
  const T: number[] = [];
  for (let seed = 1; seed <= 12; seed++) {
    const { r, q } = open('throw', 'normal'), h = hand98(r.e, behindRoute('throw'), 'child', seed), lag = 7, line: Array<{ at: number; pad: Record<string, boolean> }> = []; (r.e as unknown as { __lag: number }).__lag = 0.04 + lag / 30;
    let x = seed * 77 + 3, now = lag, last: Record<string, boolean> = {}, k = 0; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647, from = q.it.knot;
    for (; k < 30 * 120 && q.it.knot < 6; k++) { now += (rnd() * 2 * lag - now) * 0.35; line.push({ at: k + now, pad: h.pad() }); let press = false; while (line.length && line[0].at <= k + 0.01) { last = line.shift()!.pad; if (last.press) press = true; } r.frame({ ...last, press }); }
    assert.ok(q.it.knot >= 6, `hand ${seed}: never up there in two minutes, from knot ${from}, ${q.it.count.zings} catches`); T.push(k / 30);
  }
  T.sort((a, b) => a - b); assert.ok(T[10] <= 60, `nine of ten in ${T[10].toFixed(0)} s; ${T.map((t) => t.toFixed(0)).join(' ')}`);
});

test('THROWN UP BY A SEESAW HE IS WHOLE IN THE PICTURE, sideways too (12-30: over its top edge by half of him): at every step of his way up and down, and the ledge he steers for is in it before he is as high; and the view never starts or stops at once', () => {
  for (const [W, H] of [[844, 390], [390, 844]]) for (const way of ['throw', 'all'] as const) for (const right of [false, true]) {
    const { r, q } = open(way, 'normal'), k = way === 'throw' ? 0 : 1, b = q.it.boards[k], e = r.e as unknown as { camera: { y: number; viewportHeight: number }; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; updateCamera(): void };
    e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = W; e.viewCssH = H; e.introT = 99; e.applyZoom();
    b.tilt = -1; r.stand(b.seat(-1).x, b.seat(-1).y); const own = q.it.step.bind(q.it); let n = 0; q.it.step = (dt, him) => { const out = own(dt, him).filter((z) => z.what !== 'zing'); if (++n === 40) out.push({ what: 'throws', board: k }); return out; };
    for (let i = 0; i < 39; i++) r.frame({}); let over = 0, seen = way !== 'throw', y0 = r.p.y, top = y0, was = 0, jerk = 0;
    for (let i = 0; i < 75; i++) { const c0 = e.camera.y; r.frame({ right: right && i > 14 }); const v = c0 - e.camera.y; jerk = Math.max(jerk, Math.abs(v - was)); was = v; top = Math.min(top, r.p.y); over = Math.max(over, e.camera.y - (r.p.y - 89), r.p.y - e.camera.y - e.camera.viewportHeight); if (!seen && r.p.y > S98.rest) seen = e.camera.y < S98.rest - 20; }
    assert.ok(y0 - top > 340 && over <= 0, `${way}, ${W} by ${H}: ${over.toFixed(0)} px of him over the edge of the picture`);
    // (sideways the view goes up 44 px a step: it gets there and leaves it again bit by bit, up, down and as he lands; the lead, 12-30: from 0 to 20 in one step)
    if (W > H) assert.ok(jerk <= 10, `${way}, ${right ? 'to the ledge' : 'back down'}: the view goes ${jerk.toFixed(0)} px faster or slower from one step to the next`); assert.ok(seen, 'he comes up to the ledge and has not seen it');
  }
});

test('THE ROOM BEGINS AGAIN, AND THE SEESAW WITH IT (DIRECT-63, 12-30: the right end was up, and the hop that was right threw nobody): caught, he finds it as it lay the first time, before he can be there', () => {
  for (const way of ['throw', 'all'] as const) { const { r, q } = open(way, 'normal'), k = way === 'throw' ? 0 : 1, b = q.it.boards[k], first = b.tilt;
    for (let i = 0; i < 10; i++) r.frame({}); r.stand(b.seat(-1).x, b.seat(-1).y); for (let i = 0; i < 20; i++) r.frame({}); assert.equal(b.tilt, -1, 'he holds the left end down');
    const n = q.it.count.zings; for (let i = 0; i < 30 * 12 && q.it.count.zings === n; i++) r.frame(r.p.x > b.seat(-1).x + 6 ? { left: true } : {}); assert.equal(q.it.count.zings, n + 1);
    for (let i = 0; i < 90 && Math.abs(r.p.x - q.it.home.x) > 4; i++) r.frame({}); for (let i = 0; i < 8; i++) r.frame({}); assert.equal(b.tilt, first, `${way}: it lies as he left it`); }
});

test('HIS THOUGHT GOES AGAIN (DIRECT-63, 12-30: 14 s over the block he is to climb): four seconds, or as he is up on the block; the words of the last room keep off what comes to him, and off the ring', () => {
  const shown = (pad: (k: number, up: boolean) => object) => { const { r, q } = open('whole', 'normal'), cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, s: number, passed?: boolean) => void } }).callbacks; let at = -1, gone = -1, k = 0; /* (`passed`: the page takes that very line down, up or waiting; an empty line takes nothing down there) */ cb.onGuide = (t, _s, passed) => { if (t !== 'It does what I did.') return; if (passed) { if (at >= 0 && gone < 0) gone = k; } else if (at < 0) at = k; };
    const h = hand98(r.e, behindRoute('whole'), 'late', 1); for (; k < 30 * 40 && gone < 0; k++) { if (at < 0) r.frame(h.pad()); else r.frame(pad(k - at, false)); if (at >= 0 && pad.length === 1) { q.it.back(); r.stand(q.row.knots[0].x, q.row.knots[0].floor); } if (at >= 0 && pad.length === 2 && k - at === 10) r.stand(q.row.knots[0].x + 40, q.row.knots[0].floor - 96); if (at >= 0 && pad.length === 2 && k - at > 10) { r.p.y = q.row.knots[0].floor - 96; r.p.grounded = true; } }
    assert.ok(at >= 0 && gone > at, 'said, and gone'); return (gone - at) / 30; };
  const stays = shown((_k) => ({})), climbs = shown((_k, _up) => ({})); assert.ok(stays > 3.8 && stays < 4.3, `he stands there: ${stays.toFixed(1)} s`); assert.ok(climbs > 1.4 && climbs < 2, `up on the block: ${climbs.toFixed(1)} s`);
  const { r, q } = open('last', 'normal'), boxes = () => { const out: Array<{ x0: number; y0: number; x1: number; y1: number }> = []; q.guideDangers(out); return out; }; for (let k = 0; k < 90 && !q.it.it; k++) r.frame({});
  const h = hand98(r.e, behindRoute('last'), 'never', 1), l = q.row.rings!.find((z) => z.last)!; let n = 0; for (let k = 0; k < 600 && !q.it.stays; k++) { r.frame(h.pad()); const it = q.it.it, b = boxes(); if (!it || q.it.stays) continue; n++; const has = (x: number, y: number) => b.some((z) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1); assert.ok(has(it.x, it.y - BEHIND.up) && has(l.x + l.side * BEHIND.ring.on, l.floor - BEHIND.ring.up), 'what comes and the ring'); }
  assert.ok(n > 20 && q.it.stays); assert.equal(boxes().length, 0, 'and then nothing is kept clear');
});

test('NOBODY IS THROWN AGAINST STONE (the lead, 12-30): from a seesaw\'s left end he flies up a storey; from its right one, a ledge over it, he flies up under the ledge, never into it, and comes down on his feet', () => {
  for (const way of ['throw', 'all'] as const) for (const side of [-1, 1] as const) for (const pad of [{}, { left: true }, { right: true }]) {
    const { r, q } = open(way, 'normal'), k = way === 'throw' ? 0 : 1, b = q.it.boards[k], s0 = b.seat(side), P = (r.e as unknown as { currentStage: { platforms: Array<{ roof?: true; x: number; y: number; width: number; height: number }> } }).currentStage.platforms.filter((z) => z.roof);
    q.it.back(); b.tilt = side; r.stand(s0.x, b.seat(side).y); r.frame({}); const y0 = r.p.y; let top = y0, hits = 0;
    // (what comes down on the other end, as it does in play)
    const own = q.it.step.bind(q.it); let thrown = false; q.it.step = (dt, him) => { const out = own(dt, him); if (!thrown) { thrown = true; out.push({ what: 'throws', board: k }); } return out.filter((e) => e.what !== 'zing'); };
    for (let i = 0; i < 90 && (i < 6 || !r.p.grounded); i++) { const vy = r.p.vy; r.frame(pad); top = Math.min(top, r.p.y); if (vy < -60 && r.p.vy >= 0 && P.some((z) => Math.abs(r.p.y - 89 - (z.y + z.height)) < 3 && Math.abs(r.p.x - z.x - z.width / 2) < z.width / 2 + 19)) hits++; }
    assert.ok(r.p.grounded, `${way} ${side}: he stands again`); assert.equal(hits, 0, `${way}, ${side < 0 ? 'left' : 'right'} end, ${JSON.stringify(pad)}: his head against the stone`);
    if (side < 0 && !('right' in pad)) assert.ok(y0 - top > 340, `up a storey: ${(y0 - top).toFixed(0)}`); if (side > 0) assert.ok(y0 - top > 120, `he flies all the same: ${(y0 - top).toFixed(0)}`);
  }
});

test('THE WHOLE PAN COUNTS (READ-2 and the lead, 12-29: he stood on its rim in plain sight, and was not thrown): wherever his feet stand on an end of a seesaw he is on it, and on the floor beside it he is not', () => {
  for (const way of ['throw', 'all'] as const) { const { r, q } = open(way, 'normal'); q.it.boards.forEach((b, k) => { if (Math.abs(b.row.floor - q.it.home.floor) > 4) return; let on = 0;
    for (const side of [-1, 1] as const) for (let off = -76; off <= 76; off += 4) {
      q.it.back(); const s = b.seat(side); r.stand(s.x + off, s.y); for (let i = 0; i < 12; i++) { q.it.back(); r.frame({}); }
      const n = q.it.boards[k], seats = ([-1, 1] as const).map((z) => n.seat(z)), z = seats.findIndex((m) => Math.abs(m.y - r.p.y) < 1.5), stands = r.p.grounded && z >= 0 && Math.abs(r.p.y - b.row.floor) > 3; if (!stands) { if (r.p.grounded) assert.equal(n.on(r.p.x, r.p.y), 0, `${way} ${k}: ${off} px from the middle, on the floor beside it`); continue; }
      on++; assert.equal(n.on(r.p.x, r.p.y), z ? 1 : -1, `${way}, seesaw ${k}, ${side < 0 ? 'left' : 'right'} end: he stands ${(r.p.x - seats[z].x).toFixed(0)} px from its middle, and it does not count`);
    }
    assert.ok(on >= 40, `he stood on it ${on} times`); }); }
  // (and out there it takes him along as it comes down on the other end: up he goes)
  for (const off of [-50, -44, 0, 44, 50]) { const { r, q } = open('throw', 'normal'), b = q.it.boards[0]; b.tilt = 1; r.stand(b.seat(1).x + off, b.seat(1).y); q.it.back(); r.frame({}); let gap = 0; const y0 = r.p.y; for (let i = 0; i < 6; i++) { b.tilt = 1 - i * 0.25; q.it.back(); (q as unknown as { seats(h: object, c: boolean): void }).seats({ player: r.p }, true); gap = Math.max(gap, Math.abs(r.p.y - b.seat(1).y)); } assert.ok(gap < 0.5 && r.p.y < y0 - 20, `${off} px from its middle he is left behind by ${gap.toFixed(0)} px`); }
});

test('THE KNOT CALLS: he goes about on a new storey and has not come by its knot, so nothing follows him: a small light goes from him to it, again and again; who only stands there is left alone', () => {
  const { r, q } = open('under', 'normal'), K = q.row.knots.findIndex((k) => k.floor === S98.stair), lights = (pad: (k: number) => object, secs: number) => { let n = 0, was = false, end = 0; for (let k = 0; k < secs * 30; k++) { r.frame(pad(k)); const g = q.it.guide; if (g && !was) n++; if (g) end = g.x; was = !!g; } return { n, end }; };
  r.stand(S98.x0 + 425, S98.stair); // (on the ledge beside its vine)
  assert.equal(lights(() => ({}), 6).n, 0);
  assert.equal(q.it.knot, K);
  assert.equal(q.it.afar, true);
  const l = lights((k) => (k < 14 ? { left: true } : {}), 12);
  assert.ok(l.n >= 2 && Math.abs(l.end - q.row.knots[K].x) < 40, `${l.n} lights, the last to ${(l.end - S98.x0).toFixed(0)}`);
  assert.equal(q.it.count.zings, 0);
  for (let k = 0; k < 60 && r.p.x > q.row.knots[K].x; k++) r.frame({ left: true });
  assert.equal(q.it.afar, false);
  for (let k = 0; k < 30; k++) r.frame({ right: true });
  for (let k = 0; k < 40 && !q.it.it; k++) r.frame({});
  assert.ok(q.it.it, 'and now it comes');
});

test('THE LAND BEFORE HIM: upright, from the cloth to the door shut behind him, the ground stands low in the picture and the mountain has the rest (READ-1: the lower half was rock)', () => {
  const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; updateCamera(): void };
  e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = 390; e.viewCssH = 844; e.introT = 99; e.applyZoom();
  let low = 1, n = 0;
  for (let k = 0; k < 30 * 60 && !end.won; k++) { r.frame(h.pad()); if (q.cloth!.t > 1.5) { n++; low = Math.min(low, ((S98.last - e.camera.y) * e.zoom) / e.viewCssH); } }
  assert.ok(end.won && n > 60 && e.viewCssH > e.viewCssW);
  assert.ok(low > 0.7, `the ground at ${(low * 100).toFixed(0)}% of the picture`);
});

test('BETWEEN TWO VINES he takes the one he is nearer to, and where both are as near, the one he faces (READ-2: facing right, he took the one behind him)', () => {
  const takes = (x: number, face: 1 | -1, lean = 0) => {
    const { r } = open('shaft', 'normal'), e = r.e as unknown as { input: { state: { jumpLean?: number } } };
    Object.assign(r.p, { x: S98.x0 + x, y: S98.shaft, vx: 0, vy: 0, facing: face, grounded: true });
    r.frame({}); r.p.facing = face; if (lean) e.input.state.jumpLean = lean;
    for (let k = 0; k < 24 && !r.p.climbing; k++) r.frame({ up: true, press: !k, jump: k < 6 });
    assert.ok(r.p.climbing, `from ${x} he has one`);
    for (let k = 0; k < 12; k++) r.frame({ up: true });
    return Math.round(r.p.x - S98.x0);
  };
  // (they hang at 162, 250 and 338)
  assert.equal(takes(207, 1), 250); assert.equal(takes(205, 1), 250); assert.equal(takes(205, -1), 162); assert.equal(takes(207, -1), 162);
  // (plainly nearer to one: that one, whichever way he looks)
  assert.equal(takes(236, -1), 250); assert.equal(takes(176, 1), 162); assert.equal(takes(294, 1), 338); assert.equal(takes(294, -1), 250);
});
