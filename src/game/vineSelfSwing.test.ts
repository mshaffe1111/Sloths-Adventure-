/**
 * The self-swinging vines (Matt, 2026-10-28, a hotfix): an iPhone tester's video showed Pokey on a World 1 liana in big arcs ("they
 * swing wildly"). Every swinging vine now swings on its own, Donkey Kong Country style: a fixed swing worked out from the game's clock
 * (physics.ts vineAngle), the same with him on it or not, on any screen and at any frame rate. On it, up and down climb, left and right
 * only turn him, and the one choice is when to let go.
 *
 * Checked here in the real engine (realPlay.ts) with the frame timing an iPhone gives (120 Hz ProMotion, 60 Hz, uneven frames, stalls,
 * run through the engine's own 30 fps gate), with a thumb held, pumping, flicking and climbing; and the release windows on every stage's
 * lianas (Normal 167 ms, Easy 300 ms, STAGE-RULES).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { canGrabSwing, isChain, pressWindow, setTimedSwing, SWING, swingClearance, swingSetup, TIMED, vineAmp, vineAngle, type SwingVine } from './physics.ts';
import { letGo, ROOF, type RoofLeaf } from './roofLeaf.ts';
import { waysOut, type OpenWaterRow } from './openWater.ts';
import { LIGHT } from './waterLight.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { levelConfig } from './realPlay.ts';
import { MEECA_STAGE_ID } from './extraStages.ts';
import type { Platform, Vine } from './types.ts';

type Timing = 'steady30' | 'hz120' | 'hz60' | 'jitter' | 'stalls';

/** the engine's frame steps (engine.ts loop: a frame under 31.3 ms is skipped, dt = min(elapsed, 50 ms)) for a screen's frame timing */
function loopDts(kind: Timing, n: number): number[] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const iv = 1000 / 30;
  const out: number[] = [];
  let last = 0, now = 0;
  while (out.length < n) {
    let d = kind === 'steady30' ? iv : kind === 'hz120' ? 1000 / 120 : kind === 'hz60' ? 1000 / 60 : 8 + rnd() * 42;
    if (kind === 'stalls') d = rnd() < 0.03 ? 100 + rnd() * 150 : 1000 / 60;
    now += d;
    const el = now - last;
    if (el < iv - 2) continue;
    last = el < iv + 2 ? now : now - (el % iv);
    out.push(Math.min(el / 1000, 0.05));
  }
  return out;
}

type Hands = 'off' | 'pump' | 'flick' | 'mash' | 'climb';
function thumbs(r: RealPlay, hands: Hands, k: number) {
  const s = r.input.state;
  s.left = s.right = s.up = s.down = false;
  s.jumpPressed = s.jumpHeld = false;
  const om = r.p.swingAngularVelocity ?? 0;
  if (hands === 'pump') s[om >= 0 ? 'right' : 'left'] = true;
  if (hands === 'flick' && k % 7 < 2) s[k % 14 < 7 ? 'right' : 'left'] = true;
  // (an iPhone's touch events can come in bursts: a thumb rocked left and right every frame)
  if (hands === 'mash') s[k % 2 ? 'right' : 'left'] = true;
  if (hands === 'climb') {
    if (k % 60 < 20) s.down = true;
    else if (k % 60 < 40) s.up = true;
  }
}

function firstLiana(r: RealPlay): Vine {
  return r.vines.find((q) => q.vineType !== 'tree_climb')!;
}

