/**
 * THE NEIGHBOURS AND THE HERD (neighbours.ts, pieces/neighboursPiece.ts; ENG-W6HERD), on the real engine and the two toys (6-75, 6-76):
 *   holding    a count runs only while he stands on her; its last second shivers; under, and up again; one with no hold never sinks
 *   carrying   still, there and back, a ride that waits for him and comes back for him; he goes where she goes
 *   the heron, the caiman   up with him and down without; an open mouth is no floor, and costs nothing of its own
 *   the lift   one that comes up under a swimmer takes him up on her back
 *   the herd   sets off at his first step, the gap to the next never changes, two are up ahead; the arch; a miss; the great breath; the yawns
 *   the rows   every bad row throws, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { HERD_TOY, herdRow, herdToyLayout, NEIGHBOURS_TOY, neighboursRow, neighboursToyLayout } from './direct/herdHarness.ts';
import { ARCH_UP, archSpare, BREATH, breathAt, BREATHES, COMING, onto as onto_, HERD, HERD_NEAR, HERD_OVER, HERD_RUNS, HERON, herdPlan, HOLD, leftOf, newBack, NO_JUMP, shiverOf, TWO_BACKS, WAIT_MOST, warnOf, WHO, YAWN, YAWNED, type HerdRow, type NeighbourRow, type Who } from './neighbours.ts';
import { drawArch, drawBeside, drawBreath, drawFar, drawFlight, drawNeighbour, heronHead, neighbourWaterline, type NeighbourLook } from './neighboursArt.ts';
import { HERON_TOP } from './heronTop.ts';
import { NEIGHBOUR_FRAMES } from './neighboursAtlasData.ts';
import type { HerdRun, Neighbour, NeighboursPiece } from './pieces/neighboursPiece.ts';
import { HANG_DROP, HAND_REACH } from './rope.ts';
import { JUMP_RISE } from './physics.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { herdBotStep, HERD_SKILL } from '../../tools/inspect/herdSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const;
const LAY: Record<string, (s: Setting) => DirectLayout> = { [NEIGHBOURS_TOY]: neighboursToyLayout, [HERD_TOY]: herdToyLayout };
function onToy<T>(id: string, fn: () => T, layout = LAY[id]): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
const each = (id: string, fn: (s: Setting) => void) => { for (const s of BOTH) { setDifficulty(s); onToy(id, () => fn(s)); } };
const piece = (r: RealPlay): NeighboursPiece => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'neighbours') as unknown as NeighboursPiece;
const moments = (r: RealPlay): string[] => (r.e as unknown as { moments: string[] }).moments;
const lives = (r: RealPlay): number => (r.e as unknown as { lives: number }).lives;
const run = (r: RealPlay, secs: number, pad: Pad | (() => Pad) = {}, step?: () => boolean | void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(typeof pad === 'function' ? pad() : pad); if (step?.() === true) return i / 30; } return NaN; };
/** (the harness holds him safe unless told: here he can be hurt) */
const fresh = (id: string): RealPlay => { const r = new RealPlay(id, 1); r.safe = false; run(r, 0.2); return r; };
function put(r: RealPlay, x: number, y: number) { const p = r.p; p.x = x; p.y = y; p.vx = p.vy = 0; p.grounded = false; p.swim = undefined; p.hanging = false; p.invincibleTimer = 0; }
const onto = (r: RealPlay, q: Neighbour, dx = 0) => { put(r, q.b.x + dx, q.plat.y - 2); run(r, 0.1); assert.ok(q.b.on, `he stands on the ${q.b.who}`); };
const of = (r: RealPlay, who: Who, k = 0): Neighbour => piece(r).rows.filter((q) => q.row.who === who)[k];

test('a turtle holds him so long, shivers for its last second, goes under and comes up again; the count is his weight and nothing else', () => {
  each(NEIGHBOURS_TOY, (s) => {
    const easy = s === 'easy', r = fresh(NEIGHBOURS_TOY), q = of(r, 'turtle'), hold = 3 * (easy ? HOLD.easy : 1);
    // (nobody on her: she lies there as long as he likes to look)
    put(r, q.b.x - 240, 700);
    run(r, 12, {}, () => { assert.equal(q.b.phase, 'up'); });
    onto(r, q);
    let shiver = NaN;
    const sank = run(r, 8, {}, () => { if (Number.isNaN(shiver) && shiverOf(q.b, easy) > 0) shiver = q.b.stood; return q.b.phase === 'sink'; });
    assert.ok(Math.abs(sank + 0.1 - hold) < 0.12, `${s}: she held him ${sank.toFixed(2)} s, not ${hold}`);
    assert.ok(Math.abs(hold - shiver - warnOf(easy)) < 0.08 && warnOf(easy) >= 1, `${s}: she shivered from ${shiver.toFixed(2)} s`);
    // (she takes him down with her, then up again soon enough)
    const down = run(r, 4, {}, () => q.b.phase === 'under'), back = run(r, 4, {}, () => q.b.phase === 'up');
    assert.ok(down < HOLD.sink + 0.1 && down + back < WAIT_MOST - 2, `${s}: under and up again in ${(down + back).toFixed(1)} s`);
    assert.equal(r.p.hp, r.p.maxHp, 'over clear water it costs nothing');
    // stepped off in time, the count runs back
    const t = of(r, 'turtle', 1);
    onto(r, t); run(r, 1); put(r, t.b.x + 260, 600); const n = t.b.stood; run(r, 0.6);
    assert.ok(t.b.stood < n - 0.4 && t.b.phase === 'up', 'left in time, she is whole again');
  });
});

test('one with no hold never sinks under him, and every hold is longer on Easy', () => {
  each(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), q = of(r, 'manatee');
    onto(r, q);
    run(r, 25, {}, () => { assert.ok(q.b.phase === 'up' && r.p.grounded); });
  });
  assert.ok(HOLD.easy > 1 && HERD.easyGap < HERD.gap && warnOf(true) > warnOf(false));
});

test('there and back: he goes where she goes, never out of his reach longer than he should wait', () => {
  each(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), q = of(r, 'calf'), a = q.row.x, b = q.row.to!;
    onto(r, q);
    const dx = r.p.x - q.b.x;
    let lo = Infinity, hi = -Infinity, away = 0, most = 0;
    run(r, 14, {}, () => { lo = Math.min(lo, q.b.x); hi = Math.max(hi, q.b.x); assert.ok(Math.abs(r.p.x - q.b.x - dx) < 1.5 && r.p.grounded, 'he slips on her back'); away = q.b.x > a + 30 ? away + 1 / 30 : 0; most = Math.max(most, away); });
    assert.ok(lo < a + 2 && hi > b - 2, `she went from ${Math.round(lo)} to ${Math.round(hi)}`);
    assert.ok(most < WAIT_MOST + 0.6, `gone ${most.toFixed(1)} s`);
  });
});

