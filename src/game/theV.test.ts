/**
 * THE V (theV.ts, pieces/theVPiece.ts; ENG-W6A), on the real engine and its toy (6-70):
 *   he strolls     a beat behind, slower than a run, slow to turn; stops where Pokey stops; never out of his stretch; seen before he ever pokes
 *   he pokes       never with no rings before it, one at a time; a step aside is enough from anywhere on a wet root; it costs what the gray costs
 *   dry bark       the spear stops under it: Pokey may stand there for ever
 *   mud            he stands at the empty end nearest; over the mud nothing reaches him
 *   an inch short  hanging still it never has him; creeping on through the rings it does; the picture's toes are where the rule has them
 *   feed him       a fruit knocked in: he goes, eats as long as the row says, burps, and only then pokes again; put back, the fruit hangs again
 *   cross          two in a row, 1.2 s between; never on Easy
 *   light          he never comes into it
 *   prods          somebody else, twice, and he goes
 *   the rows       vFaults throws on each bad row, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { V_AT, V_TOY, vRow, vToyLayout } from './direct/theVHarness.ts';
import { hangOf, inMud, MUD_OFF, pokeTimes, standFor, TOES, V, V_HELP, V_MOMENTS, type VRow } from './theV.ts';
import { RINGS_HELP } from './ringsUp.ts';
import { SKY_HOURS } from './skyHours.ts';
import { mudHour, paintV, V_FRAMES, WAKE_LONG, type VFrame } from './theVArt.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { ROPE_FRAMES } from './heroRopeData.ts';
import { ROPE_K } from './heroRope.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import type { TheVPiece, VNow } from './pieces/theVPiece.ts';
import { emptyGuideView, toScreenX, toScreenY, type GuideView } from './dotGuideView.ts';
import { BUBBLE_TAG_H, cardOnDanger, cardOnWant, dangerRects, fallbackSafeArea, lawRects, placeBubble, pokeyRect, wantRects } from './dotGuidePerch.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const;
function onToy<T>(fn: () => T, layout: (s: Setting) => DirectLayout = vToyLayout): T {
  DIRECT_LEVELS[V_TOY] = { id: V_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(V_TOY), fn); } finally { delete DIRECT_LEVELS[V_TOY]; }
}
const piece = (r: RealPlay): TheVPiece => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'theV') as unknown as TheVPiece;
const moments = (r: RealPlay): string[] => (r.e as unknown as { moments: string[] }).moments;
const put = (r: RealPlay, x: number, y: number) => { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; };
/** him set down at x on what is at y, one who can be hurt */
function at(x: number, y: number): RealPlay { const r = new RealPlay(V_TOY, 1); r.safe = false; put(r, x, y); return r; }
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
const until = (r: RealPlay, n: number, pad: Pad | (() => Pad), ok: () => boolean): number => { for (let i = 0; i < n; i++) { if (ok()) return i; r.frame(typeof pad === 'function' ? pad() : pad); } return ok() ? n : -1; };
const LOW = 760, DRY = 706;
const lives = (r: RealPlay) => (r.e as unknown as { lives: number }).lives;
/** him hanging under the root of C at x */
function hung(x: number): { r: RealPlay; q: VNow } {
  const r = at(x, 740);
  until(r, 20, { up: true, jump: true, press: true }, () => !!r.p.hanging);
  assert.ok(r.p.hanging, 'he hangs');
  return { r, q: piece(r).now[2] };
}

test('he strolls: seen first, a beat behind, slower than a run, stopping where Pokey stops, never out of his stretch', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), r = at(T.dry[0] + 60, DRY), q = piece(r).now[0];
    let first = -1, seen = -1;
    run(r, 100, {}, () => { if (first < 0 && q.since >= 0) first = q.t; if (seen < 0 && moments(r).includes(V_MOMENTS.seen)) seen = 1; });
    assert.ok(seen > 0 && q.there === 1, 'he is there to be seen');
    // between two pokes he waits a little way behind; he runs in before the rings, never after them
    until(r, 300, {}, () => q.since > 0);
    until(r, 100, {}, () => q.since < 0);
    assert.ok(until(r, 90, {}, () => Math.abs(q.v) < 5 && Math.abs(Math.abs(q.x - r.p.x) - V.aside) < 14) >= 0, `he waits ${Math.round(Math.abs(q.x - r.p.x))} px off`);
    let ran = 0;
    until(r, 200, {}, () => { ran = Math.max(ran, Math.abs(q.v)); return q.since >= 0; });
    assert.ok(ran > V.speed && Math.abs(q.x - r.p.x) <= V.at + 2, `he ran in at ${Math.round(ran)} px/s, to ${Math.round(Math.abs(q.x - r.p.x))} px`);
    // a run leaves him behind; then he comes up again
    let far = 0, top = 0;
    run(r, 36, { right: true }, () => { far = Math.max(far, r.p.x - q.x); top = Math.max(top, Math.abs(q.v)); });
    assert.ok(far > 60 && top <= 200, `left ${Math.round(far)} px behind, at most ${Math.round(top)} px/s`);
    assert.ok(until(r, 200, {}, () => q.since < 0 && Math.abs(q.x - r.p.x) < 24) >= 0, 'and he comes up again');
    // back the other way: he turns, and that takes him a moment
    until(r, 60, {}, () => q.mode === 'stroll' && q.rest > 0.5);
    const x0 = q.x, d0 = q.dir;
    let turned = -1, n = 0;
    run(r, 30, { left: true }, () => { n++; if (turned < 0 && q.dir !== d0) turned = n / 30; });
    if (d0 > 0) assert.ok(turned >= V.turn - 0.05, `he turned after ${turned} s, from x ${Math.round(x0)}`);
    run(r, 600, { left: true }, () => { for (const k of piece(r).now) assert.ok(k.x >= k.row.x0 && k.x <= k.row.x1); });
  });
});

test('there is one of him: walking from one stretch to the next he is never seen in both', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), r = at(T.half[0] + 40, LOW), w = piece(r), all = new Set<number>();
    r.safe = true;
    run(r, 60, {});
    // (carried along over the bank and on, at a walk, to and fro)
    for (const [a, b] of [[T.half[0] + 40, T.road[0] + 300], [T.road[0] + 300, T.half[0] + 40]]) for (let i = 0; i <= 200; i++) {
      put(r, a + ((b - a) * i) / 200, 700); r.p.vy = 0; r.frame({});
      const seen = w.now.filter((q) => q.there > 0);
      seen.forEach((q) => all.add(w.now.indexOf(q)));
      assert.ok(seen.length <= 1, `at ${Math.round(r.p.x)}: ${seen.length} of him`);
    }
    assert.ok(all.has(0) && all.has(1), 'he was in both, one after the other');
  });
});