test('self-swing: under any frame timing and any thumb, the vine swings exactly its own swing for 20 s (never wider, never faster)', () => {
  setTimedSwing(false);
  for (const kind of ['steady30', 'hz120', 'hz60', 'jitter', 'stalls'] as Timing[]) {
    for (const hands of ['off', 'pump', 'flick', 'mash', 'climb'] as Hands[]) {
      const r = new RealPlay('1-6', 1);
      const v = firstLiana(r);
      r.swing(v, { angle: 0, omega: 0.5, len: 160 });
      const amp = vineAmp(v);
      const wMax = amp * ((2 * Math.PI) / TIMED.period);
      let t = 0, k = 0, maxA = 0, maxW = 0;
      for (const dt of loopDts(kind, 2000)) {
        if (t >= 20) break;
        thumbs(r, hands, k++);
        r.e.update(dt);
        t += dt;
        const what = `${kind} ${hands} at ${t.toFixed(2)} s`;
        assert.ok(r.p.isVineSwinging, `${what}: let go of the vine`);
        const a = r.p.swingAngle ?? 0;
        // the swing is the vine's clock and nothing else
        assert.ok(Math.abs(a - vineAngle(v, r.vineClock)) < 1e-9, `${what}: angle ${a.toFixed(3)}, the vine's own ${vineAngle(v, r.vineClock).toFixed(3)}`);
        assert.ok(Math.abs((v.swingAngle ?? 0) - a) < 1e-9, `${what}: the vine is drawn where he hangs`);
        maxA = Math.max(maxA, Math.abs(a));
        maxW = Math.max(maxW, Math.abs(r.p.swingAngularVelocity ?? 0));
      }
      assert.ok(maxA <= amp + 1e-9 && maxA > amp - 0.02, `${kind} ${hands}: swings to ${maxA.toFixed(3)} rad (its swing: ${amp})`);
      assert.ok(maxW <= wMax + 1e-9, `${kind} ${hands}: turns at up to ${maxW.toFixed(2)} rad/s (its swing: ${wMax.toFixed(2)})`);
    }
  }
});

test('self-swing: at a steady 30 fps, left and right change nothing (pumping, flicking and hands off give the same swing, frame for frame)', () => {
  setTimedSwing(false);
  const trace = (hands: Hands) => {
    const r = new RealPlay('1-6', 1);
    const v = firstLiana(r);
    r.swing(v, { angle: 0, omega: 0.5, len: 200 });
    const out: number[] = [];
    for (let k = 0; k < 30 * 10; k++) {
      thumbs(r, hands, k);
      r.e.update(1 / 30);
      out.push(r.p.swingAngle ?? 0);
    }
    return out;
  };
  const off = trace('off');
  for (const hands of ['pump', 'flick', 'mash'] as Hands[]) {
    const t = trace(hands);
    for (let k = 0; k < off.length; k++) assert.ok(Math.abs(t[k] - off[k]) < 1e-9, `${hands}: frame ${k} at ${t[k].toFixed(3)}, hands off ${off[k].toFixed(3)}`);
  }
  // its rhythm: the turns come a half period apart
  const turns: number[] = [];
  for (let k = 1; k + 1 < off.length; k++) if (Math.abs(off[k]) >= Math.abs(off[k - 1]) && Math.abs(off[k]) > Math.abs(off[k + 1]) && Math.abs(off[k]) > 0.2) turns.push(k / 30);
  const half = (turns[turns.length - 1] - turns[0]) / (turns.length - 1);
  assert.ok(Math.abs(half * 2 - TIMED.period) < 0.05, `a swing takes ${(half * 2).toFixed(2)} s (its swing: ${TIMED.period})`);
});

test('self-swing: up and down climb along the vine and the swing goes on as it was', () => {
  setTimedSwing(false);
  const r = new RealPlay('1-6', 2);
  const v = firstLiana(r);
  r.swing(v, { angle: 0, omega: 1, len: 200 });
  for (let k = 0; k < 20; k++) r.frame({ up: true });
  assert.ok((r.p.swingLength ?? 0) < 200 - 80, `up climbs: grip at ${r.p.swingLength?.toFixed(0)}`);
  for (let k = 0; k < 40; k++) r.frame({ down: true });
  assert.ok((r.p.swingLength ?? 0) > 200, `down slides lower: grip at ${r.p.swingLength?.toFixed(0)}`);
  assert.ok(Math.abs((r.p.swingAngle ?? 0) - vineAngle(v, r.vineClock)) < 1e-9);
});