test('a ride: she waits for him, carries him, waits with him there; and comes back for him when he has left', () => {
  each(HERD_TOY, (s) => {
    const r = fresh(HERD_TOY), q = of(r, 'manatee');
    put(r, q.row.x - 260, 700);
    run(r, 5);
    assert.equal(q.b.x, q.row.x, 'she does not go without him');
    onto(r, q);
    const dx = r.p.x - q.b.x, there = run(r, 12, {}, () => { assert.ok(Math.abs(r.p.x - q.b.x - dx) < 1.5); return q.s >= 1; });
    assert.ok(there > 0 && Math.abs(q.b.x - q.row.to!) < 1, `${s}: there after ${there} s`);
    run(r, 8, {}, () => { assert.ok(q.b.phase === 'up' && q.s === 1, 'she waits there with him'); });
    put(r, q.row.to! + 220, 700);
    const back = run(r, 9, {}, () => q.b.phase === 'up' && q.s === 0);
    assert.ok(back < WAIT_MOST, `${s}: back for him in ${back.toFixed(1)} s`);
  });
});

test('the heron: his head is low; it goes up with him on it, as high as it says; and comes down when he has left', () => {
  each(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), q = of(r, 'heron');
    put(r, q.b.x - 200, 700); run(r, 4);
    assert.ok(q.b.up === WHO.heron.up, 'nobody on it: low');
    onto(r, q);
    const up = run(r, 4, {}, () => { assert.ok(r.p.grounded && Math.abs(r.p.y - q.plat.y) < 1.5, 'he rides it up'); return q.lift === 1; });
    assert.ok(up > HERON.after && up < 2.2 && Math.abs(q.b.up - WHO.heron.high!) < 1, `up in ${up.toFixed(1)} s`);
    run(r, 10, {}, () => { assert.equal(q.lift, 1, 'it stays up while he is there'); });
    put(r, q.b.x - 300, 600);
    assert.ok(run(r, 5, {}, () => q.lift === 0) < 3, 'and down again for him');
  });
});

test('the heron\'s floor is its painted head: walked from end to end, low, half way and up, calm and yawning, his feet are on the paint and never past it; nothing is measured by hand', () => {
  assert.equal(createHash('sha256').update(readFileSync(new URL('../assets/w6/neighbours.webp', import.meta.url))).digest('hex').slice(0, 16), HERON_TOP.sheet, 'the sheet changed: python3 tools/art/neighbours/headTop.py');
  /** the paint's top under x, off the picture where it is drawn; NaN: no paint there */
  const paint = (q: Neighbour, wide: boolean, x: number): number => {
    const h = heronHead(q.b), t = HERON_TOP[wide ? 'wide' : 'calm'], u = (((x - h.x) * h.f) / h.k - t.x0) / HERON_TOP.step, i = Math.floor(u);
    return i >= 0 && i + 1 < t.y.length ? h.y + (t.y[i] + (t.y[i + 1] - t.y[i]) * (u - i)) * h.k : NaN;
  };
  each(NEIGHBOURS_TOY, (s) => {
    for (const wide of [false, true]) for (const lift of [0, 0.35, 0.7, 1]) {
      const r = fresh(NEIGHBOURS_TOY), q = of(r, 'heron'), xs: number[] = [];
      const hold = () => { q.lift = lift; q.wait = 0; q.b.yawn = wide ? YAWN.lasts / 2 : NaN; };
      // (its neck where it is wanted first, then he on it)
      put(r, q.b.x - 200, 600); hold(); r.frame({}); put(r, q.b.x + q.b.face * -8, q.b.y - q.b.up - 6); for (let i = 0; i < 6; i++) { hold(); r.frame({}); }
      assert.ok(q.b.on);
      for (const pad of [{ left: true }, { right: true }] as Pad[]) for (let i = 0; i < 60; i++) {
        hold(); r.frame(i % 3 ? {} : pad); if (!r.p.grounded || !q.b.on) { hold(); put(r, q.b.x + q.b.face * -8, q.b.y - q.b.up - 6); for (let k = 0; k < 8; k++) { hold(); r.frame({}); } break; }
        hold(); r.frame({}); const top = paint(q, wide, r.p.x); xs.push(r.p.x - q.b.x);
        assert.ok(Math.abs(r.p.y - top) < 2, `${s}, ${wide ? 'yawning' : 'calm'}, lift ${lift}, ${Math.round(r.p.x - q.b.x)} px off its middle: his feet at ${r.p.y.toFixed(1)}, the paint at ${top.toFixed(1)}`);
      }
      assert.ok(Math.max(...xs) - Math.min(...xs) > 70, `${s}: he walked ${Math.round(Math.min(...xs))} to ${Math.round(Math.max(...xs))}`);
    }
  });
});

test('a yawning caiman: its eyes first, then wide; that end is no floor then; in its mouth he is spat out and pays nothing for it; on it as it opens he slides back', () => {
  each(NEIGHBOURS_TOY, (s) => {
    const tell = s === 'easy' ? 1.5 : 1;
    {
      const r = fresh(NEIGHBOURS_TOY), q = of(r, 'caiman');
      put(r, q.b.x - 600, 700); run(r, 2);
      assert.ok(q.gape === 0 && !q.head!.broken, 'far off, it sleeps with its mouth shut');
      put(r, q.head!.x - 150, 600);
      let from = NaN, t = 0;
      run(r, 4, {}, () => { t += 1 / 30; if (Number.isNaN(from) && q.gapeT >= 0) from = t; return !!q.head!.broken; });
      assert.ok(t - from >= tell, `${s}: ${(t - from).toFixed(2)} s of warning`);
      run(r, 3);
      assert.ok(q.gape > 0.99 && q.head!.broken && !q.plat.broken, 'wide, and it stays wide; its back is a floor as ever');
      const hp = r.p.hp, n = lives(r);
      put(r, q.head!.x + 40, q.head!.y - 60); r.p.vy = 100;
      const out = run(r, 1, {}, () => r.p.vy < -100);
      assert.ok(out < 0.6 && r.p.vx * q.b.face > 0, 'ptoo');
      run(r, 1.5);
      assert.ok(r.p.hp === hp && lives(r) === n, 'nothing lost');
    }
    {
      const r = fresh(NEIGHBOURS_TOY), q = of(r, 'caiman', 2);
      onto(r, q); run(r, 0.3);
      put(r, q.head!.x + 40, q.head!.y - 2); run(r, 0.1);
      assert.ok(r.p.grounded, 'shut, its mouth is a floor');
      run(r, 4);
      assert.ok(q.gape === 1 && r.p.grounded && Math.abs(r.p.x - q.b.x) < q.b.w / 2 + 14, `he stands on its back again, at ${Math.round(r.p.x - q.b.x)} of it`);
    }
  });
});

test('one that comes up under a swimmer takes him up on her back; a swimmer climbs out onto one by swimming at her', () => {
  each(HERD_TOY, () => {
    const r = fresh(HERD_TOY), q = of(r, 'manatee');
    onto(r, q); run(r, 2.5);
    // (off her, in the water over her own place: she comes home)
    put(r, q.row.x + 12, q.b.y + 40);
    run(r, 0.5);
    assert.ok(r.p.swim, 'he swims');
    let jump = 0, y = r.p.y;
    const t = run(r, 6, {}, () => { jump = Math.max(jump, Math.abs(r.p.y - y)); y = r.p.y; return q.b.on; });
    assert.ok(t < WAIT_MOST && r.p.grounded && !r.p.swim, `on her back after ${t.toFixed(1)} s`);
    assert.ok(jump < 12, `lifted, never snapped (${jump.toFixed(1)} px in a frame)`);
    // (from her far side, in the water: on this side 200 px off her is the bank's earth)
    put(r, q.b.x + 200, q.b.y + 40); run(r, 0.3);
    assert.ok(r.p.swim, 'he swims, off her');
    assert.ok(run(r, 3, { left: true }, () => r.p.grounded && r.p.y < q.b.y) < 3, 'he climbs out onto her');
  });
});