test('dry bark: he may stand there for ever, the spear stopping under it', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), r = at(T.dry[0] + 200, DRY), q = piece(r).now[0], hp = r.p.hp;
      let most = 0, pokes = 0, was = 'quiet';
      run(r, 30 * 40, {}, () => { most = Math.max(most, q.top); if (q.phase === 'hang' && was !== 'hang') pokes++; was = q.phase; });
      assert.ok(pokes >= 3 && most > 30 && most <= V_AT.dry - 16, `${s}: ${pokes} pokes, ${most} px at most`);
      assert.ok(r.p.hp === hp && r.p.grounded && moments(r).includes(V_MOMENTS.dry), `${s}: nothing lost`);
    });
  }
});

test('a wet root: rings first, for as long as the world says; where he stood; a step aside is enough from anywhere on it; one price', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s);
      for (let x = T.road2[0] + 20; x <= T.road2[1] - 20; x += 44) {
        const r = at(x, LOW), q = piece(r).now[1], hp = r.p.hp;
        let rang = 0;
        assert.ok(until(r, 300, {}, () => q.phase === 'rings') >= 0, `${s}: he pokes at ${x}`);
        assert.ok(Math.abs(q.px - r.p.x) < 4, 'where he stands');
        const x0 = q.px, d = x0 - T.road2[0] > T.road2[1] - x0 ? -1 : 1;
        // (half a second to see it, then the step)
        run(r, 15, {}, () => rang++);
        for (let i = 0; i < 40 && Math.abs(r.p.x - x0) < 32; i++) { r.frame(d > 0 ? { right: true } : { left: true }); if (q.phase === 'rings') rang++; }
        until(r, 60, {}, () => { if (q.phase === 'rings') rang++; return q.phase !== 'rings'; });
        assert.ok(rang / 30 > (s === 'easy' ? 1.4 : 0.92), `${s}: rings for ${rang / 30} s`);
        assert.equal(q.px, x0, 'it comes up where it rang');
        until(r, 60, {}, () => q.since < 0);
        assert.equal(r.p.hp, hp, `${s}: a step aside from ${x}`);
      }
      const r = at(T.road[0] + 200, LOW), hp = r.p.hp, n = lives(r);
      let low = hp;
      until(r, 300, {}, () => { low = Math.min(low, r.p.hp); return r.p.invincibleTimer > 0.5; });
      run(r, 30, {}, () => (low = Math.min(low, r.p.hp)));
      assert.ok(r.p.invincibleTimer > 0, `${s}: he stands on, and it has him`);
      assert.equal(low, s === 'easy' ? hp : hp - 1, `${s}: a heart, once (Easy: only put back)`);
      assert.ok(lives(r) === n && !r.died && r.p.grounded, 'no life');
    });
  }
});

test('mud: he stands at the empty end nearest, and over the mud nothing reaches Pokey', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal');
    for (let x = T.mud[0] + 2; x < T.half[1] - 14; x += 30) {
      const r = at(x, LOW), q = piece(r).now[0], hp = r.p.hp;
      let pokes = 0, was = 'quiet';
      run(r, 30 * 14, {}, () => { if (q.phase === 'hang' && was !== 'hang') { pokes++; assert.ok(!inMud(q.row, q.px) && Math.abs(q.px - r.p.x) >= MUD_OFF - 1, `at ${q.px}, he at ${r.p.x}`); } was = q.phase; });
      assert.ok(pokes >= 2 && r.p.hp === hp, `at ${x}: ${pokes} pokes, ${r.p.hp} of ${hp}`);
      if (x < T.mud[0] + 60) assert.ok(moments(r).includes(V_MOMENTS.mud));
    }
    const row: VRow = { x0: 0, x1: 1000, reach: 50, mud: [{ x0: 400, x1: 600 }] };
    assert.equal(standFor(row, 420, 300), 400 - MUD_OFF);
    assert.equal(standFor(row, 590, 700), 600 + MUD_OFF);
    assert.equal(standFor(row, 200, 0), 200);
  });
});

test('an inch short: hanging still it never has him, both settings, end to end; creeping on through the rings it does; the toes are drawn where the rule has them', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s);
      for (const x of [T.on[1] + 40, (T.hang[0] + T.hang[1]) / 2, T.hang[1] - 80]) {
        const { r, q } = hung(x), hp = r.p.hp;
        let pokes = 0, was = 'quiet', gap = Infinity;
        run(r, 30 * 14, {}, () => { if (q.phase === 'hang') { if (was !== 'hang') pokes++; gap = Math.min(gap, q.w.y - r.p.y + 86 - TOES.up - q.top); } was = q.phase; });
        assert.ok(pokes >= 2 && r.p.hp === hp && r.p.hanging, `${s} at ${Math.round(x)}: ${pokes} pokes, ${r.p.hp} of ${hp}`);
        assert.ok(gap >= 6 && gap <= 24, `${s}: an inch, ${gap.toFixed(1)} px`);
        assert.ok(moments(r).includes(V_MOMENTS.short));
      }
      const { r, q } = hung(T.hang[0] + 70), hp = r.p.hp;
      until(r, 300, {}, () => q.phase === 'rings');
      until(r, 90, { right: true }, () => r.p.invincibleTimer > 0);
      assert.ok(r.p.invincibleTimer > 0 && !r.p.hanging, `${s}: creeping on, it has him`);
      run(r, 30, {});
      assert.equal(r.p.hp, s === 'easy' ? hp : hp - 1);
      assert.ok(r.p.grounded && r.p.x < T.hang[0] + 60, `${s}: back on the root he left, at ${Math.round(r.p.x)}`);
    });
  }
  // (heroRope.ts: the still picture's feet and the tucked one's, under the rope)
  const f = ROPE_FRAMES.f7, k = ROPE_FRAMES.f2;
  assert.ok(Math.abs((f.h - f.gy) * ROPE_K - TOES.down) < 3 && Math.abs((132 + (k.h - 132) * 0.5 - k.gy) * ROPE_K - TOES.up) < 3);
});

