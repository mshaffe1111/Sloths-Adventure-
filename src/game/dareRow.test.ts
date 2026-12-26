/**
 * 5-5's pieces in the real engine (ENG-W5F; direct/lay.ts Beat.posts, .steam, .basketRows; pieces/darePiece.ts; toys direct/dareHarness.ts
 * 5-75 to 5-79): the maker lays every toy on both settings and refuses a bad row in words; the level check finds the way; a post taken, planted
 * and lived through (a lost life, the phone app killed and opened again); Easy's bud; the steam's real ride against its promise; the hooks.
 * The bots are in dareBots.test.ts, the rules in w5Dare.test.ts.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { BASKET_TOY, BREATH_ROW, BREATH_TOY, DARE_ROW, DARE_TOY, DARE_TOYS, POSTS_ROW, POSTS_TOY, STEAM_ROW, STEAM_TOY } from './direct/dareHarness.ts';
import { FALL_ROW, FALL_TOY, fallToyLayout } from './direct/fallHarness.ts';
import { withFixtureConfig, RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { playedRoute } from './stageTime.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { clearFlag, flagFor } from './flagResume.ts';
import { mergeBest } from './stageBest.ts';
import { confirmHeard, forgetSent, tipKept } from './tipMemory.ts';
import { DARE_TEACH, steamPeriod } from './w5Dare.ts';
import { W5_DOT_LINES, W5_THING_TIPS } from './w5Lines.ts';
import { FIRST_OF } from './dotTips.ts';
import type { DarePiece } from './pieces/darePiece.ts';

type S = 'normal' | 'easy';
const G = 900;
interface Eng { checkpoint: { x: number; y: number }; moments: string[]; loseLife(r: string): void; buildStats(w: boolean, s: number): { orchids?: { got: number; of: number } }; pieces: Array<{ kind: string }>; start(): void; respawnAtCheckpoint(r: string): void; currentStage: { checkpoints: Array<{ x: number; reached: boolean; closed?: true }> }; guide(t: string, ...a: unknown[]): unknown }
const eng = (r: RealPlay) => r.e as unknown as Eng;
const dare = (r: RealPlay) => eng(r).pieces.find((q) => q.kind === 'dare') as unknown as DarePiece;
function play(id: string, s: S, then?: (r: RealPlay) => void): RealPlay {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: DARE_TOYS[id]('normal'), easy: DARE_TOYS[id]('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => { const r = new RealPlay(id, 1); then?.(r); return r; });
  } finally {
    delete DIRECT_LEVELS[id];
  }
}
const run = (r: RealPlay, secs: number, pad: Pad = {}) => { for (let i = 0; i < Math.round(secs * 30); i++) r.frame({ ...pad }); };
const takeAt = (r: RealPlay, x: number, y = G) => { r.stand(x, y); run(r, 0.7); run(r, 1.1, { down: true }); run(r, 0.3); };
const lose = (r: RealPlay) => { eng(r).respawnAtCheckpoint('pit'); run(r, 0.6); };

test('every toy is laid on both settings, the level check finds its way, and its time can be told', () => {
  for (const id of Object.keys(DARE_TOYS)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(id), DARE_TOYS[id](s), s);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${id} ${s}: ${JSON.stringify(v).slice(0, 300)}`);
    assert.ok(Number.isFinite(playedRoute(st as never)?.seconds ?? NaN), `${id} ${s}: no route in time`);
  }
});

test('a bad row is refused in words (each planted)', () => {
  const bad = (id: string, change: (l: DirectLayout) => void) => () => { const l = structuredClone(DARE_TOYS[id]('normal')); change(l); layDirect(threadFixtureLevel(id), l, 'normal'); };
  assert.throws(bad(POSTS_TOY, (l) => { l.beats[0].posts![0].x = 1030; }), /golden post at 1030: no hard floor/);
  assert.throws(bad(POSTS_TOY, (l) => { l.beats[1].posts!.push({ x: 1300, floor: G }); }), /number 3 in a row/);
  assert.throws(bad(POSTS_TOY, (l) => { l.beats[0].stumps = [{ x: POSTS_ROW.a + 60, floor: G }]; }), /the stump at/);
  assert.throws(bad(DARE_TOY, (l) => { l.beats[4].flags = []; }), /wilted post at \d+ has no real rest/);
  assert.throws(bad(STEAM_TOY, (l) => { l.beats[1].steam![0].top = 1000; }), /no ride/);
  assert.throws(bad(BREATH_TOY, (l) => { l.beats[1].floors = []; }), /no hard floor/);
  assert.throws(bad(BASKET_TOY, (l) => { l.beats[1].basketRows![0].baskets[1].x += 160; }), /leaves him short of/);
  // (a bloom over water leans on a plain flag, never on a post he may pick away)
  assert.throws(bad(POSTS_TOY, (l) => { l.waterY = 1000; l.beats[0].blooms = [{ x: 1120, y: 940 }]; }), /the bloom at 1120 is over water/);
  assert.doesNotThrow(bad(POSTS_TOY, (l) => { l.waterY = 1000; l.beats[0].blooms = [{ x: 1120, y: 940 }]; l.beats[0].posts = []; l.beats[0].flags = [{ x: 620, floor: G }]; }));
  assert.throws(bad(STEAM_TOY, (l) => { l.beats[0].says = [{ x: 300, text: 'x', on: 'orchid:taken' }]; }), /no moment/);
});

test('a kept post saves him as a flag does; taken, he comes back to the one before; the orchid stays his through a lost life', () => {
  const r = play(POSTS_TOY, 'normal');
  r.stand(POSTS_ROW.a, G); run(r, 0.4);
  assert.equal(eng(r).checkpoint.x, POSTS_ROW.a);
  takeAt(r, POSTS_ROW.b);
  assert.deepEqual(dare(r).count, { picked: 1, carries: 1, of: 2 });
  assert.equal(eng(r).checkpoint.x, POSTS_ROW.a, 'the save before it');
  lose(r);
  assert.ok(Math.abs(r.p.x - POSTS_ROW.a) < 3, `back at the first post (${r.p.x})`);
  assert.deepEqual(dare(r).count, { picked: 1, carries: 1, of: 2 });
  r.stand(POSTS_ROW.b, G); run(r, 0.6);
  assert.equal(eng(r).checkpoint.x, POSTS_ROW.a, 'a bare post saves nobody');
  // (and with both gone, the start)
  takeAt(r, POSTS_ROW.a);
  lose(r);
  assert.ok(Math.abs(r.p.x - 160) < 3);
  assert.deepEqual(eng(r).buildStats(true, 3).orchids, { got: 2, of: 2 });
});

test('waking at a post, or coming down on it, with a finger held down takes nothing', () => {
  const r = play(POSTS_TOY, 'normal');
  r.stand(POSTS_ROW.a, G); run(r, 0.4);
  eng(r).respawnAtCheckpoint('pit'); run(r, 5, { down: true });
  r.stand(POSTS_ROW.a, G - 90); r.p.grounded = false; run(r, 4, { down: true });
  assert.equal(dare(r).count.picked, 0);
  assert.equal(eng(r).checkpoint.x, POSTS_ROW.a);
});

test('picking, he stands beside the post, facing it, from whichever side he came; standing there or walking by, nobody is moved', () => {
  for (const [from, side] of [[0, -1], [-14, -1], [20, 1]] as const) {
    const r = play(POSTS_TOY, 'normal');
    r.stand(POSTS_ROW.a + from, G); run(r, 0.8);
    assert.equal(Math.round(r.p.x), POSTS_ROW.a + from, 'standing');
    run(r, 0.7, { down: true });
    assert.equal(dare(r).count.picked, 0);
    assert.ok(Math.abs(r.p.x - POSTS_ROW.a - side * 27) < 3, `from ${from}: at ${Math.round(r.p.x - POSTS_ROW.a)}`);
    assert.equal(r.p.facing, -side);
    run(r, 0.5, { down: true });
    assert.equal(dare(r).count.picked, 1);
  }
});

test('Easy: a taken post saves him once more, then no more', () => {
  const r = play(POSTS_TOY, 'easy');
  r.stand(POSTS_ROW.a, G); run(r, 0.4);
  takeAt(r, POSTS_ROW.b);
  assert.equal(dare(r).posts[1].phase, 'bud');
  lose(r);
  assert.ok(Math.abs(r.p.x - POSTS_ROW.b) < 3, 'once more');
  assert.equal(dare(r).posts[1].phase, 'bare');
  lose(r);
  assert.ok(Math.abs(r.p.x - POSTS_ROW.a) < 3, 'then the one before');
  assert.equal(dare(r).count.carries, 1);
});

test('put back at a post that is his rest, its moment comes once he stands there: never at a flag, a picked post or the bud; its line once a save', () => {
  const RESTED = 'orchid:rested', SAY = 'A line of the level.';
  const has = (r: RealPlay) => eng(r).moments.includes(RESTED);
  const back = (r: RealPlay) => { eng(r).respawnAtCheckpoint('pit'); assert.ok(!has(r), 'not in the put-back itself'); run(r, 0.4); assert.ok(!has(r), 'nor before he has stood there'); run(r, 0.6); };
  const toy = (id: string, s: S) => { const L = DARE_TOYS[id](s); L.beats[0].says = [...(L.beats[0].says ?? []), { x: 40, text: SAY, story: 'Pokey', on: RESTED }]; return L; };
  const start = (id: string, s: S): RealPlay => {
    setDifficulty(s);
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: toy(id, 'normal'), easy: toy(id, 'easy') }] };
    try { return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); } finally { delete DIRECT_LEVELS[id]; }
  };
  const said = (r: RealPlay): number => { let n = 0; const e = r.e as unknown as { sayLaid(t: string, ...a: unknown[]): unknown }, was = e.sayLaid.bind(e); e.sayLaid = (t, ...a) => { if (t === SAY) n++; return was(t, ...a); }; (r as unknown as { saidN: () => number }).saidN = () => n; return n; };
  const count = (r: RealPlay) => (r as unknown as { saidN: () => number }).saidN();
  forgetSent();
  // (the start, then a kept post: only the post; and the line is said there, once, though he is put back twice)
  let r = start(POSTS_TOY, 'normal'); said(r);
  back(r); assert.ok(!has(r), 'the start is no post');
  r.stand(POSTS_ROW.b, G); run(r, 0.4); back(r);
  assert.ok(has(r) && Math.abs(r.p.x - POSTS_ROW.b) < 1, 'put back at the post');
  eng(r).respawnAtCheckpoint('pit'); run(r, 1.2);
  assert.equal(count(r), 1);
  confirmHeard(SAY); // (as the page does once its bubble has been up: dotSay.ts)
  assert.ok(tipKept(POSTS_TOY, `tip:${SAY}`));
  // (a second play of the stage in the same save: the moment comes, the line does not)
  r = start(POSTS_TOY, 'normal'); said(r); r.stand(POSTS_ROW.a, G); run(r, 0.4); back(r);
  assert.ok(has(r)); assert.equal(count(r), 0, 'once a save');
  // (a plain flag; a picked post)
  r = start(POSTS_TOY, 'normal'); r.stand(POSTS_ROW.flag, G); run(r, 0.4); back(r); assert.ok(!has(r), 'a flag is no post');
  r = start(POSTS_TOY, 'normal'); takeAt(r, POSTS_ROW.a); back(r); assert.ok(!has(r), 'picked, it is no rest');
  // (Easy: the bud saves him, and says nothing)
  r = start(POSTS_TOY, 'easy'); takeAt(r, POSTS_ROW.a); back(r); assert.ok(Math.abs(r.p.x - POSTS_ROW.a) < 1 && !has(r), 'the bud');
  // (a real drop whose price is his last rest, fallPrice.ts: back at the post, the line said; one whose price is a heart: on his ledge, not a word)
  for (const s of ['normal', 'easy'] as const) for (const price of ['rest', 'heart'] as const) {
    forgetSent(); localStorage.removeItem(`sloth_tips_${FALL_TOY}`); setDifficulty(s);
    const L = (q: S) => { const l = fallToyLayout(q), d = l.beats.find((b) => b.fall === 'rest')!; d.fall = price; l.beats[0].says = [{ x: 40, text: SAY, story: 'Pokey', on: RESTED }]; return l; };
    DIRECT_LEVELS[FALL_TOY] = { id: FALL_TOY, layouts: [{ normal: L('normal'), easy: L('easy') }] };
    try { r = withFixtureConfig(threadFixtureLevel(FALL_TOY), () => new RealPlay(FALL_TOY, 1)); } finally { delete DIRECT_LEVELS[FALL_TOY]; }
    said(r); r.safe = false;
    r.stand(FALL_ROW.post, FALL_ROW.y); run(r, 0.4); r.stand(FALL_ROW.gaps.rest[0] - 30, FALL_ROW.y); run(r, 0.3);
    const lives = (r.e as unknown as { lives: number }).lives;
    r.fly((FALL_ROW.gaps.rest[0] + FALL_ROW.gaps.rest[1]) / 2, FALL_ROW.height - 60, 0, 400, 0); run(r, 2);
    assert.equal((r.e as unknown as { lives: number }).lives, lives, `${s} ${price}: no life lost`);
    assert.equal(Math.abs(r.p.x - FALL_ROW.post) < 1, price === 'rest', `${s} ${price}: ${r.p.x}`);
    assert.deepEqual([has(r), count(r)], price === 'rest' ? [true, 1] : [false, 0], `${s} ${price}`);
  }
  // (a woken wilted post is a rest)
  r = start(DARE_TOY, 'normal'); takeAt(r, DARE_ROW.a); takeAt(r, DARE_ROW.wilted, 1010); back(r);
  assert.ok(Math.abs(r.p.x - DARE_ROW.wilted) < 1 && has(r), 'the woken post');
  forgetSent();
});

test('GIVE ONE BACK: a wilted post sleeps for who carries none; planted it saves him, and that orchid leaves his count', () => {
  const r = play(DARE_TOY, 'normal');
  const y = DARE_ROW.farY;
  const flag = r.stage.checkpoints!.filter((c) => !c.post).at(-1)!.x;
  r.stand(flag, y); run(r, 0.4);
  takeAt(r, DARE_ROW.wilted, y);
  assert.equal(dare(r).posts[2].phase, 'bare', 'nothing to plant');
  assert.equal(eng(r).checkpoint.x, flag, 'and it saves nobody');
  takeAt(r, DARE_ROW.a);
  assert.ok(eng(r).moments.includes('orchid:carried') && eng(r).moments.includes('orchid:taken'));
  takeAt(r, DARE_ROW.wilted, y);
  assert.equal(dare(r).posts[2].phase, 'planted');
  assert.deepEqual(dare(r).count, { picked: 1, carries: 0, of: 2 });
  assert.equal(eng(r).checkpoint.x, DARE_ROW.wilted);
  assert.ok(!eng(r).moments.includes('orchid:carried') && eng(r).moments.includes('orchid:planted'), 'the last line waits on what he carries now');
  lose(r);
  assert.ok(Math.abs(r.p.x - DARE_ROW.wilted) < 3, 'it saves him from then on');
});

test('the phone app killed and opened again: the rest, the orchids and the planted post are as he left them; an older save still opens', () => {
  const app = (on: boolean) => { const g = globalThis as { Capacitor?: unknown }; if (on) g.Capacitor = { isNativePlatform: () => true }; else delete g.Capacitor; };
  app(true);
  try {
    clearFlag();
    const again = () => { let b!: RealPlay; b = play(DARE_TOY, 'normal', (q) => { eng(q).start(); }); run(b, 0.3); return b; };
    // (taken past a flag: back at the flag, the orchid his)
    let a = play(DARE_TOY, 'normal');
    a.stand(DARE_ROW.flag, G); run(a, 0.4);
    takeAt(a, DARE_ROW.b);
    assert.equal(flagFor(DARE_TOY)!.x, DARE_ROW.flag, 'the kept flag is the one before');
    let b = again();
    assert.ok(Math.abs(b.p.x - DARE_ROW.flag) < 3, `opened at the flag (${b.p.x})`);
    assert.deepEqual(dare(b).count, { picked: 1, carries: 1, of: 2 });
    b.stand(DARE_ROW.b, G); run(b, 0.6);
    assert.equal(eng(b).checkpoint.x, DARE_ROW.flag, 'its post is still bare');
    // (planted, then killed)
    takeAt(b, DARE_ROW.wilted, DARE_ROW.farY);
    b = again();
    assert.ok(Math.abs(b.p.x - DARE_ROW.wilted) < 3);
    assert.deepEqual(dare(b).count, { picked: 1, carries: 0, of: 2 });
    run(b, 1.2);
    assert.ok(!eng(b).moments.includes('orchid:rested'), 'opened again at his post, he was not put back by a fall');
    // (Easy's bud is not spent by the phone)
    clearFlag();
    a = play(DARE_TOY, 'easy'); a.stand(DARE_ROW.flag, G); run(a, 0.4); takeAt(a, DARE_ROW.b);
    b = play(DARE_TOY, 'easy', (q) => { eng(q).start(); });
    assert.equal(dare(b).posts[1].phase, 'bud');
    // (every orchid taken with no flag behind: nothing is kept, and the stage starts whole)
    clearFlag();
    a = play(POSTS_TOY, 'normal'); takeAt(a, POSTS_ROW.a);
    assert.equal(flagFor(POSTS_TOY), null);
    // (an older save's flag has no posts in it)
    clearFlag();
    a = play(DARE_TOY, 'normal'); a.stand(DARE_ROW.flag, G); run(a, 0.4);
    const raw = JSON.parse(localStorage.getItem('sloth_flag_resume')!);
    delete raw.run.posts;
    localStorage.setItem('sloth_flag_resume', JSON.stringify(raw));
    b = again();
    assert.ok(Math.abs(b.p.x - DARE_ROW.flag) < 3);
    assert.equal(dare(b).count.picked, 0);
  } finally {
    clearFlag();
    app(false);
  }
});

test('the saved result keeps the most he carried home; a record without the field, and a stage without posts, are as they were', () => {
  const old = { completed: true, stars: 2, highScore: 10, bestTime: 90 };
  const run1 = { stars: 1, score: 5, time: 100 };
  assert.ok(!('orchids' in mergeBest(old, run1, 'normal')));
  const a = mergeBest(old, { ...run1, orchids: 2 }, 'normal');
  assert.equal(a.orchids, 2);
  assert.equal(mergeBest(a, { ...run1, orchids: 1 }, 'normal').orchids, 2);
  assert.equal(mergeBest(a, run1, 'normal').orchids, 2);
});

test('the real ride: from the pot\'s bark a steady column carries an open leaf over the high ledge; with the leaf shut it lifts nobody', () => {
  for (const s of ['normal', 'easy'] as const) for (const leaf of [true, false]) {
    const r = play(STEAM_TOY, s);
    r.stand(STEAM_ROW.x, STEAM_ROW.hollow); run(r, 0.3);
    r.frame({ press: true, jump: true });
    let best = Infinity;
    for (let i = 0; i < 180; i++) { r.frame({ jump: leaf }); best = Math.min(best, r.p.y); }
    if (leaf) assert.ok(best < STEAM_ROW.high - 60, `${s}: up to ${Math.round(best)}`);
    else assert.ok(best > STEAM_ROW.high + 200, `${s}: planted, no leaf: ${Math.round(best)}`);
  }
});

test('in the real engine a breathing pot lets nobody down unwarned: in from the ledge at any moment of its pour, he is still over the far ledge as it rests', () => {
  const id = BREATH_TOY, x0 = BREATH_ROW.pits[0];
  const r = play(id, 'normal'), d = dare(r), pot = d.laid.steams[0], b = pot.breath!, from = b.rest + b.rattle + b.rise;
  let n = 0;
  for (let t = from; t < from + b.high + b.ease + b.low; t += 0.4) {
    r.stand(x0 - 10, G);
    Object.assign(r.p, { grounded: false, vx: 285, vy: 0, jumpsLeft: 1 });
    d.steams[0] = { ...d.steams[0], t: steamPeriod(pot) + t };
    r.frame({ press: true, jump: true, right: true });
    let i = 0, sank = NaN;
    for (; i < 600 && !r.p.grounded; i++) {
      const phase = t + i / 30 >= from + b.high + b.ease + b.low + b.thin;
      if (phase && Number.isNaN(sank)) sank = r.p.y;
      // (over the middle till it sinks, then on to the far side, the leaf held)
      r.frame({ jump: true, ...(phase ? { right: true } : pot.x - r.p.x > 20 ? { right: true } : pot.x - r.p.x < -20 ? { left: true } : {}) });
    }
    assert.ok(sank < G - 60, `in at ${t.toFixed(1)}: let go at ${Math.round(sank)}, over the ledge at ${G}`);
    assert.ok(r.p.grounded && r.p.y <= G && r.p.x > x0 + 400, `in at ${t.toFixed(1)}: down at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`);
    n++;
  }
  assert.ok(n > 10);
});

test('the high road: in as it starts to pour he gets over the high ledge, in late he does not (step in early for the high road, late for the low)', () => {
  const r = play(BREATH_TOY, 'normal'), d = dare(r), pot = d.laid.steams[0], b = pot.breath!, from = b.rest + b.rattle + b.rise;
  const best = (t: number) => {
    r.stand(BREATH_ROW.pits[0] - 10, G);
    Object.assign(r.p, { grounded: false, vx: 285, vy: 0, jumpsLeft: 1 });
    d.steams[0] = { ...d.steams[0], t: steamPeriod(pot) + t };
    r.frame({ press: true, jump: true, right: true });
    let y = G;
    for (let i = 0; i < 100; i++) { r.frame({ jump: true, ...(pot.x - r.p.x > 20 ? { right: true } : pot.x - r.p.x < -20 ? { left: true } : {}) }); y = Math.min(y, r.p.y); }
    return y;
  };
  assert.ok(best(from) < BREATH_ROW.shelfY - 40, `early: ${Math.round(best(from))}`);
  assert.ok(best(from + b.high + b.ease) > BREATH_ROW.shelfY, `late: ${Math.round(best(from + b.high + b.ease))}`);
});

test('restartRoom: the pots in the box start again, those outside go on, and no post is undone', () => {
  const r = play(BREATH_TOY, 'normal'), d = dare(r);
  run(r, 4);
  const [a, b] = d.steams.map((q) => q.t);
  assert.ok(a > 3 && b > 3);
  d.restartRoom({ x0: 0, x1: 1500, y0: 0, y1: 1400 }, 0);
  assert.deepEqual([d.steams[0].t, d.steams[1].t], [0, b]);
  const q = play(POSTS_TOY, 'normal');
  takeAt(q, POSTS_ROW.a);
  dare(q).restartRoom({ x0: 0, x1: 9000, y0: 0, y1: 9000 }, 0);
  assert.equal(dare(q).count.picked, 1);
});

test('the steam\'s card leaves as soon as he has ridden once, not before', () => {
  const r = play(STEAM_TOY, 'normal'), gone: string[] = [];
  (r.e as unknown as { callbacks: { onGuide?: (t: string, ms: number, passed?: boolean) => void } }).callbacks.onGuide = (t, _ms, passed) => { if (passed) gone.push(t); };
  r.stand(STEAM_ROW.x, STEAM_ROW.hollow); run(r, 1);
  r.frame({ press: true, jump: true }); run(r, 0.5, { jump: true });
  assert.deepEqual(gone.filter((t) => t === DARE_TEACH.warmSteam), [], 'only just up');
  run(r, 2.5, { jump: true });
  assert.deepEqual(gone.filter((t) => t === DARE_TEACH.warmSteam), [DARE_TEACH.warmSteam], `once (${Math.round(r.p.y)})`);
});

test('Dot says each line where its piece comes into view, the words held once, each a thing of its own', () => {
  const said: string[] = [];
  const r = play(DARE_TOY, 'normal', (q) => { const e = eng(q), g = e.guide.bind(e); e.guide = (t, ...a) => { said.push(t); return g(t, ...a); }; });
  r.stand(DARE_ROW.a - 400, G); run(r, 0.2);
  assert.equal(said.join('|'), DARE_TEACH.post);
  r.stand(DARE_ROW.wilted - 300, DARE_ROW.farY); run(r, 0.3);
  assert.ok(!said.includes(DARE_TEACH.plant), 'he carries none: Dot says nothing at a wilted post');
  takeAt(r, DARE_ROW.a);
  r.stand(DARE_ROW.wilted - 300, DARE_ROW.farY); run(r, 0.3);
  assert.ok(said.includes(DARE_TEACH.plant));
  r.stand(DARE_ROW.pit1 - 60, G); run(r, 0.3);
  assert.ok(said.includes(DARE_TEACH.warmSteam));
  // (planted, its card comes down that moment; and her card is told to keep off the pot near him: sideways it lay across the rattling lid)
  const gone: string[] = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, ms: number, passed?: boolean) => void } }).callbacks;
  cb.onGuide = (t, _ms, passed) => { if (passed) gone.push(t); };
  takeAt(r, DARE_ROW.wilted, DARE_ROW.farY);
  assert.ok(gone.includes(DARE_TEACH.plant), 'the planting card goes as the post wakes');
  r.stand(DARE_ROW.pit1 - 60, G); run(r, 0.1);
  const keep: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  dare(r).guideWants(keep);
  const pot = dare(r).laid.steams[0];
  assert.ok(keep.some((b) => b.x0 < pot.x - 90 && b.x1 >= pot.x && b.y0 < pot.floor - 150 && b.y1 === pot.floor), JSON.stringify(keep));
  for (const id of ['w5.post', 'w5.warmSteam', 'w5.plant']) assert.ok(W5_DOT_LINES.some((l) => l[0] === id) && W5_THING_TIPS.has(id) && FIRST_OF[id], id);
});