// ───────────── the herd
const herdOf = (r: RealPlay, k = 1): HerdRun => piece(r).herds[k];
/** he hops from back to back: `rest` s on each; at the arch up, and down when one waits (or `drop` on whoever comes by); on her back he waits for the breath */
const ringsBy = (r: RealPlay): ReadonlyArray<{ x: number; phase: string }> => ((r.e as unknown as { pieces: Array<{ kind: string; now?: ReadonlyArray<{ x: number; phase: string }> }> }).pieces.find((q) => q.kind === 'rings')?.now ?? []);
function pilot(r: RealPlay, h: HerdRun, rest: number, o: { drop?: 'first' } = {}): () => Pad {
  let stood = 0, press = 0, over = false;
  return () => {
    const p = r.p, n = h.now(), l = h.lines[h.line].b, last = h.started && h.cur === l.length - 1, jump = (pad: Pad): Pad => { press = 8; stood = 0; return { ...pad, press: true, jump: true }; };
    if (h.over) return {};
    if (press > 0) press--;
    if (h.air >= 0 && !p.grounded) return { jump: true, press: p.jumpsLeft > 0 && p.vy > -260 && !p.isDoubleJumping, right: p.y < h.h.y - 215 && p.x < h.h.plan.x1 + 40 };
    if (p.hanging) {
      const under = (b: { x: number; phase: string; w: number }) => b.phase === 'up' && Math.abs(b.x - p.x) < b.w / 2 - 20;
      return h.passing && (o.drop === 'first' ? l.some(under) : under(l[0]) && Math.abs(l[0].v) < 20) ? { down: true } : {};
    }
    if (p.grounded) {
      stood += 1 / 30;
      // (what is under his feet this moment: the herd counts him on it a step later)
      const q = r.platforms.find((z) => z.id === r.standingOn), lip = q ? q.x + q.width : h.h.row.x;
      if (n.here && !n.here.on) return { right: true };
      if (last && h.h.plan.arches[h.line]) return p.x > h.h.plan.arches[h.line].x0 + 20 && stood > 0.2 ? jump({}) : {};
      if (last && (h.h.row.breath !== undefined || h.s < h.by - 4)) return {};
      over = false;
      // (a tired one, too far gone for him: over her; and off anybody who warns him, at once)
      if (n.next && n.next === h.tiring && n.past?.phase === 'up' && (n.next.phase !== 'up' || leftOf(n.next) < 1.1)) { if (p.x < lip - 24) return { right: true }; over = true; return jump({ right: true }); }
      if (n.here && shiverOf(n.here, h.easy) > 0.1) stood = Math.max(stood, rest);
      // (a person sees that nobody is there yet)
      if (n.next && n.next.phase !== 'up') return p.x > lip - 44 ? {} : { right: true };
      // (nor does he hop into what the rings foretell)
      if (n.next && ringsBy(r).some((q) => q.phase !== 'quiet' && q.x > lip - 10 && q.x < n.next!.x)) return p.x > lip - 44 ? {} : { right: true };
      return stood < rest ? {} : p.x > lip - 24 ? jump({ right: true }) : { right: true };
    }
    if (over && p.vy > -60 && p.jumpsLeft > 0 && !p.isDoubleJumping) return { right: true, press: true, jump: true };
    const tx = over && n.past ? n.past.x : n.next ? n.next.x : h.h.plan.x1 + 60;
    return { jump: press > 0 || (over && p.vy < 0), right: p.x < tx - 10 };
  };
}
const gapOf = (a: { x: number; w: number }, b: { x: number; w: number }) => b.x - a.x - (a.w + b.w) / 2;

test('the herd waits for him, and sets off at his first step; the gap to the next never changes, and two are always up ahead', () => {
  for (const s of BOTH) { setDifficulty(s); onToy(HERD_TOY, () => {
    const T = herdRow(s, true), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 80, 760); run(r, 8);
    assert.ok(!h.started && h.s === 0 && h.lines[0].b[0].phase === 'up' && h.lines[0].b[1].phase === 'up', 'she lies there till he comes, and the next with her');
    const go = pilot(r, h, 1.3);
    let steps = 0;
    run(r, 60, go, () => {
      const l = h.lines[h.line].b;
      if (h.started && !h.passing && !h.over && h.cur >= 0) {
        for (let i = 1; i < l.length; i++) assert.ok(Math.abs(gapOf(l[i - 1], l[i]) - T.plan.gap) < 0.5, `the gap before back ${i + 1} of line ${h.line + 1} is ${gapOf(l[i - 1], l[i]).toFixed(1)}`);
        if (l[h.cur].on && l[h.cur].stood > 0.95) for (const n of [1, 2]) if (l[h.cur + n]) { steps++; assert.ok(l[h.cur + n].phase === 'up', `the ${n === 1 ? 'next' : 'one after'} is ${l[h.cur + n].phase} (line ${h.line + 1}, back ${h.cur + 1})`); }
      }
      return h.over;
    });
    assert.ok(h.over && steps > 20 && r.p.x > T.plan.x1, `over, at ${Math.round(r.p.x)}`);
    assert.ok(moments(r).includes(HERD_RUNS) && moments(r).includes(HERD_OVER) && moments(r).includes(BREATHES));
    assert.equal(r.p.hp, r.p.maxHp);
  }, (q) => herdToyLayout(q, true)); }
});
test('standing still she strolls on with him and the bank comes nearer; four seconds, and the last of a line only counts once she is there', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(HERD_TOY, () => {
      const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r), first = h.lines[0].b[0], hold = HERD.hold * (s === 'easy' ? HOLD.easy : 1);
      put(r, first.x, h.h.y - first.up - 3); run(r, 0.1);
      const x = r.p.x, sank = run(r, 9, {}, () => first.phase === 'sink');
      assert.ok(Math.abs(sank + 0.1 - hold) < 0.15, `${s}: held ${sank.toFixed(2)} s`);
      assert.ok(first.x - T.plan.lines[0].at[0] > 100 && r.p.x - x > 100, `${s}: carried ${Math.round(r.p.x - x)} px`);
      // the last of the line, stepped on at once: she carries him to the arch first, however far it is
      const q = fresh(HERD_TOY), g = herdOf(q), l = g.lines[0].b, end = l[l.length - 1];
      put(q, T.h0 - 100, 766);
      run(q, 20, pilot(q, g, 0.1), () => end.on || g.passing);
      if (!end.on) return; // (caught the arch on the way: nothing to count)
      const there = run(q, 8, {}, () => g.s >= g.by - 2);
      assert.ok(there < WAIT_MOST && end.stood < 0.15, `${s}: there in ${there.toFixed(1)} s, counted ${end.stood.toFixed(2)}`);
      const gone = run(q, 9, {}, () => end.phase === 'sink');
      assert.ok(Math.abs(gone - hold) < 0.2, `${s}: then ${gone.toFixed(2)} s`);
    });
  }
});