test('under a marked root (clawRoot.ts): still, an inch short for as long as he hangs; creeping, or going round it, it has him; its height is checked', () => {
  const layout = (up = 138) => (s: Setting): DirectLayout => {
    const T = vRow(s), b = vToyLayout(s), c = b.beats[2];
    // (the toy's rope gives way to a marked root, its underside `up` over the water)
    b.beats[2] = { ...c, roots: undefined, clawRoots: [{ x0: T.hang[0], x1: T.hang[1], y: 784 - up - 38, roll: true, catch: true, round: 'both', trunk: { x0: T.hang[1] - 74, x1: T.hang[1] - 4 } }] };
    return b;
  };
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), mid = (T.hang[0] + T.hang[1]) / 2, under = (x: number) => { const { r, q } = hung(x); return { r, q }; };
      const a = under(mid), hp = a.r.p.hp;
      let pokes = 0, was = 'quiet';
      run(a.r, 30 * 12, {}, () => { if (a.q.phase === 'hang' && was !== 'hang') pokes++; was = a.q.phase; });
      assert.ok(pokes >= 2 && a.r.p.hp === hp && a.r.p.hanging && a.r.p.clawStill! > 5 && moments(a.r).includes(V_MOMENTS.short), `${s}: still, ${pokes} pokes, ${a.r.p.hp} of ${hp}`);
      const b = under(T.hang[0] + 70);
      until(b.r, 300, {}, () => b.q.phase === 'rings');
      assert.ok(until(b.r, 90, { right: true }, () => b.r.p.invincibleTimer > 0) >= 0, `${s}: creeping on, it has him`);
      run(b.r, 20, {});
      assert.ok(b.r.p.grounded && !b.r.p.hanging, 'back on a root');
      // (rolling down into it as it comes up)
      const c = at(mid, 784 - 138 - 38 - 2);
      assert.ok(until(c, 60, {}, () => c.p.grounded) >= 0);
      const q = piece(c).now[2];
      until(c, 400, {}, () => q.phase === 'rings' && q.since > pokeTimes(s === 'easy').rings - 0.3);
      let turn = 1;
      assert.ok(until(c, 40, { down: true }, () => { if (c.p.invincibleTimer <= 0) turn = c.p.clawTurn ?? 1; return c.p.invincibleTimer > 0; }) >= 0, `${s}: going round it as the spear comes, it has him`);
      assert.ok(turn < 0.95, `${s}: while he goes round, not after (${turn.toFixed(2)})`);
    }, layout());
    // (a fruit he can knock in only from under it)
    const fed = (up: number) => { const L = layout()(s), T = vRow(s), v = L.beats[2].theV![0]; L.beats[2].theV = [{ ...v, fruit: [{ x: (T.hang[0] + T.hang[1]) / 2, up }] }]; return () => layDirect(threadFixtureLevel(V_TOY), L, s); };
    assert.doesNotThrow(fed(90));
    assert.throws(fed(150), /hangs 150 px over the water: no root near it to knock it down from/);
    assert.throws(() => layDirect(threadFixtureLevel(V_TOY), layout(126)(s), s), /under the marked root at x \d+ his hands are 126 px over the water: 130 to 142 .* or 152 and more/);
  }
});

test('no card on his face, nor on the rings or the spear: one put down keeps off them, one lying there is seen, both shapes of the phone', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), H = 48;
    for (const [how, sim, k] of [['on a root', at(T.road2[0] + 120, LOW), 1], ['hanging', hung((T.hang[0] + T.hang[1]) / 2).r, 2]] as const) for (const phase of ['rings', 'hang']) {
      const q = piece(sim).now[k];
      // (on a root he steps off the spot, or it has him)
      if (phase === 'hang' && k === 1) sim.p.x += 40;
      assert.ok(until(sim, 400, {}, () => q.phase === phase) >= 0);
      for (const [w, h, zoom] of [[844, 390, 0.8], [390, 844, 0.89]] as const) {
        const v: GuideView = Object.assign((sim.e as unknown as { guideView(o: GuideView): GuideView }).guideView(emptyGuideView()), { cssW: w, cssH: h, zoom });
        v.camX = v.px - (w * (w > h ? 0.4 : 0.3)) / zoom; v.camY = v.py - (h * (w > h ? 0.55 : 0.52)) / zoom;
        const wide = Math.min(260, w - 60), face = [q.px + q.side * 25, q.w.y + q.near + 38] as const, name = `${how}, ${phase}, ${w}x${h}`;
        assert.ok(cardOnDanger(v, toScreenX(v, face[0]) - wide / 2, toScreenY(v, face[1]) - H / 2, wide, H), `${name}: a card on his face is seen`);
        const c = placeBubble(toScreenX(v, sim.p.x), toScreenY(v, sim.p.y - 90), wide, H, fallbackSafeArea(w, h), [...dangerRects(v, []), pokeyRect(v)], ['above', 'left', 'right', 'below'], 26, [pokeyRect(v, 24)], 26, pokeyRect(v, 24), lawRects(v, [], 24), [], [], wantRects(v, []));
        const over = (x: number, y: number) => { const sx = toScreenX(v, x), sy = toScreenY(v, y); return sx > c.x && sx < c.x + wide && sy > c.y - BUBBLE_TAG_H && sy < c.y + H; };
        assert.ok(!over(face[0], face[1]) && !over(q.px, q.w.y) && !over(q.px, q.w.y - 40) && !over(sim.p.x, sim.p.y - 40), `${name}: one put down is off all of it`);
        assert.ok(cardOnWant(v, toScreenX(v, sim.p.x) - wide / 2, toScreenY(v, face[1]) - H / 2, wide, H));
      }
    }
  });
});

