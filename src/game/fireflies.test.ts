/**
 * FIREFLIES AND THE POD-LANTERNS (fireflies.ts, pieces/firefliesPiece.ts; ENG-W6LIGHTS), on the real engine and its toys (6-79, 6-80):
 *   a bunch       a touch scatters it and darkens the place a step; still, they come home one, two, five, inside 2 s; its water goes and comes with it;
 *                 swimming under it is no touch, and one they came home round is not bumped by walking off
 *   a lantern     only standing still by it calls him; its water clears; the one he left goes gray; a fall puts Pokey back beside him, 900 px at most
 *   the pod boat  leaves when he gets in, waits when he falls behind, hurries after him; each bump a step off its circle, three all of it
 *   Flicker first one stop ahead, always; what he has lit stays lit
 *   the gap       they settle, the gap stays free, Flicker sits down in it
 *   never solid, never harder on Easy; every bad row throws, in words; the drawing makes no gradient, filter or clip in a frame
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { PushAgain } from './pushAgain.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { GLOW_ROW, GLOW_TOY, GLOW_TOYS, glowToyLayout, REST_ROW, REST_TOY, restToyLayout } from './direct/firefliesHarness.ts';
import { BUG, bumped, FIREFLIES_MOMENTS, homeAt, nightNow, SETTLE, waitFor, type Bunch, type FirefliesRow, RUSH } from './fireflies.ts';
import { BUG_FRAMES, paintBug, type BugFrame } from './firefliesArt.ts';
import { setDifficulty } from './difficulty.ts';
import { ROOF_TOY, roofToyLayout } from './direct/roofLeafHarness.ts';
import { engineGuideLine } from './dotLines.ts';
import { validateStage } from './levelCheck.ts';
import type { FirefliesPiece } from './pieces/firefliesPiece.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { FIREFLIES_SKILL } from '../../tools/inspect/firefliesSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const, TOP = 784;
const LAYS: Record<string, (s: Setting) => DirectLayout> = { [GLOW_TOY]: glowToyLayout, [REST_TOY]: restToyLayout };
function onToy<T>(id: string, fn: () => T, layout: (s: Setting) => DirectLayout = LAYS[id]): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
const each = (id: string, fn: (s: Setting) => void) => { for (const s of BOTH) { setDifficulty(s); onToy(id, () => fn(s)); } };
const inner = (r: RealPlay) => r.e as unknown as { pieces: Array<{ kind: string }>; openW: OpenWaterPiece; pieceHost: PieceHost; pricedFall: (...a: unknown[]) => boolean };
/** (read through a call: his place changes under the test) */
const mode = (w: FirefliesPiece): string => w.mode;
const bugs = (r: RealPlay) => inner(r).pieces.find((q) => q.kind === 'fireflies') as FirefliesPiece;
const run = (r: RealPlay, secs: number, pad: Pad = {}, step?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); step?.(); } };
function put(r: RealPlay, x: number, y = 765) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.swim = undefined; r.p.leapt = undefined; r.p.invincibleTimer = 0; }
const start = (id: string, x: number, y?: number) => { const r = new RealPlay(id, 1); r.safe = false; put(r, x, y); return r; };
const platformUnder = (r: RealPlay) => r.platforms.find((q) => q.type === 'solid' && !q.bed && r.p.x >= q.x - 10 && r.p.x <= q.x + q.width + 10 && Math.abs(q.y - r.p.y) < 8);
const backs = (r: RealPlay) => { const c = { n: 0 }, e = inner(r), was = e.pricedFall.bind(e); e.pricedFall = (...a) => { c.n++; return was(...a); }; return c; };