test('he may run flat out over the backs, or take his time: both ways over', () => {
  for (const s of BOTH) { setDifficulty(s); onToy(HERD_TOY, () => {
    for (const rest of [0, 0.3, 1.2, 2.2]) {
      const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
      put(r, T.h0 - 200, 766);
      const t = run(r, 60, pilot(r, h, rest), () => h.over);
      assert.ok(t > 0 && r.p.hp === r.p.maxHp, `${s}, ${rest} s on each: ${h.over ? 'over' : `not over, at ${Math.round(r.p.x)}, line ${h.line + 1}, back ${h.cur + 1}`}, hearts ${r.p.hp}`);
    }
  }); }
});

test('the arch: a hop off a back reaches it; he hangs as long as he likes, wherever on it, and one waits under him; he may drop on the first that goes by', () => {
  assert.ok(archSpare(JUMP_RISE) > 20 && ARCH_UP - HANG_DROP - WHO.manatee.up > 40 && HAND_REACH > 0, 'in reach, and his feet clear of whoever goes by');
  for (const s of BOTH) { setDifficulty(s); onToy(HERD_TOY, () => {
    const T = herdRow(s), a = T.plan.arches[0];
    for (const at of [a.x0 + 4, a.mid, a.x1 - 4]) {
      const r = fresh(HERD_TOY), h = herdOf(r);
      put(r, h.lines[0].b[0].x, h.h.y - 30); run(r, 0.1);
      put(r, at, h.h.y - ARCH_UP + HAND_REACH + 8); r.p.vy = -20; run(r, 0.1);
      assert.ok(r.p.hanging, 'he hangs');
      const by = new Set<number>();
      const came = run(r, 8, {}, () => { h.lines[1].b.forEach((b, i) => { if (b.phase === 'up' && Math.abs(b.x - r.p.x) < 20) by.add(i); }); const d = h.lines[1].b[0]; return d.phase === 'up' && Math.abs(d.x - r.p.x) < 30 && Math.abs(d.v) < 25; });
      assert.ok(came < WAIT_MOST && by.has(1) && by.has(2), `${s}: one waits under him after ${came.toFixed(1)} s, ${by.size - 1} went by`);
      run(r, 20, {}, () => { assert.ok(r.p.hanging && h.lines[1].b[0].phase === 'up' && Math.abs(h.lines[1].b[0].x - r.p.x) < 30, 'and waits, and waits'); });
      // (creeping to the arch's end he holds on: there is nothing under it to walk off onto)
      run(r, 4, { right: true });
      assert.ok(r.p.hanging, 'he does not fall off its end');
      run(r, 1.5);
      const go = pilot(r, h, 0.4), t = run(r, 40, go, () => h.over);
      assert.ok(t > 0 && r.p.hp === r.p.maxHp, `${s}: from there over the rest`);
      assert.ok(Math.abs(h.breather.x + h.breather.w / 2 + T.plan.gap - T.plan.x1) < 3, 'and the last one stops at the bank');
    }
    const r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 100, 766);
    assert.ok(run(r, 60, pilot(r, h, 0.4, { drop: 'first' }), () => h.over) > 0 && r.p.hp === r.p.maxHp, `${s}: dropped on the first`);
    assert.ok(Math.abs(h.breather.x + h.breather.w / 2 + T.plan.gap - T.plan.x1) < 3, 'and there too the last one stops at the bank');
  }); }
});

test('a miss: the gray costs what it costs, he is back on the bank (never on a back), and so is the herd, soon', () => {
  for (const s of BOTH) { setDifficulty(s); onToy(HERD_TOY, () => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r), n = lives(r);
    put(r, T.h0 - 100, 766);
    run(r, 9, pilot(r, h, 0.3), () => h.cur === 2 && h.lines[0].b[2].on);
    run(r, 3, { right: true }, () => { if (r.p.y > h.h.y + 10) return true; });
    run(r, 1.2);
    assert.ok(r.p.x < T.h0 && r.p.grounded && lives(r) === n, `${s}: back at ${Math.round(r.p.x)}, the bank ends at ${T.h0}`);
    assert.equal(r.p.hp, r.p.maxHp - (s === 'easy' ? 0 : 1));
    const t = run(r, 6, {}, () => !h.started && h.lines[0].b[0].phase === 'up' && h.lines[0].b[1].phase === 'up' && h.s === 0);
    assert.ok(t < 3, `${s}: the herd is back after ${t.toFixed(1)} s`);
    assert.ok(h.lines[0].b.every((b, i) => Math.abs(b.x - T.plan.lines[0].at[i]) < 0.5) && h.line === 0);
    assert.ok(run(r, 60, pilot(r, h, 0.4), () => h.over) > 0, 'and he can go again');
  }); }
});

test('the great breath: slowly in before it comes, then it lifts his open leaf over the bank; with no leaf he is set down on her again; she never sinks', () => {
  for (const easy of [false, true]) {
    assert.equal(breathAt(NaN, easy).phase, 'still');
    let t = 0; while (breathAt(t, easy).phase !== 'in') t += 0.01;
    const t0 = t; while (breathAt(t, easy).phase === 'in') t += 0.01;
    assert.ok(t - t0 >= 2, `the first: ${(t - t0).toFixed(2)} s in`);
    while (breathAt(t, easy).phase !== 'in') t += 0.01;
    const t1 = t; while (breathAt(t, easy).phase === 'in') t += 0.01;
    assert.ok(t - t1 >= (easy ? 1.39 : 0.98), `then ${(t - t1).toFixed(2)} s`);
    assert.ok(BREATH.after + (easy ? BREATH.easyIn : BREATH.in) + BREATH.rest + (easy ? BREATH.easyOut : BREATH.out) < WAIT_MOST + 0.75, 'and soon again');
  }
  for (const s of BOTH) { setDifficulty(s); onToy(HERD_TOY, () => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 100, 766);
    const go = pilot(r, h, 0.3);
    run(r, 40, go, () => h.air > 0.2);
    // (thumb off the glass through two whole breaths: up a little, and down on her back)
    let low = Infinity;
    run(r, 13, {}, () => { low = Math.min(low, r.p.y); assert.ok(h.breather.phase === 'up' && r.p.y <= h.h.y, 'she is there for him'); });
    assert.ok(low < h.h.y - 90 && low > h.h.y - 200 && r.p.hp === r.p.maxHp, `${s}: tossed ${Math.round(h.h.y - low)} px`);
    // (a leaf shut too soon, out over her nose: still on her)
    put(r, h.breather.x + h.breather.w / 2 + 50, h.h.y - 160);
    assert.ok(run(r, 2, {}, () => h.breather.on) < 1.2, 'her head is a floor too');
    assert.ok(run(r, 15, go, () => h.over) > 0 && r.p.y < h.h.y - 150, `${s}: up on the high bank`);
  }); }
});