test('feed him: he goes and eats as long as the row says, burps, and only then pokes; put back at his flag, the fruit hangs there again', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), r = at(T.road[0] + 26, LOW), q = piece(r).now[1];
      run(r, 6, {});
      run(r, 3, { left: true });
      assert.equal(q.fruit[0].state, 'hang');
      // (as one he has met before: the wait before the first poke of all would hide the rest after the burp)
      (piece(r) as unknown as { noticed: boolean }).noticed = true;
      r.frame({ punch: true });
      assert.ok(until(r, 40, {}, () => q.fruit[0].state === 'in') >= 0, `${s}: knocked in`);
      assert.ok(until(r, 120, {}, () => q.mode === 'eat') >= 0, `${s}: he goes to it`);
      assert.ok(Math.abs(q.x - T.fruit) < 16);
      const eat = 6 * (s === 'easy' ? V.easyEat : 1);
      let n = 0;
      while (q.mode === 'eat' && n < 600) { assert.ok(q.since < 0); r.frame({}); n++; }
      assert.ok(Math.abs(n / 30 - eat) < 0.2, `${s}: he ate for ${n / 30} s`);
      assert.ok(q.mode === 'burp' && moments(r).includes(V_MOMENTS.burp), 'the burp says he is coming');
      let gap = 0;
      while (q.since < 0 && gap < 400) { r.frame({}); gap++; }
      assert.ok(gap / 30 > V.burp + V.first - 0.1, `${s}: ${gap / 30} s from the burp to his next rings`);
      piece(r).respawn({ player: r.p } as PieceHost);
      assert.equal(q.fruit[0].state, 'hang');
    });
  }
});

test('cross: two in a row with 1.2 s between them, then a rest; never on Easy', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), root = T.crossRoots[1], r = at(root[0] + 30, LOW), q = piece(r).now[3], ups: number[] = [], downs: number[] = [];
      let was = 'quiet', n = 0, d = 1;
      // (he steps from side to side as it rings, so nothing has him)
      while (ups.length < 4 && n++ < 1500) {
        if (q.phase === 'rings' && q.u > 0.3 && Math.abs(r.p.x - q.px) < 34) { d = root[1] - q.px > q.px - root[0] ? 1 : -1; r.frame(d > 0 ? { right: true } : { left: true }); } else r.frame({});
        if (q.phase === 'rise' && was !== 'rise') ups.push(n / 30);
        if (was === 'drop' && q.phase !== 'drop') downs.push(n / 30);
        was = q.phase;
      }
      const gaps = ups.slice(1).map((u, i) => u - downs[i]);
      assert.equal(r.p.hp, r.p.maxHp ?? r.p.hp, `${s}: nothing had him`);
      if (s === 'easy') assert.ok(gaps.every((g) => g > V.pause.easy + 1.3), `Easy: one at a time, ${gaps.map((g) => g.toFixed(2))}`);
      else assert.ok(gaps[0] >= V.again - 0.05 && gaps[0] < V.again + 0.2 && gaps[1] >= V.pause.normal + 0.9 && gaps[2] < V.again + 0.2, `two, a rest, two: ${gaps.map((g) => g.toFixed(2))}`);
    });
  }
});

test('he caught nothing, and sulks a second: only after a poke that had nobody, between two in a row never, and not a frame sooner or later for it does he poke again', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), r = at(T.dry[0] + 60, DRY), q = piece(r).now[0];
      until(r, 300, {}, () => q.since > 0);
      run(r, 10, {}, () => assert.equal(q.sulkFor, 0));
      until(r, 200, {}, () => q.since < 0);
      const n = until(r, 90, {}, () => q.sulkFor === 0), p = V.pause[s];
      assert.ok(Math.abs(n / 30 - V.sulkFor) < 0.07, `${s}: ${(n / 30).toFixed(2)} s`);
      assert.ok(V.sulkFor < p && V.sulkFor < V.dry, 'over before he pokes again');
    });
  }
  // (cross: after the first of two he comes again at once; after the second he sulks)
  setDifficulty('normal');
  onToy(() => {
    const root = vRow('normal').crossRoots[1], r = at(root[0] + 30, LOW), q = piece(r).now[3], ends: number[] = []; let was = -1;
    for (let n = 0; ends.length < 4 && n < 1500; n++) {
      if (q.phase === 'rings' && q.u > 0.3 && Math.abs(r.p.x - q.px) < 34) r.frame(root[1] - q.px > q.px - root[0] ? { right: true } : { left: true }); else r.frame({});
      if (was >= 0 && q.since < 0) ends.push(+(q.sulkFor > 0));
      was = q.since;
    }
    assert.deepEqual(ends, [0, 1, 0, 1]);
  });
});

test('one Pokey has met on a level before (known) comes to his first poke sooner; his rings are as long as ever', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    const first = (known: boolean) => onToy(() => {
      const T = vRow(s), r = at(T.road[0] + 280, LOW), q = piece(r).now[1], n = until(r, 400, {}, () => q.since >= 0);
      return { at: n / 30, rings: until(r, 200, {}, () => q.phase === 'rise') / 30 };
    }, (k) => { const L = vToyLayout(k); if (known) for (const b of L.beats) b.theV = b.theV?.map((v) => ({ ...v, known: true as const })); return L; });
    const was = first(false), now = first(true);
    assert.ok(was.at >= V.notice && now.at < was.at - 1.5 && now.at >= V.first, `${s}: ${was.at.toFixed(1)} s, known ${now.at.toFixed(1)} s`);
    assert.ok(Math.abs(was.rings - now.rings) < 0.05, `${s}: rings ${was.rings} and ${now.rings}`);
  }
});

test('he stopped when Pokey stopped: noticed once, before his first poke, with time for a line; never when Pokey only stood there', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), r = at(T.dry[0] + 40, DRY), q = piece(r).now[0];
    // (walking and stopping till he has once walked along)
    run(r, 40, {});
    let n = 0, first = -1, noticed = -1;
    const each = () => { n++; if (first < 0 && q.since >= 0) first = n; if (noticed < 0 && moments(r).includes(V_MOMENTS.stops)) noticed = n; };
    run(r, 34, { right: true }, each);
    run(r, 240, {}, each);
    assert.ok(noticed > 0 && first > noticed && (first - noticed) / 30 >= 1.5, `noticed at ${noticed / 30} s, his first rings at ${first / 30} s`);
    const s = at(T.road2[0] + 100, LOW);
    run(s, 200, {});
    assert.ok(piece(s).now[1].since >= 0 || piece(s).now[1].t < 6, 'he pokes all the same');
    assert.ok(!moments(s).includes(V_MOMENTS.stops), 'standing there from the first, nobody stopped with anybody');
  });
});

