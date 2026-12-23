/** THE HEAD (headRoll.ts, pieces/headPiece.ts; ENG-W7HEAD), on the real engine and its toy (7-89). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOWN, HEAD_TOY, headToyLayout } from './direct/headHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect } from './direct/lay.ts';
import { HEAD } from './headRoll.ts';
import type { HeadPiece } from './pieces/headPiece.ts';
import { ride } from '../../tools/inspect/headPlay.ts';

const BOTH = ['normal', 'easy'] as const;
function onToy<R>(s: (typeof BOTH)[number], fn: () => R): R { setDifficulty(s); DIRECT_LEVELS[HEAD_TOY] = { id: HEAD_TOY, layouts: [{ normal: headToyLayout('normal'), easy: headToyLayout('easy') }] }; try { return withFixtureConfig(threadFixtureLevel(HEAD_TOY), fn); } finally { delete DIRECT_LEVELS[HEAD_TOY]; setDifficulty('normal'); } }
function play() {
  const r = new RealPlay(HEAD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece; r.safe = false;
  const go = (secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); each?.(); } };
  let n = 0; while (k.on !== 'on' && n++ < 60) r.frame({ right: true }); assert.equal(k.on, 'on', 'he walks off his ledge and comes down on it'); go(0.8);
  /** the head at x on floor n, rolling at v */
  const put = (x: number, f: number, v = 0) => { Object.assign(k.ball, { x, y: DOWN.y[f] - HEAD.r, vx: v, vy: 0, air: false }); k.ball.hush(); Object.assign(r.p, { x, y: k.ball.top, vx: v, vy: 0, grounded: true }); r.frame({}); };
  return { r, k, b: () => k.ball, go, put, did: (w: string) => k.log.filter((q) => q.what === w).length };
}

test('A BREATH LATER: he leans, its eyes go there at once, and it goes only a breath after; it rolls on when he leans no more', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(), x = q.b().x; let t = 0; while (q.b().vx < 10 && t < 3) { q.r.frame({ right: true }); t += 1 / 30; }
    assert.ok(Math.abs(t - HEAD.late[s]) < 0.09, `${s}: after ${t.toFixed(2)} s`); assert.ok(Math.abs(q.b().x - x) < 3);
    q.go(0.1, { right: true }); const v = q.b().vx; q.go(HEAD.late[s] - 0.07); assert.ok(q.b().vx > v + 100, 'what he said before he let go still comes'); const w = q.b().vx; q.go(0.3); assert.ok(q.b().vx > w - 60, 'and it is heavy: it rolls on');
  });
});

test('HE STAYS ON TOP by himself, over its middle, in every fall and off every wall; a hop is his own hop, and it is under him when he comes down', () => {
  onToy('normal', () => {
    const q = play(); let worst = 0; const see = () => { if (q.k.on === 'on' || q.k.on === 'hop') worst = Math.max(worst, Math.abs(q.r.p.x - q.b().x)); if (q.k.on === 'on') assert.ok(Math.abs(q.r.p.y - q.b().top) < 45, `${Math.round(q.r.p.y - q.b().top)} px off its top`); };
    q.go(5, { right: true }, see); q.go(4, { left: true }, see); assert.ok(worst < 14, `${worst.toFixed(0)} px`); assert.ok(q.did('thump') >= 2 && q.did('wall') >= 2);
    q.put(350, 4, 250); q.r.frame({ press: true, jump: true, right: true }); let up = 0; q.go(0.25, { jump: true, right: true }, () => { up = Math.max(up, q.b().top - q.r.p.y); }); q.go(0.6, { right: true }, () => { up = Math.max(up, q.b().top - q.r.p.y); }); assert.ok(up > 80 && q.k.on === 'on', `${Math.round(up)} px up, ${q.k.on}`);
  });
});