test('a bunch: a touch scatters it and the place goes darker; still, one, two, five are home inside 2 s; walking off then is no bump', () => {
  each(GLOW_TOY, (s) => {
    const x = GLOW_ROW.dry[0], r = start(GLOW_TOY, x - 200), w = bugs(r), b = w.bunches[0];
    run(r, 0.6);
    const dark = w.dark;
    assert.ok(b.home, `${s}: quiet while he stands beside it`);
    run(r, 3, { right: true }, () => { if (r.p.x > x - 8) r.p.x = x - 8; });
    assert.ok(!b.home && w.dark > dark + 0.08, `${s}: scattered, and darker: ${dark.toFixed(2)} to ${w.dark.toFixed(2)}`);
    assert.ok(b.u.every((u) => u === 0), `${s}: none comes home while he moves`);
    // (one, then two, then all: never two steps at once)
    const seen: number[] = [];
    let t = 0;
    for (; t < 4 && !b.home; t += 1 / 30) { r.frame({}); const n = b.u.filter((u) => u >= 1).length; if (n && seen[seen.length - 1] !== n) seen.push(n); }
    assert.ok(seen[0] === 1 && seen[1] === 2 && b.home, `${s}: home ${seen.join(', ')}`);
    assert.ok(t < waitFor(s === 'easy') + 0.4 && waitFor(s === 'easy') < 2, `${s}: in ${t.toFixed(2)} s`);
    run(r, 1.2);
    assert.ok(Math.abs(w.dark - dark) < 0.03, `${s}: as light as before`);
    run(r, 0.15, { right: true });
    assert.ok(b.home, `${s}: they came home round him: walking off is no bump`);
  });
});

test('over water: under it he swims and nothing stirs; through it, its water goes gray from its edge in, and he has time to be out', () => {
  each(REST_TOY, (s) => {
    const [a, low] = REST_ROW.one.lights, r = start(REST_TOY, a - 200, TOP + 20), w = bugs(r), hits = backs(r);
    run(r, 0.5);
    run(r, 2, { right: true });
    assert.ok(r.p.x > a + 60 && w.bunches[0].home && hits.n === 0, `${s}: under it, swimming at the top (x ${Math.round(r.p.x)})`);
    const q = start(REST_TOY, low - 170, TOP + 20), v = bugs(q), had = backs(q), water = inner(q).openW;
    run(q, 0.4);
    assert.ok(water.litAt(low - 200), `${s}: lit to its edge`);
    run(q, 0.8, { right: true });
    assert.ok(!v.bunches[1].home, `${s}: a low one is in his way at the top`);
    run(q, 0.6, { right: true });
    assert.ok(!water.litAt(low - 260) && had.n === 0, `${s}: the light draws in, and has not cost him yet`);
    run(q, 1.6, { right: true });
    assert.ok(q.p.grounded && had.n === 0, `${s}: he swims straight on and out (x ${Math.round(q.p.x)}, ${had.n} falls)`);
  });
});

test('a bunch over a light that goes there and back drifts along with it, and its water under it', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.drift, r = start(REST_TOY, T.x0 - 60), w = bugs(r), b = w.bunches.find((q) => q.row.light === 'drift')!, water = inner(r).openW;
    let far = 0;
    run(r, 14, {}, () => { far = Math.max(far, b.x); assert.ok(water.litAt(b.x) && !water.litAt(b.x + T.r * 1.2 + 40) && !water.litAt(b.x - T.r * 1.2 - 40), `${s}: lit under them at ${Math.round(b.x)}`); });
    assert.ok(far > T.to - 5 && b.x < T.to - 40, `${s}: there (${Math.round(far)}) and on its way back (${Math.round(b.x)})`);
  });
});