test('self-swing: an empty liana swings on its own, a climbing vine hangs still, and a catch never jolts the vine', () => {
  setTimedSwing(false);
  const r = new RealPlay('1-6', 1);
  const v = firstLiana(r);
  const trunk = r.vines.find((q) => q.vineType === 'tree_climb');
  let lo = 0, hi = 0;
  for (let k = 0; k < 60; k++) {
    r.frame();
    lo = Math.min(lo, v.swingAngle ?? 0);
    hi = Math.max(hi, v.swingAngle ?? 0);
  }
  // (over a whole swing)
  for (let k = 60; k < 30 * TIMED.period + 2; k++) {
    r.frame();
    lo = Math.min(lo, v.swingAngle ?? 0);
    hi = Math.max(hi, v.swingAngle ?? 0);
  }
  assert.ok(vineAmp(v) > 0.3 && lo < -vineAmp(v) + 0.02 && hi > vineAmp(v) - 0.02, `the empty liana swings ${lo.toFixed(2)}..${hi.toFixed(2)}`);
  if (trunk) assert.equal(trunk.swingAngle, undefined, 'a climbing vine has no swing');
  // jumps at the liana at many moments of its swing: the frame he catches it, the vine is where its swing has it (no pull)
  let caught = 0;
  for (let phase = 0; phase < 24; phase++) {
    const q = new RealPlay('1-6', 1);
    const w = firstLiana(q);
    q.fly(w.x - 70, w.topY + 220, 330, -120);
    q.vineClock = (phase / 24) * TIMED.period;
    for (let k = 0; k < 40 && !q.p.isVineSwinging; k++) {
      q.frame({ right: true, jump: true });
      if (q.p.isVineSwinging) {
        caught++;
        assert.ok(Math.abs((w.swingAngle ?? 0) - vineAngle(w, q.vineClock)) < 1e-9, `phase ${phase}: the catch moved the vine`);
        assert.ok(Math.abs((q.p.swingAngle ?? 0) - vineAngle(w, q.vineClock)) < 1e-9, `phase ${phase}: he is not on the vine's line`);
      }
    }
  }
  assert.ok(caught >= 12, `caught at ${caught} of 24 moments of the swing`);
});

// ───────────────────────────── the stages: swings apart, and always a way on ─────────────────────────────

/** to the next liana of a chain, at the phases the stage gives them */
const chainWindow = (A: SwingVine, B: SwingVine) => pressWindow(A, (c, t) => canGrabSwing(c.x, c.y, B, t));
/** to a ledge: landing on its top */
const ledgeWindow = (A: SwingVine, to: Platform) => pressWindow(A, (c, _t, prevY) => c.vy >= 0 && prevY <= to.y + 14 && c.y >= to.y && c.x > to.x + 10 && c.x < to.x + to.width);

/**
 * WHICH WAY THE LEVEL GOES at a liana (the lead, 12-23): to the right, as every level did; in one whose flags are met in an order of their own (a loop, DirectLayout.flagsMet), the way from
 * the flag before it to the flag after it, start and door counted in, of the stretch it hangs along. He is asked for a moment on THAT side alone: one on the side nobody goes is none
 */
interface Laid { vines: readonly Vine[]; platforms: readonly Platform[]; water?: readonly OpenWaterRow[]; leaves?: readonly RoofLeaf[]; flags?: ReadonlyArray<{ x: number; y: number; order?: number }>; from: { x: number; y: number }; to: { x: number; y: number }; /** a loop: lianas of another storey may hang between two of a chain */ loop?: boolean }
function goes(st: Laid, A: SwingVine): 1 | -1 {
  const met = (st.flags ?? []).filter((f) => f.order !== undefined).sort((a, b) => a.order! - b.order!);
  if (!met.length) return 1;
  // (a chain is one road: read all of it together, where his feet hang on each. One liana alone may hang by two stretches, out below and home above: 6-8's)
  const all = st.vines.filter((v) => v.vineType !== 'tree_climb'), road: SwingVine[] = [A];
  for (let i = 0; i < road.length; i++) for (const v of all) if (!road.includes(v) && (isChain(road[i], v) || isChain(v, road[i]))) road.push(v);
  const way = [st.from, ...met, st.to];
  let best = Infinity, dir: 1 | -1 = 1;
  for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]];
    if (Math.abs(b.x - a.x) <= 60) continue;
    const off = road.reduce((sum, v) => { const u = (v.x - a.x) / (b.x - a.x), k = Math.max(0, Math.min(1, u)); return sum + Math.abs(u - k) * Math.abs(b.x - a.x) * 2 + Math.abs(a.y + (b.y - a.y) * k - (v.bottomY - 40)); }, 0);
    if (off < best) { best = off; dir = b.x > a.x ? 1 : -1; }
  }
  return dir;
}
/** the same stage with its left and right changed about: whoever goes left there goes right in this one, his moments the same */
const turned = (st: Laid): Laid => ({ ...st, from: { ...st.from, x: -st.from.x }, to: { ...st.to, x: -st.to.x }, flags: undefined, loop: true,
  vines: st.vines.map((v) => ({ ...v, x: -v.x, swingPhase: ((v as SwingVine).swingPhase ?? 0) + 0.5 })), platforms: st.platforms.map((p) => ({ ...p, x: -(p.x + p.width) })), water: st.water?.map((w) => ({ ...w, x0: -w.x1, x1: -w.x0 })) });