test('no two jumps from her back reach a bank she should lift him to, whenever the second is pressed: flown, at the lowest bank a row may have', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    const g = s === 'easy' ? 58 : 70, W = WHO.manatee.w, x0 = 760 + g + W / 2, x = x0 + W + g, edge = x + W / 2 + g, bank = 784 - WHO.manatee.up - NO_JUMP;
    const L = (y: number): DirectLayout => ({ width: 3400, height: 1400, spawn: { x: 170, floor: 770 }, exit: { x: 3100, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3400, floors: [{ x0: 0, x1: 760, y: 770 }, { x0: 760, x1: edge, y: 1044 }, { x0: edge, x1: 1900, y }, { x0: 1900, x1: 3400, y: 770 }], water: [{ kind: 'gray', x0: 760, x1: edge, y: 784, bed: 1044 }], neighbours: [{ who: 'manatee', x: x0 }, { who: 'manatee', x, breath: 312 }] }] });
    assert.throws(() => onToy(HERD_TOY, () => fresh(HERD_TOY), () => L(bank + 1)), /two jumps reach that bank/);
    onToy(HERD_TOY, () => {
      const r = fresh(HERD_TOY), b = piece(r).rows[1].b;
      let best = Infinity;
      for (let k = 6; k < 26; k += 1) for (const off of [30, 10]) {
        put(r, b.x - 60, b.y - b.up - 2);
        let j = -1;
        run(r, 2.5, () => {
          const pad: Pad = { right: true };
          if (j < 0 && r.p.grounded && r.p.x > b.x + b.w / 2 - 12 - off) { j = 0; pad.press = pad.jump = true; } else if (j >= 0) { j++; pad.jump = j !== k - 1; if (j === k) pad.press = true; }
          return pad;
        }, () => { best = Math.min(best, r.p.y); return r.p.grounded && r.p.x > edge - 20; });
        assert.ok(!(r.p.grounded && r.p.y < bank + 8), `${s}: up on the bank with the second press ${k} frames in`);
      }
      assert.ok(best < bank + 60, `${s}: they were real jumps, ${Math.round(best - bank)} px short`);
    }, () => L(bank));
  }
});

test('the yawn: he stands still, he yawns, and it goes along them left to right, the calf last; never while one is counting under him', () => {
  each(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), w = piece(r), q = of(r, 'manatee');
    onto(r, q);
    const order: Array<[number, number]> = [];
    run(r, 9, {}, () => { for (const n of w.rows) if (n.b.yawn >= 0 && n.b.yawn < 0.05) order.push([n.b.x, r.t]); });
    assert.ok(order.length >= 3 && moments(r).includes(YAWNED), `${order.length} yawned`);
    const firsts = order.filter(([x], i) => order.findIndex(([z]) => z === x) === i).map(([x]) => x);
    assert.deepEqual(firsts, [...firsts].sort((a, b) => a - b), 'left to right');
    const t = fresh(NEIGHBOURS_TOY), u = of(t, 'turtle');
    onto(t, u);
    run(t, 2.6, {}, () => { assert.ok(piece(t).rows.every((n) => Number.isNaN(n.b.yawn)), 'not on a back that is counting'); });
  });
  each(HERD_TOY, (s) => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 100, 766);
    run(r, 60, pilot(r, h, 0.3), () => h.over);
    const at = h.bye.map(() => NaN);
    let c = 0;
    run(r, 10, {}, () => { c++; h.bye.forEach((b, i) => { if (Number.isNaN(at[i]) && b.yawn >= 0) at[i] = c; }); });
    const calf = h.bye.findIndex((b) => b.who === 'calf'), five = at.filter((_, i) => i !== calf);
    assert.ok(five.length === 5 && five.every((t, i) => !i || t > five[i - 1]), `five, left to right: ${at.join(', ')}`);
    // (the lead, 12-23: the first a second after he lands, all five inside about five; then a beat of nothing, and the calf)
    assert.ok(five[0] >= 27 && five[0] <= 36 && five[4] + YAWN.lasts * 30 <= 150 && at[calf] - five[4] > 2.5 * (five[4] - five[3]) && at[calf] + YAWN.lasts * 30 <= 186, `when: ${at.map((t) => (t / 30).toFixed(1)).join(', ')} s`);
  });
});

test('they are heard before he steps on: the water trembles and the birds go up as he nears the bank; the far herd strolls when his does and stands when he hangs', () => {
  each(HERD_TOY, (s) => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - COMING.near - 60, 766); run(r, 0.5);
    assert.ok(Number.isNaN(h.coming) && Number.isNaN(h.birds) && !moments(r).includes(HERD_NEAR), 'not from afar');
    run(r, 2, { right: true }, () => h.coming >= 0);
    assert.ok(moments(r).includes(HERD_NEAR) && !h.started && h.birds >= 0 && r.p.x < T.h0 - 200, `${s}: near, and nobody ridden yet`);
    let strolled = 0, hung = 0;
    const go = pilot(r, h, 0.3);
    let was = h.roam;
    run(r, 60, go, () => { const d = h.roam - was; was = h.roam; if (h.passing) { hung++; assert.equal(d, 0, 'he hangs: they stand'); } else if (h.v > 20 && h.started) { strolled++; assert.ok(d > 0); } return h.over; });
    assert.ok(strolled > 100 && hung > 20 && moments(r).includes(onto_('manatee')) && moments(r).includes(onto_('arch')) && moments(r).includes(onto_('calf')), 'what he has done is told, for the teaching lines');
  });
  each(NEIGHBOURS_TOY, () => { const r = fresh(NEIGHBOURS_TOY); assert.ok(!moments(r).includes(onto_('turtle'))); onto(r, of(r, 'turtle')); assert.ok(moments(r).includes(onto_('turtle')) && !moments(r).includes(onto_('heron'))); });
});

test('a back of a line with a way of its own: one dives early, the next comes up late and still in time, one lies a long leap off; and a practice herd keeps quiet', () => {
  each(HERD_TOY, (s) => {
    const easy = s === 'easy', T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r), [, , t, m] = h.lines[0].b, two = T.plan.lines[1];
    assert.ok(Math.abs(t.hold - 2.8 * (easy ? HOLD.easy : 1)) < 1e-9, 'the turtle: her own time');
    assert.equal(Math.round(two.at[1] - two.at[0] - (WHO.manatee.w + WHO.calf.w) / 2), easy ? T.plan.gap : 130, 'the calf: her own water, and none on Easy');
    put(r, T.h0 - 100, 766);
    const go = pilot(r, h, 0.3);
    run(r, 40, go, () => h.cur === 2);
    // (he stands there: when is the next one up, and how long has he then)
    let up = NaN, c = 0;
    const gone = run(r, 8, {}, () => { c++; if (Number.isNaN(up) && m.phase === 'up') up = c / 30; return t.phase === 'sink'; });
    if (easy) assert.ok(Number.isNaN(up) ? m.phase === 'up' : up < 0.8, 'Easy: never late'); else assert.ok(up > 1.6 && up < 1.8, `up ${up.toFixed(2)} s after he stepped on her`);
    assert.ok(gone - (up || 0) >= 1, `${s}: and ${(gone - up).toFixed(2)} s to see it and go`);
    // (the practice herd before it: nobody is told of a herd)
    const q = fresh(HERD_TOY), w = piece(q).herds[0];
    put(q, T.l0 - 100, 766);
    run(q, 40, pilot(q, w, 0.3), () => w.over);
    assert.ok(w.over && Number.isNaN(w.birds) && Number.isNaN(w.coming) && !moments(q).some((n) => n.startsWith('herd:')), `quiet: ${moments(q).join(' ')}`);
  });
});

test('over clear water nothing sets him back: he swims out onto the bank he came from, and the herd is there as he first met it', () => {
  each(HERD_TOY, (s) => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = piece(r).herds[0], first = h.lines[0].b[0];
    put(r, T.l0 - 100, 766);
    run(r, 40, pilot(r, h, 0.5), () => h.started && h.s > 120);
    assert.ok(h.started && h.s > 120, 'well on his way');
    // (off her, and out again on the near bank)
    put(r, T.l0 - 120, 766); run(r, 0.3);
    const ready = run(r, WAIT_MOST, {}, () => !h.started && h.s === 0 && h.cur === -1 && first.phase === 'up' && Math.abs(first.x - T.lp.lines[0].at[0]) < 0.5);
    assert.ok(ready >= 0 && ready < 3, `${s}: there again after ${ready.toFixed(1)} s`);
    run(r, 60, pilot(r, h, 0.5), () => h.over);
    assert.ok(h.over, `${s}: and over, the second time`);
  });
});