test('a lantern: running past calls nobody, standing still by it does; its water clears, and goes gray when he is called on', () => {
  each(GLOW_TOY, (s) => {
    const T = GLOW_ROW, r = start(GLOW_TOY, T.three.pod - 330), w = bugs(r), water = inner(r).openW;
    let lean = 0;
    run(r, 1.1, { right: true }, () => { lean = Math.max(lean, w.lean); });
    assert.equal(w.mode, 'strap', `${s}: he runs by it and Flicker stays (x ${Math.round(r.p.x)})`);
    assert.ok(lean < 0.3, `${s}: and leans hardly at all (${lean.toFixed(2)})`);
    // (short of it, still, out of its place: he strains toward it, and does not go)
    put(r, T.three.stand[0] - 60);
    run(r, 1.5);
    assert.ok(w.mode === 'strap' && w.lean > 0.8 && w.fx > r.p.x + 25 && w.fx < r.p.x + 130, `${s}: he leans to it, and stays by him (${mode(w)}, ${Math.round(w.fx - r.p.x)} px, ${w.lean.toFixed(2)})`);
    assert.ok(!water.litAt(T.three.light), `${s}: gray still`);
    put(r, T.three.pod);
    run(r, 2.4);
    assert.ok(mode(w) === 'sit' && w.lanterns[2].lit && water.litAt(T.three.light), `${s}: he sits in it, its water is clear`);
    // (further on, by the next empty one, he is at Pokey's side again to lean at it, and the pool he left stays clear till he is called)
    put(r, T.two.pod - 330);
    run(r, 2.2);
    assert.ok(mode(w) === 'come' && Math.abs(w.fx - r.p.x) < 130 && w.fx > r.p.x + 20 && w.lean > 0.8, `${s}: he has come along and leans (${mode(w)}, ${Math.round(w.fx - r.p.x)} px off)`);
    assert.ok(water.litAt(T.three.light) && !water.litAt(T.two.light), `${s}: the pool he left is clear still`);
    put(r, T.two.pod - 60);
    run(r, 3);
    assert.ok(w.lanterns[1].lit && !w.lanterns[2].lit && water.litAt(T.two.light) && !water.litAt(T.three.light), `${s}: called on, the one he left is gray`);
  });
});

test('a fall puts him back beside Flicker, no further than 900 px; Easy loses nothing', () => {
  each(GLOW_TOY, (s) => {
    const T = GLOW_ROW, r = start(GLOW_TOY, T.three.pod - 40), w = bugs(r);
    run(r, 2.4);
    const at = w.back!, hp = r.p.hp;
    assert.ok(at && w.mode === 'sit');
    // (he has stood on the far bank since: the last ledge he left is there, and he is put back to Flicker all the same)
    put(r, T.three.x1 + 70);
    run(r, 0.7);
    run(r, 0.3, { left: true });
    put(r, T.three.x1 - 500, TOP - 20);
    w.lanterns[2].k = 0; (w as unknown as { ember: number }).ember = -1; r.p.vy = 300;
    run(r, 0.6);
    assert.ok(Math.abs(r.p.x - at.x) < 30 && r.p.hp === (s === 'easy' ? hp : hp - 1), `${s}: back at x ${Math.round(r.p.x)}, he was called at ${Math.round(at.x)}`);
    assert.equal(w.fallBack(at.x + 901), null, `${s}: never from further than 900`);
    assert.ok(w.fallBack(at.x + 899));
  });
});

test('the pod boat: it leaves when he gets in, waits when he falls behind, hurries after him; each bump a step off its circle, three are all of it', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.wide, r = start(REST_TOY, T.stand[1] - 60), w = bugs(r), l = w.lanterns[0];
    run(r, 3);
    assert.ok(l.lit && l.k === 1 && l.x === T.from, `${s}: he sits in it and it waits`);
    const keep = (off: number, secs: number) => { const x0 = l.x; for (let i = 0; i < secs * 30; i++) { r.p.x = l.x + off; r.p.vx = 0; if (!r.p.swim) r.p.y = TOP + 30; r.frame({}); } return (l.x - x0) / secs; };
    put(r, T.from, TOP + 10);
    keep(0, 0.4);
    const even = keep(0, 1), slow = keep(-l.r * 0.7, 1), fast = keep(l.r * 0.5, 1);
    assert.ok(even > 100 && even <= 150, `${s}: ${even.toFixed(0)} px/s with him in it`);
    assert.ok(slow < even * 0.4, `${s}: it waits (${slow.toFixed(0)})`);
    assert.ok(fast > even * 1.3, `${s}: it hurries (${fast.toFixed(0)})`);
    const dims = w.bunches.filter((b) => b.row.dims);
    assert.equal(dims.length, 3);
    let k = 1;
    dims.forEach((b, i) => { b.home = false; b.u.fill(0); run(r, 1.4, {}, () => { r.p.vx = 60; r.p.x = l.x; for (const q of dims.slice(0, i + 1)) q.since = -1; }); assert.ok(l.k < k && Math.abs(l.k - bumped(i + 1)) < 0.02, `${s}: bump ${i + 1}: ${l.k.toFixed(2)}`); k = l.k; });
    assert.equal(k, 0, `${s}: three are too many`);
  });
});