/** out of the water on from x, the way the level goes: a floor whose top he can climb onto from in it (openWater.ts waysOut, the game's own); a wall that stands too high is none */
const outOn = (w: OpenWaterRow, x: number, platforms: readonly Platform[]) => waysOut(w, platforms).some((p) => p.x + p.width > x);
/** clear water he can swim in is a place to come down in, with a way out of it on his way; gray never */
const waterWindow = (A: SwingVine, w: OpenWaterRow, platforms: readonly Platform[]) => pressWindow(A, (c, _t, prevY) => c.vy >= 0 && prevY <= w.y + 14 && c.y >= w.y && c.x > w.x0 + 10 && c.x < w.x1 - 10 && outOn(w, c.x, platforms));
/**
 * a roof leaf's own vine hangs still (roofLeaf.ts): every moment is the same, so what counts is that ONE flight of his, the leaf over him open or not, gets there from a low hold and from
 * a middle one: to the next vine, a floor, or the light its own leaf has let in on the gray, with a floor on past it he can climb out onto
 */
function leafLands(st: Laid, r: RoofLeaf, easy: boolean): boolean {
  const top = r.vine.top + ROOF.sink, low = r.vine.foot + ROOF.sink, rad = r.kind === 'shut' ? 0 : r.light.r * (easy ? LIGHT.easyR : 1), solid = st.platforms.filter((p) => p.type === 'solid' && !p.broken);
  const next = (st.leaves ?? []).filter((q) => q.kind !== 'shut' && q.vine.x > r.vine.x).sort((a, b) => a.vine.x - b.vine.x)[0], w = (st.water ?? []).find((q) => r.light.x > q.x0 && r.light.x < q.x1);
  return [true, false].some((leaf) => {
    const way = letGo(leaf);
    return [low, (top + SWING.minLen + low) / 2].every((y0) => {
      let was = y0;
      for (const q of way) {
        const x = r.vine.x + q.x, y = y0 + q.y;
        if (next && canGrabSwing(x, y, { x: next.vine.x, topY: next.vine.top, bottomY: next.vine.foot, swingAmp: 0 })) return true;
        if (solid.some((p) => was <= p.y + 14 && y >= p.y && x > p.x + 10 && x < p.x + p.width)) return true;
        if (w && was <= w.y + 14 && y >= w.y && x > w.x0 && x < w.x1) return Math.abs(x - r.light.x) < rad && outOn(w, x, st.platforms);
        was = y;
      }
      return false;
    });
  });
}
/** ms of a swing in which letting go of A gets him on, the way the level goes there; undefined: not for this test to say */
function moment(st: Laid, A: Vine, easy: boolean): { to: string; ms: number } | undefined {
  const leaf = st.leaves?.find((q) => Math.abs(q.vine.x - A.x) < 2 && Math.abs(q.vine.top - A.topY) < 2);
  if (leaf) return { to: 'on', ms: leafLands(st, leaf, easy) ? Infinity : 0 };
  if (goes(st, A) < 0) { const back = turned(st), at = st.vines.indexOf(A), m = moment(back, back.vines[at], easy); return m && { ...m, to: `${m.to}, going left` }; }
  const on = st.vines.filter((v) => v.vineType !== 'tree_climb' && !v.kit && v.x > A.x).sort((a, b) => a.x - b.x), B = st.loop || st.flags?.some((f) => f.order !== undefined) ? on.find((v) => isChain(A, v)) : on[0];
  if (B && isChain(A, B)) return { to: `-> ${Math.round(Math.abs(B.x))}`, ms: chainWindow(A, B) };
  const plats = st.platforms.filter((p) => p.x + p.width > A.x + 40 && p.x < A.x + 700 && p.y > A.topY && p.y < A.bottomY + 300 && p.type !== 'bouncy' && p.width > 30);
  const water = (st.water ?? []).filter((w) => w.kind === 'clear' && w.x1 > A.x + 40 && w.x0 < A.x + 700 && w.y > A.topY && w.y < A.bottomY + 300);
  // (nothing at all in reach is no way off, but for a soldiers' hanging line, 4-4's: he leaps from it to a taut rope, engine.ts lineHeld, and ropes are not in this test)
  if (!plats.length && !water.length) return A.line ? undefined : { to: 'to nothing', ms: 0 };
  return { to: 'to a ledge', ms: Math.max(0, ...plats.map((p) => ledgeWindow(A, p)), ...water.map((w) => waterWindow(A, w, st.platforms))) };
}