test('a fruit in the arc of a leap, `bump`: his body flying into it knocks it in, on the same fall as a punch, and he goes to eat it; without the word it only hangs there', () => {
  for (const s of BOTH) for (const bump of [true, undefined] as const) {
    setDifficulty(s);
    let x = 0, edge = 0;
    const layout = (q: Setting): DirectLayout => {
      const L = vToyLayout(q), T = vRow(q);
      // (the road's root: the fruit stands over the water just past its end, where a leap off it goes)
      edge = T.road[1]; x = edge + T.g / 2;
      const b = L.beats.find((k) => k.theV?.some((v) => v.x0 < x && v.x1 > x))!;
      b.theV = b.theV!.map((v) => (v.x0 < x && v.x1 > x ? { ...v, fruit: [{ x, up: 190, ...(bump ? { bump } : {}) }] } : v));
      return L;
    };
    if (!bump) { assert.throws(() => onToy(() => at(0, 0), layout), /no root near it to knock it down from/, 'a hand cannot reach it: only a leap'); continue; }
    onToy(() => {
      const r = at(edge - 60, LOW), w = piece(r), q = w.now.find((k) => k.fruit.length)!, f = q.fruit[0];
      run(r, 20, {});
      assert.equal(f.state, 'hang');
      // (a jump, held, and on: no fist in it)
      r.frame({ press: true, jump: true, right: true });
      const n = until(r, 60, { jump: true, right: true }, () => f.state !== 'hang');
      assert.ok(n > 0 && !r.p.punching && Math.abs(r.p.x - f.x) <= 34, `${s}: knocked in by him at ${Math.round(r.p.x - f.x)} px after ${n} frames`);
      assert.ok(until(r, 40, {}, () => f.state === 'in') >= 0, 'in the water');
      assert.ok(until(r, 400, {}, () => { r.p.x = edge - 40; r.p.y = Math.min(r.p.y, LOW); return q.mode === 'eat'; }) >= 0, `${s}: he goes to it`);
    }, layout);
  }
});

test('he gives the last fruit back: on the bank, once, slowly, beside his ear, with none of the warning; it never hurts; then he is gone', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), r = at(T.e[1] + 34, 765), q = piece(r).now[4], hp = r.p.hp;
      let most = 0, was = 0, quick = 0, said = -1, n = 0;
      assert.ok(until(r, 200, {}, () => q.at === 'give' && q.since >= 0) >= 0, `${s}: he comes`);
      while (q.mode === 'give' && n++ < 300) { r.frame({}); quick = Math.max(quick, Math.abs(q.top - was) * 30); was = q.top; most = Math.max(most, q.top); if (said < 0 && moments(r).includes(V_MOMENTS.gives)) said = q.top; }
      assert.ok(Math.abs(most - (784 - 770 + V.give.ear)) < 1 && quick < 160 && n / 30 > 4, `${s}: ${most} px up, at most ${Math.round(quick)} px/s, ${n / 30} s`);
      assert.ok(said > most - 12, 'the line comes as it begins to sink');
      assert.ok(q.mode === 'gone' && Math.abs(q.px - r.p.x) < 60 && r.p.hp === hp);
      run(r, 120, {});
      assert.equal(q.there, 0, 'gone');
      // (he hops right through it: nothing)
      const t = at(T.e[1] + 6, 765), k = piece(t).now[4];
      until(t, 300, {}, () => k.top > 40);
      put(t, k.px, 742);
      run(t, 3, {});
      assert.equal(t.p.hp, hp);
    });
  }
});

test('he is there to give it: from a good way short of the bank he leaves his fruit and goes to wait; up in a second, the line while it is held out', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    // (no light in his way, and the row's own distance)
    const layout = (q: Setting): DirectLayout => { const L = vToyLayout(q), T = vRow(q), b = L.beats[L.beats.length - 1]; b.water = b.water!.map((w) => ({ ...w, lights: undefined })); b.theV = [{ ...b.theV![0], fruit: undefined, gives: { x: T.e[1] + 34, floor: 770 } }]; return L; };
    onToy(() => {
      const T = vRow(s), r = at(T.e[0] - 60, 765), q = piece(r).now[4];
      run(r, 30, {});
      Object.assign(q, { mode: 'eat', t: 0, meal: -1, there: 1, x: T.e[0] + 40 });
      put(r, T.e[1] - 500, 700);
      // (carried along at a run, over his water)
      let pokes = 0;
      for (let i = 0; i < 135; i++) { put(r, Math.min(T.e[1] - 40, T.e[1] - 500 + i * 4), 700); r.frame({}); if (q.since >= 0) pokes++; }
      assert.ok(Math.abs(q.x - (T.e[1] - 14)) < 24 && pokes === 0, `${s}: he waits at ${Math.round(q.x)}, the bank at ${T.e[1]}`);
      put(r, T.e[1] + 34, 765);
      const n = until(r, 90, {}, () => moments(r).includes(V_MOMENTS.gives));
      assert.ok(n >= 0 && n / 30 < 1.5 && q.phase === 'hang', `${s}: the line after ${n / 30} s, the fruit held out`);
    }, layout);
  }
});

test('one who lands well in on the bank is given it too, where the row says how far (`near`): on the land side alone; unset, only by the place', () => {
  for (const s of BOTH) for (const near of [180, undefined]) {
    setDifficulty(s);
    const layout = (q: Setting): DirectLayout => { const L = vToyLayout(q), T = vRow(q), b = L.beats[L.beats.length - 1]; b.water = b.water!.map((w) => ({ ...w, lights: undefined })); b.theV = [{ ...b.theV![0], fruit: undefined, gives: { x: T.e[1] + 34, floor: 770, ...(near ? { near } : {}) } }]; return L; };
    onToy(() => {
      const T = vRow(s), g = T.e[1] + 34, given = (x: number) => { const r = at(x, 765), q = piece(r).now[4]; until(r, 60, {}, () => q.given); return q.given; };
      assert.equal(given(g + 166), !!near, `${s}, near ${near}: landed 166 px in`);
      assert.equal(given(g + 200), false, 'further in than the row says');
      assert.ok(given(g + 40), 'by the place, as ever');
    }, layout);
  }
});