test('the boat comes to whatever he stands on: fall anywhere on its way, and he is set down with it beside him and can go on', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.wide;
    for (let x = T.x0 + 60; x < T.x1 - 40; x += 180) {
      if (x > T.root[0] - 20 && x < T.root[1] + 20) continue;
      const r = start(REST_TOY, T.stand[1] - 60), w = bugs(r), l = w.lanterns[0], c = backs(r);
      run(r, 2.6);
      // (as he plays it: past the root he has stood on it, and its flag is his)
      if (x > T.root[1]) { put(r, (T.root[0] + T.root[1]) / 2, TOP - 30); run(r, 3.6); assert.ok(Math.abs(l.x - T.root[1]) < l.r, `${s}: he stands on the root, it has come (x ${Math.round(l.x)})`); }
      put(r, x, TOP - 20);
      // (into the dark: the light is kept off him)
      w.lanterns[0].k = 0;
      run(r, 1.2, {}, () => { if (!c.n) { l.k = 0; r.p.x = x; } });
      assert.equal(c.n, 1, `${s}: he falls in at ${x}`);
      const root = platformUnder(r)!, near = () => Math.abs(l.x - r.p.x) < l.r + root.width;
      let t = 0;
      for (; t < 5 && !(near() && l.lit && l.k > 0.96); t += 1 / 30) r.frame({});
      assert.ok(t < 5, `${s}: fell at ${x}, set down at ${Math.round(r.p.x)}: the boat is at ${Math.round(l.x)} after ${t.toFixed(1)} s`);
      assert.ok(inner(r).openW.litAt(root.x + root.width + 30), `${s}: and lit where he goes in, x ${root.x + root.width + 30}`);
      // (in, and it goes with him)
      const x0 = l.x;
      for (let i = 0; i < 70; i++) r.frame(r.p.x - l.x < l.r * 0.2 ? { right: true } : {});
      assert.ok(c.n === 1 && r.p.swim && (l.x > x0 + 60 || l.x > T.to - 4), `${s}: from ${Math.round(root.x + root.width)} it goes with him (${Math.round(x0)} to ${Math.round(l.x)}, ${c.n} falls)`);
    }
  });
});