/** every stage with swinging vines, on its first five rolls, as the engine gives them their swings (three until 12-22: 5-4 going hand-made took its
 *  chains and left 19 of them, under the guard; more rolls, never a lower guard) */
type VineStage = Laid & { id: string; seed: number; vines: Vine[]; platforms: Platform[] };
function vineStages(): VineStage[] {
  const out: VineStage[] = [];
  const configs = [...generateAllLevels().filter((c) => c.objectiveType !== 'boss_lair'), levelConfig(MEECA_STAGE_ID)];
  for (const c of configs) {
    for (const seed of [1, 2, 3, 4, 5]) {
      setLayoutVariant(seed);
      const st = generateStage({ ...c, unlocked: true });
      setLayoutVariant(null);
      if (!st.vines.some((v) => v.vineType !== 'tree_climb')) continue;
      swingSetup(st.vines);
      out.push({ id: c.id, seed, vines: st.vines, platforms: st.platforms, water: st.openWater, leaves: st.roofLeaves, flags: st.checkpoints as Laid['flags'], from: { x: st.spawnX, y: st.spawnY }, to: { x: st.exitTotemX, y: st.exitTotemY } });
    }
  }
  return out;
}

test('self-swing: neighbouring vines never swing into each other, nor into Pokey hanging on either, at any moment', () => {
  let pairs = 0;
  const bad: string[] = [];
  for (const st of vineStages()) {
    const L = st.vines.filter((v) => v.vineType !== 'tree_climb');
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j];
        if (!(a.topY < b.bottomY + 40 && b.topY < a.bottomY + 40) || Math.abs(a.x - b.x) > 1200) continue;
        pairs++;
        // (two vines an author hung close together, side by side or one under the other, both hang still: nothing swings to meet)
        if (vineAmp(a) === 0 && vineAmp(b) === 0) continue;
        if (swingClearance(a, b) < -1e-6) bad.push(`${st.id} roll ${st.seed}: vines at ${Math.round(a.x)} and ${Math.round(b.x)} ${swingClearance(a, b).toFixed(0)} px`);
      }
    }
  }
  assert.ok(pairs > 50, `${pairs} pairs side by side`);
  assert.deepEqual(bad, []);
});

for (const easy of [false, true]) {
  test(`self-swing (${easy ? 'Easy' : 'Normal'}): every jump off a liana, to the next liana or to a ledge, has a window on every swing of at least ${easy ? 300 : 167} ms, at the phases the stage gives the vines`, () => {
    const need = easy ? 300 : 167;
    const bad: string[] = [];
    let chains = 0, ledges = 0;
    try {
      setTimedSwing(easy);
      for (const st of vineStages()) {
        for (const A of st.vines.filter((v) => v.vineType !== 'tree_climb' && !v.kit).sort((a, b) => a.x - b.x)) {
          // (one that hangs past the door is on nobody's way)
          if (goes(st, A) > 0 && A.x > st.to.x + 60 && !(st.flags ?? []).some((f) => f.order !== undefined)) continue;
          const m = moment(st, A, easy);
          if (!m) continue;
          if (m.to.startsWith('->')) chains++; else ledges++;
          if (m.ms < need) bad.push(`${st.id} roll ${st.seed}: liana ${Math.round(A.x)} ${m.to} ${Math.round(m.ms)} ms`);
        }
      }
    } finally {
      setTimedSwing(false);
    }
    assert.ok(chains > 20 && ledges > 20, `checked ${chains} liana-to-liana and ${ledges} liana-to-ledge jumps`);
    assert.deepEqual(bad, []);
  });
}