test("had by the spear a few times, Dot's help is about him: hang still, or watch for rings; never a jump's; both settings the same", () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s);
      // (creeping on through the rings, again and again; then stood on a low root, again and again)
      for (const [how, want] of [['hung', V_HELP], ['stood', RINGS_HELP]] as const) {
        const said: string[] = [], first = how === 'hung' ? hung(T.hang[0] + 70).r : at(T.road2[0] + 100, LOW);
        const cb = (first.e as unknown as { callbacks: { onGuide?: (t: string, ms: number, down?: boolean) => void } }).callbacks, was = cb.onGuide;
        cb.onGuide = (t, ms, down) => { if (!down) said.push(t); was?.(t, ms, down); };
        const q = piece(first).now[how === 'hung' ? 2 : 1];
        for (let n = 0; n < 4; n++) {
          if (how === 'hung') { put(first, T.hang[0] + 70, 740); until(first, 20, { up: true, jump: true, press: true }, () => !!first.p.hanging); } else { put(first, T.road2[0] + 100, LOW); run(first, 12, {}); run(first, 8, { right: true }); } // (a step each time: one who stands still where he was put back is left alone)
          until(first, 400, {}, () => q.phase === 'rings');
          until(first, 120, how === 'hung' ? { right: true } : {}, () => first.p.invincibleTimer > 0);
          run(first, 40, {});
        }
        assert.ok(said.includes(want), `${s}, ${how}: she says '${want}', not ${JSON.stringify(said)}`);
        assert.ok(!said.some((t) => /[Jj]ump|flick/.test(t)), `${s}, ${how}: nothing about a jump`);
      }
    });
  }
});

test('had by the spear, Pokey is put back on the last ground it does not reach; and wherever Pokey is put back, standing still costs nothing, half a minute and more; one step, and he is hunted again', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = vRow(s), wet: Array<readonly [string, number, number]> = [['the wet half', T.half[0] + 60, 0], ['the long road', T.road[0] + 280, 1], ['the short road', T.road2[0] + 130, 1], ['by the marked root', T.on0[0] + 60, 2], ...T.crossRoots.map((q, i) => [`cross ${i}`, (q[0] + q[1]) / 2, 3] as const), ['by the light', T.eOn[0] + 80, 4]];
      const safe = (r: RealPlay) => (piece(r) as unknown as { safe(x: number, y: number): boolean }).safe(r.p.x, r.p.y), life = (r: RealPlay) => r.p.hp + 100 * lives(r);
      for (const [name, x, k] of wet) {
        // (he has stood on the bank before the stretch, then on this root)
        const bank = [T.a, T.b, T.c, T.d, T.e][k][0] - 60, r = at(bank, 770);
        run(r, 12, {});
        assert.ok(r.p.grounded && safe(r), `${s}, ${name}: the bank is out of his reach`);
        put(r, x, LOW);
        run(r, 10, {});
        assert.ok(r.p.grounded && !safe(r), `${s}, ${name}: the root is in it`);
        const was = life(r);
        assert.ok(until(r, 400, {}, () => r.p.invincibleTimer > 1) >= 0, `${s}, ${name}: he has him`);
        run(r, 20, {});
        const now = life(r), at0 = r.p.x;
        assert.ok(s === 'easy' ? now === was : now === was - 1, `${s}, ${name}: one heart (Easy: none)`);
        assert.ok(safe(r), `${s}, ${name}: put back at x ${Math.round(at0)}, in his reach`);
        run(r, 1000, {});
        assert.ok(life(r) === now && Math.abs(r.p.x - at0) < 3, `${s}, ${name}: nothing more, standing there`);
      }
      // (a fall into the gray off a wet root: back on that root, and left alone there till he steps)
      const r = at(T.road2[0] + 130, LOW), q = piece(r).now[1];
      run(r, 10, {});
      put(r, T.road2[0] - 40, 790);
      assert.ok(until(r, 60, {}, () => r.p.grounded && r.p.x > T.road2[0]) >= 0, `${s}: back on the root he fell from`);
      const had = life(r);
      let pokes = 0;
      run(r, 1000, {}, () => { if (q.since >= 0) pokes++; });
      assert.ok(!safe(r) && life(r) === had && pokes === 0, `${s}: 33 s still on a wet root after a fall: ${pokes} frames of a poke`);
      run(r, 8, { right: true });
      assert.ok(until(r, 400, {}, () => q.since >= 0) >= 0, `${s}: one step, and he is there again`);
    });
  }
});

test('light: he never comes into it, wherever Pokey swims in it; he paces its edge', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), r = at(T.eOn[1] - 40, LOW), q = piece(r).now[4], a = T.light - T.lightR, b = T.light + T.lightR;
    run(r, 60, {});
    put(r, T.light - 60, 800);
    let near = Infinity;
    run(r, 300, {}, () => { assert.ok(q.x < a || q.x > b, `at ${q.x}`); near = Math.min(near, Math.abs(q.x - a), Math.abs(q.x - b)); });
    assert.ok(near < 40 && q.since < 0 && moments(r).includes(V_MOMENTS.lit), `${Math.round(near)} px from its edge`);
    assert.ok(r.p.swim, 'and he swims there');
    // (a light that comes over him with nowhere to go, at a bank: he is gone under, no wake in it; and there again when it has passed)
    const w = r.e as unknown as { openW: { hushed(x: number): boolean } }, was = w.openW.hushed.bind(w.openW);
    w.openW.hushed = () => true;
    run(r, 20, {});
    assert.ok(q.there === 0 && q.tail === 0, `under the light ${q.there} of him, ${q.tail} of his wake`);
    w.openW.hushed = was;
    run(r, 60, {});
    assert.ok((q.there as number) > 0.9, 'back when it has gone');
  });
});

test('he prods somebody else, twice, and gives up and goes; a piece may move them', () => {
  setDifficulty('normal');
  const layout = (s: Setting): DirectLayout => { const L = vToyLayout(s), T = vRow(s), b = L.beats[0]; b.theV = [{ ...b.theV![0], mud: undefined, prods: { name: 'manatee', x: T.dry[0] + 100, from: T.dry[0] + 60 } }]; return L; };
  onToy(() => {
    const T = vRow('normal'), r = at(T.dry[0] + 120, DRY), w = piece(r), q = w.now[0];
    let n = 0, was = 'quiet', most = 0;
    run(r, 20, {});
    w.prodAt('manatee', T.dry[0] + 260);
    until(r, 500, {}, () => { if (q.phase === 'rise' && was !== 'rise') { n++; assert.ok(Math.abs(q.px - T.dry[0] - 260) < 20); } was = q.phase; most = Math.max(most, q.top); return q.mode === 'gone'; });
    assert.ok(n === V.prods && most <= V.prodHigh && moments(r).includes(V_MOMENTS.gone), `${n} prods, ${most} px`);
    run(r, 200, {});
    assert.ok(q.there === 0 && q.since < 0, 'he is gone');
  }, layout);
});