test('wait for me: he who swims on ahead of the boat and is put back three times sees Flicker dim while he hurries and brighten while he waits; it ends when he has kept in the circle; both settings', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.wide, r = start(REST_TOY, T.stand[1] - 60), w = bugs(r);
    run(r, 3);
    assert.equal(mode(w), 'sit');
    // (the thumb held to the right, every time; put back, that push is an old one and does nothing (freshThumb.ts), so this hand lifts and pushes again)
    let tries = 0, was = w.rushed; const again = new PushAgain(r.e, 0.1);
    for (let i = 0; i < 6000 && w.rushed < RUSH.times; i++) { assert.equal(w.dim, 0, `${s}: nothing before the third`); r.frame(again.pad({ right: true })); if (w.rushed !== was) { tries++; was = w.rushed; } // (Easy lets him swim the last stretch in the dark: back to the start with him)
      if (r.p.x > T.x1) { put(r, T.stand[1] - 60); run(r, 4); } }
    assert.equal(tries, RUSH.times, `${s}: three times ahead of it, three times back`);
    let low = 0; for (let i = 0; i < 60; i++) { r.frame(again.pad({ right: true })); low = Math.max(low, w.dim); }
    assert.ok(low > 0.95, `${s}: he hurries, Flicker dims (${low})`);
    run(r, 4);
    assert.equal(w.dim, 0, `${s}: he waits, Flicker shines`);
    // (now he goes with it: only on when he has fallen behind its middle)
    for (let i = 0; i < 1500 && w.rushed; i++) { const l = w.lanterns[0]; r.frame(r.p.grounded || r.p.x < l.x - 20 ? { right: true } : {}); }
    assert.equal(w.rushed, 0, `${s}: he kept in the circle, and it is over`);
  });
});
test('THE HELD THUMB ITSELF, ahead of the boat: put back once, and then 60 s of it do nothing: no second try is counted, no heart goes, Flicker never dims; a new push and he goes; both settings', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.wide, r = start(REST_TOY, T.stand[1] - 60), w = bugs(r);
    run(r, 3);
    let was = r.p.x, back = 0;
    for (let i = 0; i < 30 * 20 && !back; i++) { was = r.p.x; r.frame({ right: true }); if (was - r.p.x > 60) back = 1; }
    assert.ok(back, `${s}: put back`);
    run(r, 1, { right: true });
    const x = r.p.x, hp = r.p.hp, n = w.rushed;
    run(r, 60, { right: true }, () => assert.ok(Math.abs(r.p.x - x) < 6 && w.dim === 0, `${s}: he moved, ${x} to ${r.p.x}`));
    assert.deepEqual([r.p.hp, w.rushed, r.died], [hp, n, false]);
    r.frame({});
    run(r, 0.2, { right: true });
    assert.ok(r.p.x > x + 8, `${s}: a new push`);
  });
});
test('Dot is away: none of the engine\'s own lines, only the level\'s by their speakers; a line of hers is refused', () => {
  const away = (say: { text: string; story?: 'Pokey' | 'Dot' }) => (s: Setting): DirectLayout => { const L = glowToyLayout(s); L.dotAway = true; L.beats[0].says = [{ x: 500, ...say }]; return L; };
  setDifficulty('normal');
  const heard = (layout: (s: Setting) => DirectLayout) => onToy(GLOW_TOY, () => {
    const r = start(GLOW_TOY, 300), said: string[] = [], c = (r.e as unknown as { callbacks: { onGuide?: (t: string, n: number, gone?: boolean) => void } }).callbacks;
    c.onGuide = (t, _n, gone) => { if (!gone && t) said.push(t); };
    // (he passes the level's line; then falls, over and over: with her there, she comes with the move)
    put(r, 430); run(r, 1, { right: true });
    // (put back he lifts and pushes again: who holds on is told to, by Pokey where she is away, liftAgain.ts)
    const again = new PushAgain(r.e, 0.1);
    for (let i = 0; i < 4; i++) { put(r, GLOW_ROW.one.x0 - 260); run(r, 0.4); for (let k = 0; k < 60; k++) r.frame(again.pad({ right: true, ...(r.p.x > GLOW_ROW.one.x0 - 24 && r.p.grounded ? { press: true, jump: true } : {}) })); run(r, 0.6); r.p.hp = 5; }
    // (and a piece of the engine's asks for a word of hers)
    inner(r).pieceHost.say?.('asked');
    // (and her help after put-backs, helpRung.ts: is it kept at all)
    return { said, helps: !!(r.e as unknown as { rung: unknown }).rung };
  }, layout);
  const here = (s: Setting) => { const L = away({ text: 'mine', story: 'Pokey' })(s); delete L.dotAway; return L; };
  assert.deepEqual(heard(away({ text: 'mine', story: 'Pokey' })), { said: ['mine'], helps: false }, 'only the level\'s own line');
  assert.deepEqual(heard(here), { said: ['mine', 'asked'], helps: true }, 'with her there, both');
  for (const say of [{ text: 'hers' }, { text: 'hers', story: 'Dot' as const }]) assert.throws(() => layDirect(threadFixtureLevel(GLOW_TOY), away(say)('normal'), 'normal'), /Dot is away on this level/);
});