test('a hop is as wide as it looks: while he is in the air the line all but stops, and it strolls on with him', () => {
  each(HERD_TOY, (s) => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 100, 766);
    const go = pilot(r, h, 0.6);
    let at = NaN, air = 0, hops = 0;
    run(r, 60, go, () => {
      if (h.passing || h.over || r.p.hanging || h.air >= 0 || h.cur === h.lines[h.line].b.length - 1) { at = NaN; return h.over; }
      if (r.p.grounded || !h.started) { if (air > 0.35 && at === at) { hops++; assert.ok(h.s - at < 20, `${s}: it swam on ${Math.round(h.s - at)} px under his hop`); } at = h.started ? h.s : NaN; air = 0; } else air += 1 / 30;
      return false;
    });
    assert.ok(h.over && hops >= 3, `${s}: ${hops} hops`);
  });
});

test('the otter past the calf: he may wait at her very lip and it never has him, and in her last second nothing new rises: the gap is his', () => {
  each(HERD_TOY, (s) => {
    const T = herdRow(s), r = fresh(HERD_TOY), h = herdOf(r);
    put(r, T.h0 - 100, 766);
    run(r, 60, pilot(r, h, 0.3), () => h.line === 1 && !h.passing && h.cur === 1);
    const [, c, m] = h.lines[1].b;
    assert.equal(c.who, 'calf');
    let rang = 0, up = 0, late = 0;
    run(r, 6, () => ({ right: r.p.grounded && c.x + c.w / 2 - r.p.x > 6 }), () => {
      if (c.phase !== 'up') return true;
      for (const q of ringsBy(r)) { if (q.phase === 'rings') { rang++; if (shiverOf(c, s === 'easy') > 0.05) late++; } else if (q.phase !== 'quiet') up++; }
      return false;
    });
    // (Easy's beat is longer: this once her last second calls it off before it is up)
    assert.ok(rang > 5 && (up > 0 || s === 'easy'), `${s}: it rang ${rang} and was up ${up}`);
    assert.equal(late, 0, `${s}: rings in her last second`);
    assert.equal(r.p.hp, r.p.maxHp, `${s}: it had him where he stood`);
    assert.ok(m.x > c.x);
  });
});

test('a tired one is a choice: quick, on her and off, or two jumps over her; dawdle and she is gone, and the leap still takes him over', () => {
  each(HERD_TOY, (s) => {
    const easy = s === 'easy', T = herdRow(s);
    // (on the big back: how long is she up, with nobody on her)
    const r = fresh(HERD_TOY), h = herdOf(r), [, c, past] = h.lines[0].b;
    put(r, T.h0 - 100, 766); run(r, 20, pilot(r, h, 0.1), () => h.cur === 0);
    const gone = run(r, 5, {}, () => c.phase !== 'up');
    if (easy) { assert.ok(Number.isNaN(gone), 'Easy: nobody is tired'); return; }
    assert.ok(Math.abs(gone - 2.4) < 0.12, `she had ${gone.toFixed(2)} s`);
    // quick: at once onto her, and at once off
    const q = fresh(HERD_TOY), g = herdOf(q);
    put(q, T.h0 - 100, 766); run(q, 20, pilot(q, g, 0.35), () => g.cur === 2);
    assert.ok(g.cur === 2 && q.p.hp === q.p.maxHp && q.p.grounded, 'on her and off');
    // over: he waits till she has gone, then two jumps from the lip
    const o = fresh(HERD_TOY), k = herdOf(o), [m0, c0, p0] = k.lines[0].b;
    put(o, T.h0 - 100, 766); run(o, 20, pilot(o, k, 0.1), () => k.cur === 0);
    run(o, 5, {}, () => c0.phase === 'under');
    assert.ok(m0.phase === 'up' && p0.phase === 'up', 'the one under him and the one past her hold');
    let jumps = 0;
    run(o, 4, () => {
      const at = o.p, lip = m0.x + m0.w / 2;
      if (at.grounded && !jumps) { if (at.x < lip - 22) return { right: true }; jumps = 1; return { right: true, press: true, jump: true }; }
      if (jumps === 1 && !at.grounded && at.vy > -60) { jumps = 2; return { right: true, press: true, jump: true }; }
      return { right: at.x < p0.x - 10, jump: at.vy < 0 };
    }, () => p0.on);
    assert.ok(p0.on && o.p.hp === o.p.maxHp, `over the water she left: at ${Math.round(o.p.x)}, the next at ${Math.round(p0.x)}`);
    assert.ok(past.w > 0);
  });
});

test('the calf of a herd holds him a little shorter than the rest, and warns as long; other pieces may ask where she is', () => {
  each(HERD_TOY, (s) => {
    const easy = s === 'easy', r = fresh(HERD_TOY), h = herdOf(r), all = h.lines.flatMap((l) => l.b);
    for (const b of all) if (b !== h.breather) assert.ok(Math.abs(b.hold - (b.who === 'calf' ? 3 : b.who === 'turtle' ? 2.8 : 4) * (easy ? HOLD.easy : 1)) < 1e-9, `${s} ${b.who} ${b.hold}`);
    const T = herdRow(s), w = piece(r); put(r, T.h0 - 100, 766);
    let seen = 0;
    run(r, 60, pilot(r, h, 0.3), () => { const x = w.gapAt(1), l = h.lines[1].b; if (x !== null) { seen++; assert.ok(x > l[1].x + l[1].w / 2 && x < l[2].x - l[2].w / 2, 'between the last two'); } return h.over; });
    assert.ok(seen > 30);
  });
  each(NEIGHBOURS_TOY, () => { const r = fresh(NEIGHBOURS_TOY), w = piece(r), m = w.rows.find((q) => q.row.id === 'mum')!; assert.deepEqual(w.where('mum'), { x: m.b.x, carries: false }); assert.equal(w.where('nobody'), null); onto(r, m); assert.equal(w.where('mum')!.carries, true); });
});

test('another piece may call one: it swims there, does what it is told, and goes back to its own row', () => {
  setDifficulty('normal');
  onToy(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), w = piece(r), q = w.rows.find((n) => n.row.id === 'mum')!;
    put(r, q.b.x - 700, 700);
    w.call('mum', { x: q.row.x + 60, pose: 'pull' });
    assert.ok(run(r, 6, {}, () => w.there('mum')) < 4 && Math.abs(q.b.x - q.row.x - 60) < 4);
    w.call('mum', null); run(r, 0.2);
    assert.ok(!w.there('mum'));
  });
});