test('a neighbour of that name: he prods her where she is, and never while she carries Pokey', () => {
  setDifficulty('normal');
  const layout = (s: Setting): DirectLayout => { const L = vToyLayout(s), T = vRow(s), b = L.beats[0]; b.theV = [{ ...b.theV![0], mud: undefined, prods: { name: 'mum', x: T.dry[0] + 100, from: T.dry[0] + 60 } }]; return L; };
  onToy(() => {
    const T = vRow('normal'), r = at(T.dry[0] + 120, DRY), w = piece(r), q = w.now[0], her = { x: T.dry[0] + 200, carries: true };
    const host = (r.e as unknown as { pieceHost: { neighbourAt(id: string): typeof her | null } }).pieceHost;
    assert.equal(host.neighbourAt('mum'), null, 'none of that name on this row');
    host.neighbourAt = (id) => (assert.equal(id, 'mum'), her);
    run(r, 200, {}, () => { assert.ok(q.mode !== 'prod', 'she carries him: he keeps his spear to himself'); });
    her.carries = false;
    let n = 0, was = 'quiet';
    until(r, 700, {}, () => { her.x += 0.3; if (q.phase === 'rise' && was !== 'rise') { n++; assert.ok(Math.abs(q.px - her.x) < 40, `at ${Math.round(q.px)}, she is at ${Math.round(her.x)}`); } was = q.phase; return q.mode === 'gone'; });
    assert.equal(n, V.prods);
  }, layout);
});

test('the rows: every bad row throws, in words; the toy is right on both settings', () => {
  type Q = { L: DirectLayout; r: { -readonly [K in keyof VRow]: VRow[K] }; rows: VRow[] };
  const base = (): Q => {
    const r: VRow = { x0: 600, x1: 1500, reach: 52 }, rows = [r];
    return { r, rows, L: { width: 3000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 600, y: 770 }, { x0: 1500, x1: 3000, y: 770 }],
      water: [{ kind: 'gray', x0: 600, x1: 1500, y: 784, bed: 1050, roots: [{ x0: 690, x1: 840, up: 20 }, { x0: 930, x1: 1080, up: 20 }, { x0: 1170, x1: 1410, up: 70 }] }], theV: rows }] } };
  };
  const build = (f: (q: Q) => void, s: Setting = 'normal') => { const q = base(); f(q); return () => layDirect(threadFixtureLevel(V_TOY), q.L, s); };
  for (const s of BOTH) assert.doesNotThrow(build(() => {}, s));
  const roots = (L: DirectLayout, i: number, q: object) => Object.assign((L.beats[0].water![0].roots as object[])[i], q);
  const bad: Array<[RegExp, (q: Q) => void]> = [
    [/under 200 px to stroll in/, ({ r }) => (r.x1 = 760)],
    [/it is not all in one gray water/, ({ r }) => (r.x0 = 500)],
    [/his spear reaches 120 px over the water: 36 to 90/, ({ r }) => (r.reach = 120)],
    [/is on the V at x 1400-1500: there is one of him|is on the V at x 1300-1500/, ({ rows }) => rows.push({ x0: 1300, x1: 1500, reach: 52 })],
    [/rings at x 885 too: two warnings on beats of their own on one water/, ({ L }) => (L.beats[0].rings = [{ at: 885, up: 'otter' }])],
    [/he eats for 40 s: 3 to 14/, ({ r }) => (r.eat = 40)],
    [/cross from x 1490 to 1520/, ({ r }) => (r.cross = [1490, 1520])],
    [/the mud at x 700 is under 60 px wide/, ({ r }) => (r.mud = [{ x0: 700, x1: 740 }])],
    [/leaves him nowhere to stand/, ({ r }) => (r.mud = [{ x0: 610, x1: 1490 }])],
    [/no room for him between them/, ({ r }) => (r.mud = [{ x0: 700, x1: 800 }, { x0: 840, x1: 960 }])],
    [/the root at x 1170 is 58 px over the water, his reach 52: under it, or 14 px over it, or its bark says neither/, ({ L }) => roots(L, 2, { up: 58 })],
    [/the root at x 690 is wet and 80 px wide, under 90|the root at x 690 is wet and 8\d px wide/, ({ L }) => { const b = L.beats[0]; b.floors!.push({ x0: 860, x1: 900, y: 764, thin: 30 } as never); roots(L, 0, { x1: 780 }); b.floors!.pop(); (b.floors as object[]).push({ x0: 690, x1: 775, y: 764, thin: 40 }); (b.water![0].roots as object[]).splice(0, 1); }],
    [/the root he hangs from at x 700 is 130 px over the water: 142 .* or 164 and more/, ({ L }) => (L.beats[0].roots = [{ x0: 700, x1: 1000, floor: 764, up: 110, bare: true }])],
    [/the fruit at x 760 would land on a root/, ({ r }) => (r.fruit = [{ x: 760, up: 62 }])],
    [/the fruit at x 645 hangs 160 px over the water: no root near it to knock it down from/, ({ r }) => (r.fruit = [{ x: 645, up: 160 }])],
    [/the fruit at x 1450 would fall on the mud/, ({ r }) => { r.mud = [{ x0: 1420, x1: 1490 }]; r.fruit = [{ x: 1450, up: 62 }]; }],
    [/he gives the fruit back at x 1400, not on the bank within 60 px of his stretch/, ({ r }) => (r.gives = { x: 1400, floor: 714 })],
    [/he gives the fruit back at x 1530, to one who stands up to 400 px from it: 60 to 200/, ({ r }) => (r.gives = { x: 1530, floor: 714, near: 400 })],
    [/he gives the fruit back at x 1530, where no ground lies at y 700/, ({ r }) => (r.gives = { x: 1530, floor: 700 })],
    [/he prods 'calf' at x 2000, not in his stretch/, ({ r }) => (r.prods = { name: 'calf', x: 2000, from: 700 })],
  ];
  for (const [words, f] of bad) assert.throws(build(f), words);
  assert.ok(hangOf(52, 142) === 'still' && hangOf(52, 134) === 'never' && hangOf(52, 150) === 'never' && hangOf(52, 170) === 'clear');
  for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(V_TOY), vToyLayout(s), s)).errors, [], s); }
});