test('Flicker speaks: his story line, his lesson and his warning, in his own name, with him on the screen; nobody else\'s name on them', () => {
  const lines = [{ x: 380, text: 'a story' }, { x: 900, text: 'a lesson', teach: true as const }, { x: 1300, text: 'a warning', warn: true as const }, { x: 2900, text: 'over there' }];
  const own = (away: boolean, row = true, soft = false) => (s: Setting): DirectLayout => { const L = glowToyLayout(s); if (away) L.dotAway = true; if (soft) L.beats[0].floors!.push({ x0: 160, x1: 260, y: 620, thin: 18, style: 'branch', soft: true }); L.beats[0].says = lines.map((l) => ({ ...l, story: 'Flicker' as const })); if (!row) for (const b of L.beats) { delete b.fireflies; delete b.nights; b.water = b.water?.map((w) => ({ ...w, lights: w.lights?.map(({ id: _i, ...l }) => l) })); } return L; };
  // (on a level with a soft floor or creaking wood World 5's kit runs too, with a list of its own: 6-8, where he was mute; DIRECT-68)
  for (const [away, soft] of [[true, false], [false, false], [true, true]] as const) onToy(GLOW_TOY, () => {
    setDifficulty('normal');
    const r = start(GLOW_TOY, 300), w = bugs(r), said: Array<[string, string | undefined]> = [], c = (r.e as unknown as { callbacks: { onGuide?: (t: string, n: number, gone?: boolean, o?: { who?: string; teach?: true; warn?: true; laid?: true }) => void } }).callbacks, cam = (r.e as unknown as { camera: { x: number; viewportWidth: number } }).camera;
    c.onGuide = (t, _n, gone, o) => {
      if (gone || !t) return;
      said.push([t, o?.who]);
      assert.ok(w.fx > cam.x && w.fx < cam.x + cam.viewportWidth, `'${t}': he is on the screen`);
      const l = engineGuideLine(t, GLOW_TOY, { dot: false, ...o } as never);
      assert.equal(l?.who, 'Flicker', `'${t}' on the card is his`);
      assert.ok(t !== 'a warning' || l?.kind === 'must', 'a warning is one still');
      assert.ok(t !== 'a lesson' || l?.stageTeach, 'a lesson is one still');
    };
    run(r, 4.6, { right: true });
    assert.deepEqual(said, lines.slice(0, 3).map((l) => [l.text, 'Flicker']), `Dot ${away ? 'away' : 'there'} (x ${Math.round(r.p.x)})`);
    // (his face, for the card)
    assert.deepEqual(w.guideThings, [{ kind: 'flicker', x: w.fx, y: w.fy }]);
  }, own(away, true, soft));
  assert.throws(() => layDirect(threadFixtureLevel(GLOW_TOY), own(true, false)('normal'), 'normal'), /it is Flicker's, and he is not on this level/);
  // (an empty row is enough: he rides on the strap)
  const bare = own(true, false)('normal');
  bare.beats[0].fireflies = {};
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(GLOW_TOY), bare, 'normal'));
});

test('Flicker first: always one stop ahead, what he has lit stays lit; and then he is back with him', () => {
  each(REST_TOY, (s) => {
    const T = REST_ROW.roots, r = start(REST_TOY, T.x0 - 90), w = bugs(r), mid = (i: number) => T.first + i * T.every + T.w / 2;
    run(r, 1.6);
    assert.ok(w.mode === 'lead' && Math.abs(w.fx - mid(0)) < 6, `${s}: he waits over the first root`);
    for (let i = 0; i < T.n; i++) {
      put(r, mid(i), TOP - 26 - 3);
      run(r, 1.3);
      assert.equal(w.stop, i + 1, `${s}: on root ${i + 1} he is at stop ${w.stop + 1}`);
    }
    put(r, T.x1 + 60);
    run(r, 1.2);
    assert.equal(w.mode, 'strap', `${s}: over it, he is back on the strap`);
  });
});

test('the gap: still, they settle all over him but for the gap, and Flicker sits down in it; he moves, and they lift', () => {
  each(REST_TOY, (s) => {
    const r = start(REST_TOY, (REST_ROW.settle[0] + REST_ROW.settle[1]) / 2), w = bugs(r);
    run(r, 0.6 + SETTLE.over);
    assert.ok(w.settled > 0.7 && mode(w) !== 'gap', `${s}: first they settle`);
    run(r, 2);
    assert.ok(mode(w) === 'gap' && Math.hypot(w.fx - r.p.x, w.fy - (r.p.y - 72)) < 40, `${s}: then he comes`);
    run(r, 0.6, { right: true });
    assert.ok(mode(w) === 'strap' && w.settled < 0.1, `${s}: he walks on, they lift`);
  });
});