test('planted: a liana over gray, over nothing, over clear water with no way out, out of reach on either side, or with its only moment on the side nobody goes: RED; clear water with a bank to climb onto, or the way a loop goes: as good as a ledge', () => {
  const A = { id: 1, x: 1000, topY: 200, bottomY: 500, vineType: 'swing_liana', swingAmp: TIMED.amp, swingPhase: 0 } as unknown as Vine, floor = (x: number, y = 640, width = 400) => ({ id: 9, x, y, width, height: 200, type: 'solid' }) as unknown as Platform;
  const row = (kind: 'clear' | 'gray') => ({ kind, x0: 1040, x1: 1700, y: 620, bed: 1000 }) as unknown as OpenWaterRow, ends = { from: { x: 0, y: 600 }, to: { x: 3000, y: 600 } };
  const ms = (st: Partial<Laid>) => moment({ vines: [A], platforms: [], ...ends, ...st }, A, false)?.ms;
  assert.ok(ms({ platforms: [floor(1150)] })! >= 167, 'a ledge to the right');
  const shore = floor(1690, 640), cliff = floor(1690, 300);
  assert.ok(ms({ water: [row('clear')], platforms: [shore] })! >= 167, 'clear water, a bank to climb out on');
  // clear water with no way out: no bank at all, one too high to climb onto, one behind him alone
  assert.equal(ms({ water: [row('clear')] }), 0);
  assert.equal(ms({ water: [row('clear')], platforms: [cliff] }), 0);
  assert.equal(ms({ water: [row('clear')], platforms: [cliff, floor(600, 640, 436)] }), 0);
  // over gray, with the far bank out of reach; and out of reach on either side
  assert.equal(ms({ water: [row('gray')], platforms: [floor(1690)] }), 0);
  assert.equal(ms({ platforms: [floor(1650), floor(0, 640, 300)] }), 0);
  assert.equal(ms({}), 0, 'over nothing');
  // the only moment on the side nobody goes
  const left = floor(450, 640, 400), loop = [{ x: 2000, y: 600, order: 0 }, { x: 300, y: 600, order: 1 }];
  assert.equal(ms({ platforms: [left, floor(1650)] }), 0);
  assert.ok(ms({ platforms: [left, floor(1650)], flags: loop, from: { x: 2400, y: 600 }, to: { x: 100, y: 600 } })! >= 167, 'the way a loop goes');
  assert.equal(ms({ platforms: [floor(1150), floor(0, 640, 330)], flags: loop, from: { x: 2400, y: 600 }, to: { x: 100, y: 600 } }), 0);
  // a roof leaf's vine: its own light on the gray, and a bank on past it; a small light he drops short of and glides past, no bank, or a leaf that stays shut: RED
  const leaf = (x: number, kind = 'light', r = 200) => ({ vine: { x: 1000, top: 200, foot: 500 }, light: { x, r }, kind, vineId: 1, lightId: 'l', last: x, waterY: 700 }) as unknown as RoofLeaf, gray = [{ ...row('gray'), y: 700 }], bank = [floor(1700, 660)];
  assert.equal(ms({ leaves: [leaf(1250)], water: gray, platforms: bank }), Infinity);
  assert.equal(ms({ leaves: [leaf(1390, 'light', 60)], water: gray, platforms: bank }), 0);
  assert.equal(ms({ leaves: [leaf(1250)], water: gray }), 0);
  assert.equal(ms({ leaves: [leaf(1250)], water: gray, platforms: [floor(1700, 300)] }), 0);
  assert.equal(ms({ leaves: [leaf(1250, 'shut')], water: gray, platforms: bank }), 0);
});