// ───────────── the rows
test('the rows: every bad row throws, in words; the toys are right on both settings, and fit an upright phone', () => {
  type M = { -readonly [K in keyof NeighbourRow]: NeighbourRow[K] };
  const base = (easy: boolean) => {
    const g = easy ? 62 : 76, t: M = { who: 'turtle', x: 600 + g + 54, hold: 3 }, m: M = { who: 'manatee', x: t.x + 54 + g + 78 }, x1 = m.x + 78 + g, rows: M[] = [t, m];
    const L: DirectLayout = { width: 3000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 600, y: 770 }, { x0: x1, x1: 3000, y: 770 }], water: [{ kind: 'gray', x0: 600, x1, y: 784, bed: 1050 }], neighbours: rows }] };
    return { L, t, m, rows, x1 };
  };
  type B = ReturnType<typeof base>;
  const build = (f: (q: B) => void, s: Setting = 'normal') => { const q = base(s === 'easy'); f(q); return () => layDirect(threadFixtureLevel(NEIGHBOURS_TOY), q.L, s); };
  for (const s of BOTH) assert.doesNotThrow(build(() => {}, s));
  const wide = (q: B, x1: number, high = 770) => { q.L.beats[0].water = [{ kind: 'gray', x0: 600, x1, y: 784, bed: 1050 }]; q.L.beats[0].floors = [{ x0: 0, x1: 600, y: 770 }, { x0: x1, x1: 3000, y: high }]; };
  const bad: Array<[RegExp, (q: B) => void, Setting?]> = [
    [/nobody is called that/, ({ t }) => ((t as { who: string }).who = 'hippo')],
    [/it is not in one open water/, ({ t }) => (t.x = 560)],
    [/a root or a bank at x 660 is in its way/, (q) => { wide(q, 1500); q.L.beats[0].water![0].roots = [{ x0: 660, x1: 800, up: 20 }]; }],
    [/stands 60 px over the water: 14 to 48/, ({ t }) => (t.up = 60)],
    [/holds him 1 s: 2\.2 to 9/, ({ t }) => (t.hold = 1)],
    [/only a caiman 'yawns'/, ({ t }) => (t.yawns = 'near')],
    [/only a heron has a 'high'/, ({ t }) => (t.high = 200)],
    [/a heron does not sink/, ({ m }) => { m.who = 'heron'; m.hold = 3; }],
    [/up there, 226 px over the water, is no ledge within a hop to get off onto/, ({ m }) => { m.who = 'heron'; }],
    [/say where it goes: to/, ({ m }) => (m.ride = true)],
    [/it goes at 300 px\/s: 40 to 150/, (q) => { wide(q, 1700); q.m.to = q.m.x + 500; q.m.ride = true; q.m.speed = 300; }],
    [/it goes only 20 px/, ({ m }) => (m.to = m.x + 20)],
    [/there and back is 8\.7 s: over 5 he waits too long/, (q) => { wide(q, 1300); q.m.to = q.m.x + 200; }],
    [/one that drifts by itself does not sink too/, (q) => { wide(q, 1200); q.m.to = q.m.x + 90; q.m.hold = 4; }],
    [/the nearest thing before it is 260 px off, over one hop on Normal \(150\)/, (q) => { wide(q, 1400); q.m.x = 784 + 260 + 78; q.L.beats[0].floors![1].x0 = q.L.beats[0].water![0].x1 = 1300; q.t.x = 730; }],
    [/its yawning end no floor/, (q) => { wide(q, 1500); q.t.who = 'caiman'; q.t.hold = undefined; q.t.face = 'left'; q.t.yawns = 'near'; q.t.x = 600 + 100 + 72 + 62; q.m.x = q.t.x + 62 + 76 + 78; }],
    [/meets the turtle/, ({ m, t }) => (m.x = t.x + 54 + 10 + 78)],
    [/only a manatee has the great breath/, ({ t }) => (t.breath = 260)],
    [/one with the great breath does not sink/, (q) => { wide(q, q.x1, 540); q.m.breath = 310; q.m.hold = 4; }],
    [/its breath goes 260 px over the water: 300 to 320/, (q) => { wide(q, q.x1, 600); q.m.breath = 260; }],
    [/no bank within 190 px is 64 px or more under the top of it/, (q) => { wide(q, q.x1, 520); q.m.breath = 310; }],
    // (flown: two jumps from her back reach 192 px on Normal, 210 on Easy)
    [/two jumps reach that bank, 232 px over the water, without being lifted: 241 or more/, (q) => { wide(q, q.x1, 552); q.m.breath = 310; }],
    [/two jumps reach that ledge, 214 px over the water, without being lifted: 239 or more/, (q) => { wide(q, q.x1, 570); q.m.x += 39; q.m.who = 'heron'; q.m.face = 'left'; }],
  ];
  for (const [words, f, s] of bad) assert.throws(build(f, s), words, String(words));
  // the herd's
  type H = { -readonly [K in keyof HerdRow]: HerdRow[K] };
  const herd = (f: (h: H, L: DirectLayout) => void, s: Setting = 'normal') => () => {
    const h: H = { x: 600, lines: [{ backs: ['manatee', 'turtle'], by: 200 }, { backs: ['manatee', 'calf'], by: 300 }] }, far = herdPlan(h, s === 'easy').x1;
    const L: DirectLayout = { width: 5000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 4800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 5000, floors: [{ x0: 0, x1: 600, y: 770 }, { x0: far, x1: 5000, y: 770 }], water: [{ kind: 'gray', x0: 600, x1: far, y: 784, bed: 1050 }], herds: [h] }] };
    f(h, L);
    return layDirect(threadFixtureLevel(HERD_TOY), L, s);
  };
  for (const s of BOTH) assert.doesNotThrow(herd(() => {}, s));
  const worse: Array<[RegExp, (h: H, L: DirectLayout) => void]> = [
    [/a caiman does not run with a herd/, (h) => (h.lines = [{ backs: ['caiman'], by: 100 }])],
    [/it has no line/, (h) => (h.lines = [])],
    [/120 px between two backs: 50 to 104/, (h) => (h.gap = 120)],
    [/each holds him 2 s: 3 to 7/, (h) => (h.hold = 2)],
    [/line 1: the turtle, back 2, holds him 1\.5 s: 2\.2 to 7/, (h) => (h.lines = [{ backs: ['manatee', { who: 'turtle', hold: 1.5 }], by: 200 }])],
    [/line 1: the turtle, back 2, lies 170 px off: 50 to 150, one hop/, (h) => (h.lines = [{ backs: ['manatee', { who: 'turtle', gap: 170 }], by: 200 }])],
    [/a manatee, the gap and a manatee are 452 px, over the 440/, (h) => (h.lines = [{ backs: ['manatee', { who: 'manatee', gap: 140 }], by: 200 }])],
    [/line 1: the manatee, back 1, is late, and nobody is before it: not there/, (h) => (h.lines = [{ backs: [{ who: 'manatee', late: 1 }, 'turtle'], by: 200 }])],
    [/line 2: the calf, back 2, is late, and it goes by under the arch: not there/, (h) => (h.lines = [h.lines[0], { backs: ['manatee', { who: 'calf', late: 1 }], by: 300 }])],
    [/line 2: the manatee, back 1, comes up under him as he hangs: no gap of its own/, (h) => (h.lines = [h.lines[0], { backs: [{ who: 'manatee', gap: 100 }, 'calf'], by: 300 }])],
    [/line 1: the manatee, back 2, is up 1\.7 s after he steps on the one before, and that holds him 2\.4 s: up 1 s or more before it goes/, (h) => (h.lines = [{ backs: [{ who: 'turtle', hold: 2.4 }, { who: 'manatee', late: 1 }], by: 200 }])],
    [/line 1: the calf, back 2, is tired and has 0\.8 s left: 1\.6 to 3/, (h) => (h.lines = [{ backs: ['manatee', { who: 'calf', tired: 0.8 }, 'manatee'], by: 200 }])],
    [/line 1: the calf, back 1, is tired, and he has not stood on one before her to see it: not there/, (h) => (h.lines = [{ backs: [{ who: 'calf', tired: 2 }, 'manatee'], by: 200 }])],
    [/line 1: the calf, back 2, is tired, and nobody rested is up past her: he has no choice/, (h) => (h.lines = [{ backs: ['manatee', { who: 'calf', tired: 2 }, { who: 'manatee', late: 1 }], by: 200 }])],
    [/line 1: the manatee, back 2, is tired, and it is 324 px over her to the next: two jumps take him 240/, (h) => (h.lines = [{ backs: ['turtle', { who: 'manatee', tired: 2 }, 'turtle'], by: 200 }])],
    [/its calf holds him 5 s: 2\.4 or more, and no longer than the rest \(4 s\)/, (h) => (h.calf = 5)],
    [/says how long its calf holds him, and has no calf/, (h) => { h.lines = [{ backs: ['manatee', 'turtle'], by: 200 }]; h.calf = 3; }],
    [/strolls 100 px after its arch: 240 or more/, (h) => (h.lines = [h.lines[0], { backs: ['manatee', 'calf'], by: 100 }])],
    [/on Normal its last back stops 84 px short of x \d+, and no low bank begins there/, (_h, L) => { const w = L.beats[0].water![0], x = w.x1 + 60; w.x1 = x; L.beats[0].floors![1].x0 = x; }],
    [/no bank ends at x 640, where he leaves it/, (h, L) => { h.x = 640; L.beats[0].water![0].x1 += 40; L.beats[0].floors![1].x0 += 40; }],
    [/is in the way of its arch/, (_h, L) => L.beats[0].floors!.push({ x0: 1100, x1: 1200, y: 600, thin: 20 })],
    [/its last back has the great breath, and only a manatee has/, (h) => (h.breath = 310)],
  ];
  for (const [words, f] of worse) assert.throws(herd(f), words, String(words));
  for (const s of BOTH) for (const [id, lay] of Object.entries(LAY)) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(id), lay(s), s)).errors, [], `${id} ${s}`); }
  // (Easy is never harder: narrower, and nothing shorter)
  const N = herdRow('normal'), E = herdRow('easy');
  assert.ok(E.plan.gap < N.plan.gap && E.plan.x1 - E.h0 < N.plan.x1 - N.h0 && neighboursRow('easy').g < neighboursRow('normal').g);
  assert.ok(2 * WHO.manatee.w + HERD.gap <= TWO_BACKS);
});