test('no words of the engine\'s own in its night; and what he has done is told, for a line that waits on it', () => {
  each(GLOW_TOY, (s) => {
    const r = start(GLOW_TOY, GLOW_ROW.dry[0] - 200), said: string[] = [], c = (r.e as unknown as { callbacks: { onGuide?: (t: string, n: number, gone?: boolean) => void } }).callbacks, was = c.onGuide;
    c.onGuide = (t, n, gone) => { if (!gone) said.push(t); was?.(t, n, gone); };
    const told = () => (r.e as unknown as { moments: string[] }).moments;
    run(r, 0.9, { right: true });
    assert.ok(!told().includes(FIREFLIES_MOMENTS.home), `${s}: scattered, not done yet`);
    run(r, 2.6);
    assert.ok(told().includes(FIREFLIES_MOMENTS.home) && !told().includes(FIREFLIES_MOMENTS.called), `${s}: they are home`);
    put(r, GLOW_ROW.one.pod - 60);
    run(r, 2.5);
    assert.ok(told().includes(FIREFLIES_MOMENTS.called), `${s}: he is in the pod`);
    assert.deepEqual(said, [], `${s}: not a word`);
  });
});

test('Easy is never harder or slower in any number', () => {
  assert.ok(waitFor(true) < waitFor(false) && BUG.still.easy < BUG.still.normal && BUG.easyR < 1);
  for (const n of [0, 1, 2, 3, 9]) assert.ok(nightNow(0.4, n, true) < nightNow(0.4, n, false));
  for (let i = 0; i < BUG.n; i++) for (const t of [0.2, 0.5, 0.9, 1.3]) assert.ok(homeAt(i, t, true) >= homeAt(i, t, false));
});

test('never a step: the platforms are the same with every light on and off; the shipped game has no toy', () => {
  each(GLOW_TOY, () => {
    const r = start(GLOW_TOY, 500), was = JSON.stringify(r.platforms.map((p) => [p.id, p.x, p.y, p.width, p.height, !!p.broken]));
    put(r, GLOW_ROW.one.pod - 60); run(r, 3);
    assert.equal(JSON.stringify(r.platforms.map((p) => [p.id, p.x, p.y, p.width, p.height, !!p.broken])), was);
  });
  assert.equal(threadFixtureConfig('fireflies'), null);
  assert.equal(threadFixtureFor(GLOW_TOY), null);
});

test('a roof leaf\'s own light on the gray is nobody\'s mistake: a level may have both (6-9); one that no piece holds is still refused', () => {
  setDifficulty('normal');
  const L = roofToyLayout('normal');
  L.beats[0].fireflies = {};
  assert.ok(layDirect(threadFixtureLevel(ROOF_TOY), L, 'normal').openWater!.some((w) => w.lights?.some((l) => l.id?.startsWith('roof:'))));
  const M = glowToyLayout('normal');
  M.beats[1].water![0] = { ...M.beats[1].water![0], lights: [...M.beats[1].water![0].lights!, { id: 'left over', x: GLOW_ROW.one.light, r: GLOW_ROW.one.r, from: 'none' }] };
  assert.throws(() => layDirect(threadFixtureLevel(GLOW_TOY), M, 'normal'), /the light 'left over' at x \d+ is nobody's/);
});
test('every bad row throws, in words', () => {
  const lay = (id: string, change: (L: DirectLayout) => void, s: Setting = 'normal') => { const L = LAYS[id](s); change(L); return () => layDirect(threadFixtureLevel(id), L, s); };
  const f = (L: DirectLayout, i: number) => L.beats[i].fireflies as { -readonly [K in keyof FirefliesRow]: FirefliesRow[K] } & { bunches: Bunch[]; lanterns: Array<{ x: number; y: number; light?: string; stand?: [number, number] }> };
  for (const [id, change, says] of [
    [GLOW_TOY, (L: DirectLayout) => { L.beats[0].nights = [{ night: 0.7 }]; }, /night of 0.7/],
    [GLOW_TOY, (L: DirectLayout) => { L.beats[0].nights = [{ night: 0.3 }, { night: 0.4 }]; }, /has 2 nights/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 0).bunches = [{ x: 900, y: 712, r: 20 }]; }, /ball 20 px/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 0).bunches = [{ x: 900, y: 660 }]; }, /no way round them/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 0).bunches = [{ x: 9000, y: 712 }]; }, /outside their beat/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns[0].light = 'nobody'; }, /no light called 'nobody'/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns = []; }, /is nobody's/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns[0].stand = [1880, 1940]; }, /under 80/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns[0].stand = [1400, 1600]; }, /over 400/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns[0].stand = [1960, 2100]; }, /nowhere dry/],
    [GLOW_TOY, (L: DirectLayout) => { (L.beats[1].water![0].lights![0] as { r: number }).r = 380; }, /px short of the lip/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 3).lanterns[0] = { ...f(L, 3).lanterns[0], x: 4900 }; }, /hangs 180 px back from the lip/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).lanterns.push({ x: 1860, y: 660, stand: [1700, 1890] }); }, /stand by both at once/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 1).bunches = [{ x: 1932, y: 660 }]; }, /are on the lantern/],
    [GLOW_TOY, (L: DirectLayout) => { f(L, 4).bars = [{ x0: 6000, x1: 6030 }]; }, /no floor of the beat stands there/],
    [GLOW_TOY, (L: DirectLayout) => { (L.beats[4].floors!.find((q) => q.x0 === 6700) as { y: number }).y = 600; }, /or he jumps them/],
    [REST_TOY, (L: DirectLayout) => { f(L, 0).bunches[0] = { ...f(L, 0).bunches[0], y: TOP - 60 }; }, /between the two nobody can tell/],
    [REST_TOY, (L: DirectLayout) => { f(L, 0).bunches[0] = { ...f(L, 0).bunches[0], light: 'under1' }; }, /not over their own light|already that of/],
    [REST_TOY, (L: DirectLayout) => { f(L, 1).bunches[0] = { ...f(L, 1).bunches[0], dims: 'under0' }; }, /no floating lantern/],
    [REST_TOY, (L: DirectLayout) => { f(L, 2).guides = [{ x0: 5100, stops: [{ x: 5400, y: 660 }, { x: 5900, y: 660 }] }]; }, /over 440/],
    [REST_TOY, (L: DirectLayout) => { f(L, 4).settle = { x0: 7100, x1: 7200 }; }, /under 200 px wide/],
  ] as const) assert.throws(lay(id, change as (L: DirectLayout) => void), says, String(says));
  for (const [id] of GLOW_TOYS) for (const s of BOTH) assert.doesNotThrow(lay(id, () => {}, s));
});