test('THE BEAMS: over the low one with a hop, under the high one with a slide; standing, either has him off, no heart, and within four seconds it has him up again and lets him by', () => {
  onToy('normal', () => {
    // (his thumb held on while he is off it, either way: he sits, and it comes)
    for (const pad of [{ left: true }, { right: true }, { right: true, jump: true, press: true }] as Pad[]) for (const i of [0, 1, 2]) { const z = play(), m = z.k.row.beams![i], v = i ? -280 : 280; z.put(m.x - Math.sign(v) * 85, [2, 3, 7][i], v); z.go(0.35); let t = 0; while (z.k.on !== 'on' && t < 6) { z.r.frame(pad); t += 1 / 30; } assert.ok(z.did('beam') === 1 && t < 3.3, `beam ${i}: ${t.toFixed(1)} s`); }
    const [low, high] = [q0(0), q0(1)]; function q0(i: number) { return (q: ReturnType<typeof play>) => q.k.row.beams![i]; }
    for (const [at, f, v, pad, said] of [[low, 2, 280, { jump: true }, 'over'], [high, 3, -280, { down: true }, 'under']] as const) {
      const q = play(), m = at(q); q.put(m.x - Math.sign(v) * 85, f, v); if (said === 'over') q.r.frame({ press: true, jump: true }); q.go(0.6, pad); assert.ok(q.did(said) === 1 && q.did('beam') === 0, said);
      const z = play(), hp = z.r.p.hp; z.put(m.x - Math.sign(v) * 85, f, v); z.go(0.5); assert.equal(z.did('beam'), 1); let t = 0; while (z.k.on !== 'on' && t < 6) { z.r.frame({}); t += 1 / 30; } assert.ok(t < 3.6 && z.r.p.hp === hp, `${t.toFixed(1)} s`);
      z.go(3, v > 0 ? { right: true } : { left: true }); assert.equal(z.did('beam'), 1, 'not the same beam twice');
    }
  });
});

test('WHO LEANS EARLY gets down quicker; who only looks at the floor he is on gets down too, and so does he who sees no beam; the high road is for the early one', () => {
  for (const s of BOTH) {
    const slow = ride('follows', s), quick = ride('thinks', s), blind = ride('follows', s, { beams: 0 }), high = ride('high', s);
    for (const [n, q] of Object.entries({ slow, quick, blind, high })) assert.ok(q.down && q.t < 40, `${s} ${n}: ${q.t.toFixed(1)} s`);
    assert.ok(quick.t < slow.t - (s === 'easy' ? 0.8 : 1.5), `${s}: ${quick.t.toFixed(1)} against ${slow.t.toFixed(1)}`); assert.equal(slow.gong, 0);
    console.log(`    ${s}: follows ${slow.t.toFixed(1)} s, thinks ${quick.t.toFixed(1)}, sees no beam ${blind.t.toFixed(1)}, high road ${high.t.toFixed(1)} (gong ${high.gong}, smashed ${high.smashed})`);
  }
});

test('a bad one throws, in words', () => {
  const bad = (f: (L: ReturnType<typeof headToyLayout>) => void, say: RegExp) => { const L = headToyLayout('normal'); f(L); assert.throws(() => layDirect(threadFixtureLevel(HEAD_TOY), L, 'normal'), say); }, h = (L: ReturnType<typeof headToyLayout>) => L.beats[0].heads![0];
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEAD_TOY), headToyLayout(s), s));
  bad((L) => { h(L).floor += 20; }, /no floor under all of it/); bad((L) => { h(L).x1 += 100; }, /720 px across: 400 to 640/); bad((L) => { h(L).beams![0].y1 += 30; }, /the head itself does not go under it/); bad((L) => { h(L).beams![0].y0 -= 40; h(L).beams![0].y1 -= 20; }, /neither for a hop/);
  bad((L) => { h(L).crumbs![0].x = 800; }, /stands on nothing/); bad((L) => { L.beats[0].heads!.push(h(L)); }, /one a level/);
});