test('every picture there is for every state, no number of it wild; and the live game has none of it', () => {
  const used = new Set<string>(), g: object = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (o, k) => (k in o ? o[k as string] : (...a: unknown[]) => { a.forEach((v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(a.join(', ')); }); }),
    set: (o, k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(String(k)); o[k as string] = v; return true; },
  });
  const ctx = g as CanvasRenderingContext2D;
  for (const who of Object.keys(WHO) as Who[]) for (const phase of ['up', 'sink', 'rise'] as const) for (const yawn of [NaN, 0.1, 0.8]) for (const pose of [null, 'sit', 'pull', 'chew'] as const) for (const peek of [false, true]) for (const gape of [0, 0.3, 1]) for (const air of ['still', 'in', 'out'] as const) {
    const b = { ...newBack(who, 500, 784), phase, yawn, v: 50 }, L: NeighbourLook = { shiver: 0.5, gape, spat: 9, lift: 0.4, high: 176, pose, gray: true, peek, big: 1.5, air, airU: 0.5 };
    assert.doesNotThrow(() => { drawNeighbour(ctx, b, L, 3.3); neighbourWaterline(ctx, b, L, 3.3); drawBreath(ctx, b, 260, air, 0.5, 3.3); }, `${who} ${phase}`);
  }
  assert.doesNotThrow(() => drawArch(ctx, 500, 600, 784));
  for (let t = 0; t < 12; t += 0.31) assert.doesNotThrow(() => { drawFar(ctx, 0, 5000, 784, 1000, 2000, 40 * t, 1, t); drawBeside(ctx, 0, 5000, 784, 1000, 2000, 40 * t, 1, t); drawFlight(ctx, 784, 1000, 1440, t); });
  for (const [n, f] of Object.entries(NEIGHBOUR_FRAMES)) { used.add(n); assert.ok(f.w > 0 && f.h > 0 && f.gw > 0 && f.x + f.w <= 2048 && f.y + f.h <= 4096, n); }
  for (const who of ['manatee', 'calf', 'turtle', 'caiman', 'heron']) assert.ok([...used].some((n) => n.startsWith(`${who}-calm`)) && [...used].some((n) => n.startsWith(`${who}-wide`)), who);
  for (const w of ['neighbours', 'herd']) assert.equal(threadFixtureConfig(w), null);
  for (const id of [NEIGHBOURS_TOY, HERD_TOY]) assert.equal(threadFixtureFor(id), null);
});

test('the bots reach the door; with their skill off they fall in again and again', () => {
  const go = (id: string) => onToy(id, () => { let back = 0, doors = 0; for (const [bot, s] of [['kid', 'normal'], ['adult', 'easy'], ['expert', 'normal']] as const) for (const seed of [1, 2]) { const r = castRun(bot, s, id, seed, 'touch'); if (r.pass) doors++; back += r.putBacks?.length ?? 0; } return { back, doors }; });
  for (const id of [NEIGHBOURS_TOY, HERD_TOY]) {
    const on = go(id);
    HERD_SKILL.on = false;
    let off;
    try { off = go(id); } finally { HERD_SKILL.on = true; }
    assert.ok(on.doors === 6 && on.back < off.back, `${id}: with it ${JSON.stringify(on)}, without ${JSON.stringify(off)}`);
  }
});

test('the bots\' eye: a back that lies past a pillar of earth is not their next hop, so they do not stand and wait for it; with open water between, they do', () => {
  onToy(NEIGHBOURS_TOY, () => {
    const r = fresh(NEIGHBOURS_TOY), w = piece(r), here = of(r, 'turtle'), next = w.rows.find((q) => q !== here && q.row.who === 'turtle')!;
    onto(r, here);
    const y = here.plat.y, edge = here.b.x + here.b.w / 2;
    next.b.x = edge + 260 + next.b.w / 2;
    const ask = (platforms: object[]) => herdBotStep({
      e: { pieces: [{ kind: 'neighbours', rows: [here, next], herds: [] }], standingOnId: here.plat.id, easy: false }, who: { stopReact: 0.3 }, way: 1,
      sim: { p: { ...r.p, grounded: true }, platforms, stage: { neighbours: [1] } }, prog: { target: () => ({ x: next.b.x, y }) },
    });
    assert.ok(ask([])?.wait, 'open water, and she lies too far off: he waits');
    const pillar = { id: 9, x: edge + 90, y: y - 20, width: 70, height: 300, type: 'solid' };
    assert.equal(ask([pillar]), null, 'the pillar is his next hop, and that is the route\'s');
    assert.ok(ask([{ ...pillar, bed: true, y: y + 200 }])?.wait, 'the floor under the water is no hop');
  });
});