test('the drawing: each stand-in at its size, and no gradient, filter or clip once baked', () => {
  for (const n of Object.keys(BUG_FRAMES) as BugFrame[]) { const f = BUG_FRAMES[n]; assert.ok(f.w > 0 && f.h > 0 && f.what.length > 10); const g = document.createElement('canvas').getContext('2d')!; paintBug(n, g as CanvasRenderingContext2D); }
  each(REST_TOY, () => {
    const r = start(REST_TOY, 700), w = bugs(r), host = inner(r).pieceHost;
    run(r, 0.5);
    const calls: string[] = [];
    const ctx = new Proxy({} as Record<string, unknown>, { get: (_, k) => (k === 'globalAlpha' ? 1 : (...a: unknown[]) => { calls.push(String(k)); return a.length ? undefined : undefined; }), set: (_, k) => { calls.push(`set ${String(k)}`); return true; } }) as unknown as CanvasRenderingContext2D;
    for (const layer of w.layers) w.draw(ctx, layer, host);
    assert.ok(!calls.some((c) => /Gradient|filter|clip|shadow|getImageData/.test(c)), calls.join(' '));
    assert.ok(calls.filter((c) => c === 'drawImage').length < 90, `${calls.filter((c) => c === 'drawImage').length} pictures`);
  });
});

test('the level check holds with its dark; the bots reach the door, and cannot with the skill off', () => {
  for (const [id] of GLOW_TOYS) for (const s of BOTH) { setDifficulty(s); onToy(id, () => { const v = validateStage(new RealPlay(id, 1).stage as never); assert.ok(v.ok, `${id} ${s}: ${v.errors.join('; ')}`); }); }
  onToy(GLOW_TOY, () => {
    const on = castRun('middle', 'normal', GLOW_TOY, 1, 'touch');
    assert.ok(on.pass && on.lives === 0 && !on.putBacks, `with it: ${on.end}`);
  });
  FIREFLIES_SKILL.on = false;
  try { onToy(GLOW_TOY, () => assert.ok(!castRun('adult', 'normal', GLOW_TOY, 1, 'touch').pass, 'without it he stands at the third pool')); } finally { FIREFLIES_SKILL.on = true; }
});