test('every picture paints, no frame makes a gradient, a filter or a clip, and the live game has none of it', () => {
  const g: object = new Proxy({}, {
    get: (_t, k) => (...a: unknown[]) => { a.forEach((v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(a.join(', ')); }); return String(k).startsWith('create') ? { addColorStop() {} } : undefined; },
    set: () => true,
  });
  for (const n of Object.keys(V_FRAMES) as VFrame[]) for (let i = 0; i < V_FRAMES[n].n; i++) assert.doesNotThrow(() => paintV(n, i, g as CanvasRenderingContext2D), n);
  assert.equal(threadFixtureConfig('the-v'), null);
  assert.equal(threadFixtureFor(V_TOY), null);
});

test('his wake ends clear of the light, whichever way he whips round; by night his eyes show where he rests, by day never', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = vRow('normal'), r = at(T.eOn[1] - 40, LOW), q = piece(r).now[4], w = r.e as unknown as { openW: { hushed(x: number): boolean } };
    run(r, 60, {});
    // (nothing has him here: had, he would be back at his flag, and this is about the wake)
    r.safe = true;
    // (a light that goes to and fro past him, as fast as one may, with room for him at both its sides)
    let f = 0, seen = 0, whips = 0, was = q.dir, tail = q.tail;
    const mid = (T.e[0] + T.e[1]) / 2, half = (T.e[1] - T.e[0]) / 2 - 90, light = () => mid + Math.sin((f / 30) * (140 / half)) * half;
    w.openW.hushed = (x) => Math.abs(x - light()) < 60;
    run(r, 900, {}, () => {
      if (q.dir !== was && Math.abs(q.v) > 60) { whips++; assert.ok(q.tail < 0.15, `frame ${f}: a wake ${q.tail} long at once`); }
      was = q.dir; tail = q.tail;
      if (q.there > 0 && tail > 0.08 && Math.abs(q.v) > 5) { seen++; for (let d = 0; d <= tail * WAKE_LONG + 30; d += 3) assert.ok(!w.openW.hushed(q.x - q.dir * d), `frame ${f}: lit ${d} px behind him, his wake ${Math.round(tail * WAKE_LONG)} px`); }
      f++;
    });
    assert.ok(seen > 60 && whips > 0, `his wake was there to see ${seen} frames, ${whips} whips round`);
    // his eyes: on the layer over the dark, at night alone
    const v = piece(r) as unknown as { nights: Array<{ x0: number; x1: number; top: number; bottom: number }>; nightAt(x: number, y: number): number; draw: TheVPiece['draw'] };
    const drawn = (x: number, since = -1) => { let n = 0; const ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? () => { n++; } : k === 'globalAlpha' ? 1 : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D; Object.assign(q, { x, there: 1, since, mode: 'stroll' }); v.draw(ctx, 'glow', (r.e as unknown as { pieceHost: PieceHost }).pieceHost); return n; };
    const open = T.light, under = (T.eOn[0] + T.eOn[1]) / 2;
    r.e.camera.x = open - 200;
    assert.equal(drawn(open) + drawn(under), 0, 'by day nothing');
    v.nights = [{ x0: T.e[0] - 400, x1: T.e[1] + 400, top: -400, bottom: 4000 }];
    assert.equal(v.nightAt(q.x, q.w.y), 1);
    assert.equal(drawn(open), 2, 'by night his head, and the ring it makes on the water');
    r.e.camera.x = under - 200;
    assert.equal(drawn(under), 1, 'under a root his eyes alone');
    assert.equal(drawn(under, 0.2), 0, 'and not while he pokes: he is seen by that');
  });
});

test('THE MUD BANK is one solid gray heap before the roots\' legs: no brown in it, nothing seen through its upper half (READ-2 on 6-2: a see-through brown one read as a stain)', () => {
  const colours: string[] = [], body: Array<[number, string]> = [];
  let grads = 0;
  const set = new Map<PropertyKey, unknown>();
  const g = new Proxy({}, {
    get: (_, k) => (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => { const n = grads++; return { addColorStop: (u: number, c: string) => { colours.push(c); if (n === 0) body.push([u, c]); } }; } : set.has(k) ? set.get(k) : () => undefined),
    set: (_, k, v) => { if ((k === 'fillStyle' || k === 'strokeStyle') && typeof v === 'string') colours.push(v); set.set(k, v); return true; },
  }) as unknown as CanvasRenderingContext2D;
  paintV('mudBank', 0, g);
  const rgba = (c: string) => (c[0] === '#' ? [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)) : c.match(/[\d.]+/g)!.map(Number));
  assert.ok(colours.length > 40, `${colours.length} colours`);
  // (brown: red well over blue; the old heap's paints were up to 0.46)
  for (const c of colours) { const [r, gr, b] = rgba(c); assert.ok((r - b) / Math.max(r, gr, b) <= 0.2, `${c} is brown`); }
  for (const [u, c] of body.filter(([u]) => u <= 0.4)) assert.equal(rgba(c)[3], 1, `see-through at ${u}: ${c}`);
  onToy(() => assert.ok(!piece(at(vRow('normal').dry[0] + 120, DRY)).layers.includes('back'), 'it is not laid behind the roots'));
});

test('THE MUD BANK in every hour: a cold one lays half of itself over the clay, a warm one nothing: it is never browner than by day (6-6 by night, 6-2 by its white morning)', () => {
  assert.equal(mudHour(null), null, 'by day: the plain clay');
  const seen = { cold: 0, warm: 0 };
  for (const [name, h] of Object.entries(SKY_HOURS)) {
    const q = mudHour(h);
    if (h.wood[2] > h.wood[0]) { seen.cold++; assert.deepEqual(q, [h.wood[0], h.wood[1], h.wood[2], h.wood[3] / 2], name); } else { seen.warm++; assert.equal(q, null, `${name}: warm wood over gray clay is brown`); }
  }
  assert.ok(seen.cold > 0 && seen.warm > 0, `${seen.cold} cold hours, ${seen.warm} warm ones`);
});
