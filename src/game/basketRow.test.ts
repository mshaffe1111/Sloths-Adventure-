/**
 * TWO IN ONE BASKET, THE OTTERS WHO LOOK, THE QUEUE, THE SITTER (basketRow.ts, pieces/basketPiece.ts; ENG-W6BASKET), on the real engine and its toys (6-77, 6-78).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { basketRow, CRUX_TOY, cruxRow, cruxToyLayout, lunchToyLayout, LUNCH_TOY, QUEUE_TOY, queueRow, queueToyLayout, TRICKS_TOY, tricksRow, tricksToyLayout, DASH_AT, DASH_TOY, dashToyLayout } from './direct/basketHarness.ts';
import { clearRun, darkAt, inLight, lightAt, litSpans, longestWait } from './basketLight.ts';
import { PLANK_TOY, plankRow, plankToyLayout } from './direct/plankHarness.ts';
import { BASKET, BASKET_BROKE, BASKET_CAUGHT, BASKET_GIFT, BASKET_ROLLED, BASKET_IN, BASKET_LOOKED, feetOf, floorUnder, LOOK, lookTimes, NAP, NAP_PETAL, breathUp, DASH, dashSpare, NEAR, queueNeeds, shuffleEnd, SITTER_SEEN, spearTimes, type LunchRow, type NapRow } from './basketRow.ts';
import { BASKET_FRAMES, paintBasket, type BasketFrame } from './basketArt.ts';
import { APART } from './ringsUp.ts';
import { PHYS } from './physics.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import type { BasketPiece } from './pieces/basketPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { BASKET_SKILL } from '../../tools/inspect/basketSkill.ts';
import type { Platform } from './types.ts';

type Setting = 'normal' | 'easy';
/** the top of the roll's hill (y) */
const LAND_TOP = 770 - 176;
const BOTH = ['normal', 'easy'] as const, LAYS = { [LUNCH_TOY]: lunchToyLayout, [QUEUE_TOY]: queueToyLayout, [CRUX_TOY]: cruxToyLayout, [TRICKS_TOY]: tricksToyLayout, [DASH_TOY]: dashToyLayout } as Record<string, (s: Setting) => DirectLayout>;
function onToy<T>(id: string, fn: () => T): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: LAYS[id]('normal'), easy: LAYS[id]('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
type E = { pieces: Array<{ kind: string }>; moments: string[]; lives: number; platforms: Array<{ x: number; y: number; width: number; art?: string }> };
const eng = (r: RealPlay) => r.e as unknown as E;
const piece = (r: RealPlay): BasketPiece => eng(r).pieces.find((q) => q.kind === 'basket') as unknown as BasketPiece;
const run = (r: RealPlay, secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); each?.(); } };
const put = (r: RealPlay, x: number, y: number) => { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; };
/** him in the basket at (x, y), standing still, on a fresh stage */
function worn(id: string, x: number, y = 764): RealPlay {
  const r = new RealPlay(id, 1);
  r.safe = false;
  put(r, x, y - 4);
  run(r, 0.4);
  assert.ok(piece(r).worn, `he stepped into the basket at x ${x}`);
  return r;
}
const till = (r: RealPlay, what: () => boolean, pad: Pad = {}, secs = 12) => { let n = 0; while (!what() && n++ < secs * 30) r.frame(pad); assert.ok(what(), `it came within ${secs} s, him at x ${Math.round(r.p.x)}`); return n / 30; };
/** the row he is on, him shuffled a little way into its stretch */
function watched(s: Setting, k: 0 | 1 = 1): { r: RealPlay; w: BasketPiece; row: BasketPiece['rows'][number] } {
  const T = basketRow(s), q = k ? T.b : T.a, r = worn(LUNCH_TOY, q.basket), w = piece(r), row = w.rows[k];
  till(r, () => r.p.x > q.x0 + 30, { right: true });
  return { r, w, row };
}

test('the looks: ears first, then the turn, then free; "freeze" and "move" never within 1.2 s of each other (Easy 2)', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(LUNCH_TOY, () => {
      const { r, row } = watched(s), saw: Array<[string, number]> = [];
      run(r, 20, {}, () => { const l = saw[saw.length - 1]; if (l?.[0] === row.phase) l[1]++; else saw.push([row.phase, 1]); });
      assert.match(saw.map(([p]) => p).join(' '), /^free ears look free ears look free ears look/, `${s}`);
      const secs = (p: string) => Math.min(...saw.slice(1, -1).filter(([q]) => q === p).map(([, n]) => n / 30));
      assert.ok(secs('ears') >= LOOK.ears[s] - 0.07, `${s}: ears for ${secs('ears')} s`);
      assert.ok(secs('ears') + secs('look') >= APART[s] - 0.07 && secs('free') >= APART[s] - 0.07, `${s}: freeze to move ${secs('ears') + secs('look')}, move to freeze ${secs('free')}`);
      assert.ok(secs('ears') + secs('look') < 5, 'he who is still waits under 5 s');
    });
  }
  // (Easy is never harder or slower in any number)
  const n = lookTimes({}, false), e = lookTimes({}, true);
  assert.ok(e.ears >= n.ears && e.look <= n.look && e.free >= n.free && e.first >= n.first && e.grace >= n.grace, 'Easy: a longer warning, a shorter look, more time');
});

test('nobody looks till he is there, and the clock waits for him again when he has gone', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const T = basketRow('normal'), r = worn(LUNCH_TOY, T.b.basket), w = piece(r);
    run(r, 6);
    assert.ok(Number.isNaN(w.rows[1].clock), 'in a basket outside the stretch: nothing');
    till(r, () => w.rows[1].phase === 'ears', { right: true });
    assert.ok(r.p.x > T.b.x0, 'the first ears find him in it, with a basket on');
    put(r, T.b.x1 + 500, T.c.low - 4); w.worn = null;
    run(r, 0.2);
    assert.ok(Number.isNaN(w.rows[1].clock));
  });
});

test('who looks is on an upright phone with him, and they take turns', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const { r, row } = watched('normal'), T = basketRow('normal'), who: number[] = [];
    // (between two of them)
    put(r, 2440, 766);
    let was = row.phase;
    run(r, 24, {}, () => { if (row.phase === 'ears' && was !== 'ears') { who.push(row.who); assert.ok(Math.abs(T.b.otters[row.who] - r.p.x) <= NEAR); } was = row.phase; });
    assert.ok(who.length >= 3 && new Set(who.slice(-3)).size > 1, `turn about: ${who}`);
  });
});

test('the one who looks is never hidden behind his own basket while another is in the picture', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const T = basketRow('normal'), r = worn(LUNCH_TOY, T.c.next, T.c.low), row = piece(r).rows[2];
    for (const x of [T.c.otters[2] - 60, T.c.otters[2], T.c.otters[3] + 10]) {
      till(r, () => row.phase === 'free');
      put(r, x - 40, T.c.low - 4);
      till(r, () => row.phase === 'ears');
      run(r, 0.3, { right: true });
      const d = Math.abs(T.c.otters[row.who] - r.p.x);
      assert.ok(d > 74 && d <= 290, `him at ${Math.round(r.p.x)}, he at ${T.c.otters[row.who]}`);
      till(r, () => row.phase === 'look');
    }
  });
});

test('still in the basket he is never caught; the fish pile up on the lid, three and no more', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(LUNCH_TOY, () => {
      const { r, w } = watched(s), hp = r.p.hp;
      run(r, 26, {}, () => assert.ok(!w.caught && w.worn, 'he sits it out'));
      assert.equal(w.worn!.fish, 3);
      assert.equal(r.p.hp, hp);
      assert.ok(eng(r).moments.includes(BASKET_IN) && eng(r).moments.includes(BASKET_LOOKED) && !eng(r).moments.includes(BASKET_CAUGHT));
    });
  }
});

test('caught: moving in a look, or out of a basket in one: tipped out, a heart on Normal and none on Easy (the lead, 12-23), one fall either way, and back in his basket a little way off, that otter in the picture', () => {
  for (const s of BOTH) for (const how of ['moving', 'out'] as const) {
    setDifficulty(s);
    onToy(LUNCH_TOY, () => {
      const { r, w, row } = watched(s), hp = r.p.hp, lives = eng(r).lives;
      if (how === 'out') { till(r, () => row.since > 0.1); r.frame({ press: true, jump: true, right: true }); run(r, 0.6, { right: true }); assert.ok(!w.worn, 'he is out'); }
      till(r, () => row.phase === 'look', how === 'moving' ? { right: true } : {});
      const t = till(r, () => !!w.caught, how === 'moving' ? { right: true } : {}, 1.2);
      assert.ok(t >= LOOK.grace[s] - 0.07, `${s} ${how}: a moment to stop in: ${t} s`);
      const at = r.p.x, o = row.row.otters[w.caught!.who];
      assert.ok(eng(r).moments.includes(BASKET_CAUGHT));
      till(r, () => !w.caught, {}, 1.5);
      run(r, 0.3);
      assert.ok(r.p.hp === hp - (s === 'easy' ? 0 : 1) && eng(r).lives === lives, `${s} ${how}: ${hp - r.p.hp} hearts`);
      assert.equal((r.e as unknown as { buildStats(w: boolean, s: number): { falls: number } }).buildStats(false, 0).falls, 1, 'one fall');
      assert.ok(w.worn && r.p.grounded, `${s} ${how}: they put him back in it`);
      assert.ok(r.p.x <= at + 1 && Math.abs(r.p.x - o.x) + 120 <= 640 && at - r.p.x < 520, `${s} ${how}: back at ${Math.round(r.p.x)} from ${Math.round(at)}, the otter at ${o.x}`);
      till(r, () => !Number.isNaN(row.clock), { right: true });
      assert.ok(till(r, () => row.phase === 'ears') > 1, 'and a breath before the next one');
    });
  }
});

test('caught with his last heart: a life, as any last heart, and he is back at his flag with nobody holding him', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const { r, w, row } = watched('normal'), e = r.e as unknown as { loseLife?: unknown; isRunning: boolean; down: unknown; lives: number; buildStats(w: boolean, s: number): { falls: number; livesLost: number } };
    delete e.loseLife; e.isRunning = true; r.p.hp = 1; const lives = e.lives;
    till(r, () => row.phase === 'look', { right: true }); till(r, () => !!w.caught, { right: true }, 1.2); run(r, 4);
    const q = e.buildStats(false, 0);
    assert.ok(e.lives === lives - 1 && !e.down && !w.caught && r.p.hp === r.p.maxHp && q.falls === 1 && q.livesLost === 1, `${e.lives} of ${lives}, ${q.falls} falls`);
  });
});

test('she cannot look (`blind`): from an x, from a row, or from a moment on, her cheeks tell nothing, for good; the otters do as they did', () => {
  setDifficulty('normal');
  const T = basketRow('normal'), puff = (w: BasketPiece) => (w as unknown as { puff(): { k: number } }).puff().k;
  for (const [blind, name] of [[undefined, 'never'], [T.b.x0 + 40, 'an x'], [BASKET_CAUGHT, 'a moment']] as const) {
    DIRECT_LEVELS[LUNCH_TOY] = { id: LUNCH_TOY, layouts: [{ normal: lunchToyLayout('normal'), easy: lunchToyLayout('easy') }] };
    for (const b of DIRECT_LEVELS[LUNCH_TOY].layouts[0].normal.beats) for (const q of b.lunch ?? []) { delete (q as { blind?: unknown }).blind; if (q.x0 === T.b.x0 && blind !== undefined) (q as { blind?: unknown }).blind = blind; }
    try {
      withFixtureConfig(threadFixtureLevel(LUNCH_TOY), () => {
        const r = new RealPlay(LUNCH_TOY, 1), w = piece(r), row = w.rows[1]; r.safe = false;
        put(r, T.b.basket, 760); till(r, () => !!w.worn); till(r, () => !Number.isNaN(row.clock) && r.p.x > T.b.x0, { right: true });
        till(r, () => row.phase === 'ears'); run(r, 0.4); assert.ok(puff(w) === 1 && !w.blind, `${name}: her cheeks, as ever`);
        till(r, () => row.phase === 'free'); if (name === 'an x') till(r, () => r.p.x > T.b.x0 + 44, { right: true });
        if (name === 'a moment') { till(r, () => !!w.caught, { right: true }, 12); till(r, () => !w.caught); run(r, 0.3, { right: true }); }
        till(r, () => row.phase === 'ears', {}, 12); run(r, 0.4);
        assert.equal(w.blind, name !== 'never', name); assert.equal(puff(w), name === 'never' ? 1 : 0, name); assert.ok(row.phase === 'ears' && row.who >= 0, 'his ears are up all the same');
        if (name !== 'never') { w.respawn(eng(r) as never); put(r, 520, 765); run(r, 1); assert.ok(w.blind, 'for good'); }
      });
    } finally { delete DIRECT_LEVELS[LUNCH_TOY]; }
  }
});

test('THE LIGHT THAT SHINES ONE WAY: caught in it, out of a basket; never behind him, never at his feet, never out of its reach; ears first, every time', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(TRICKS_TOY, () => {
      const T = tricksRow(s), o = T.a.otters[0], stand = (x: number, secs: number) => { const r = new RealPlay(TRICKS_TOY, 1), k = piece(r); r.safe = false; put(r, x, 766); let lit = 0, hit = false, was = -1; for (let i = 0; i < secs * 30 && !hit; i++) { r.frame(); const n = k.rows[0].lights![0]; if (n.lit && was >= 0 && n.lit !== was) assert.fail('it went over with no moment between'); if (inLight(k.rows[0].row.sweep!, o, n, r.p.x)) lit += 1 / 30; hit ||= !!k.caught; } return { r, k, lit, hit }; };
      for (const x of [o - 30, o, o + 30, o - T.reach - 6, o + T.reach + 6]) { const q = stand(x, 14); assert.ok(!q.hit && q.lit === 0, `${s}: ${x - o} px from him it is always dark`); }
      for (const x of [o - T.reach + 10, o - 60, o + 60, o + T.reach - 10]) {
        const q = stand(x, 14), grace = s === 'easy' ? 0.4 : 0.2;
        assert.ok(q.hit && q.lit >= grace - 0.04 && q.lit < grace + 0.2, `${s}: ${x - o}: caught after ${q.lit.toFixed(2)} s in it`);
        const hp = q.r.p.hp; q.r.frame(); assert.ok(s === 'easy' ? q.r.p.hp === q.r.p.maxHp : hp === q.r.p.maxHp - 1 || q.r.p.hp === q.r.p.maxHp - 1);
        run(q.r, 1.6); assert.ok(!q.k.caught && Math.abs(q.r.p.x - (T.a.x0 - 30)) < 6, 'back before it all, in the dark');
      }
      // (the ears are up for a good moment before every going over)
      const sw = { reach: T.reach, hold: T.hold }; let up = 0, least = 9; for (let c = 0; c < 20; c += 1 / 30) { const n = lightAt(sw, 0, c, s === 'easy'); if (n.ears >= 0) up += 1 / 30; else if (!n.lit && up) { least = Math.min(least, up); up = 0; } }
      assert.ok(least < 3 && least > (s === 'easy' ? 0.95 : 0.65), `${s}: ears ${least.toFixed(2)} s`);
    });
  }
});

test('the lights: whoever does right gets through one and two of them, and never stands over 3 s (Easy 3.6) in one place; a bad row throws, in words', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    const T = tricksRow(s), e = s === 'easy';
    assert.ok(longestWait({ reach: T.reach, hold: T.hold }, T.a.otters, e) <= (e ? 3.6 : 3)); assert.ok(longestWait({ reach: T.reach, hold: T.hold, first: [-1, 1], late: [0, 0.5] }, T.b.otters, e) <= (e ? 3.6 : 3));
    // (played: he stands in the dark till the way to the next dark is clear, whenever he comes)
    onToy(TRICKS_TOY, () => {
      for (const [i, w] of [[0, T.a], [1, T.b]] as const) for (const late of [0, 0.7, 1.5, 2.6]) {
        const r = new RealPlay(TRICKS_TOY, 1), k = piece(r), row = k.rows[i], sw = row.row.sweep!, at = row.row.otters.map((o) => o.x), hp = r.p.hp;
        r.safe = false; put(r, w.x0 + 10, 766); run(r, 0.3 + late); let wait = 0, most = 0, t = 0;
        while (r.p.x < w.x1 && t < 30) { const go = !darkAt(sw, at, r.p.x) || clearRun(sw, at, row.clock, r.p.x, 225, e, 0.1); wait = go ? 0 : wait + 1 / 30; most = Math.max(most, wait); r.frame(go ? { right: true } : {}); t += 1 / 30; assert.ok(!k.caught, `${s} ${i} ${late}: caught at ${Math.round(r.p.x)}`); }
        assert.ok(r.p.x >= w.x1 && r.p.hp === hp && most <= 4, `${s} ${i} ${late}: ${most.toFixed(1)} s in one place`);
      }
    });
  }
  setDifficulty('normal');
  const bad = (f: (r: LunchRow) => void, say: RegExp) => { const L = tricksToyLayout('normal'); f(L.beats[1].lunch![0]); assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), say); };
  bad((r) => Object.assign(r.sweep!, { first: [-1, -1], late: [0, 0] }), /there is no way through the lights/); bad((r) => Object.assign(r.sweep!, { hold: 2.4 }), /he may have to stand \d\.\d s in one place for them: 3 at the most/);
  bad((r) => Object.assign(r.sweep!, { reach: 90 }), /a light 90 px long: 140 to 340/); bad((r) => Object.assign(r.sweep!, { late: [0] }), /`late` has 1 for 2 otters/); bad((r) => Object.assign(r, { x0: 2200 }), /the stretch begins at x 2200/); bad((r) => Object.assign(r, { x1: 2900 }), /the stretch ends at x 2900, inside the last light/);
});

test('THE RAFT THAT DRIFTS: it goes once he is in its basket and still, never before; caught, fallen in or left on the bank, it is back for him; the otter who looks, looks at him', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(TRICKS_TOY, () => {
      const T = tricksRow(s).c, fresh = () => { const r = new RealPlay(TRICKS_TOY, 1), k = piece(r), n = k.rows[2]; r.safe = false; put(r, T.x0 + 70, T.floor - 60); till(r, () => !!k.worn && r.p.grounded); return { r, k, n, f: n.raft!.plat }; }, hp0 = new RealPlay(TRICKS_TOY, 1).p.hp;
      // (standing on it out of the basket: it lies there)
      { const r = new RealPlay(TRICKS_TOY, 1), f = piece(r).rows[2].raft!.plat; r.safe = false; put(r, T.x0 + 12, T.floor - 4); run(r, 3); assert.ok(!piece(r).worn && f.x === T.x0, 'no basket on: it waits'); }
      // (in it, shuffling about: it lies there still, till he is)
      { const { r, k, f } = fresh(); for (let i = 0; i < 45; i++) r.frame(i % 12 < 6 ? { right: true } : { left: true }); assert.ok(k.worn && f.x === T.x0, `${s}: it went under him while he moved`); run(r, 1.5); assert.ok(f.x > T.x0 + 40, 'and now it goes'); }
      // (still: over, in time, whole; every look turned to him, by somebody his basket does not hide)
      { const { r, k, n, f } = fresh(); let t = 0, looks = 0, was = 'free';
        while (f.x < T.x1 - 141 && t < 9) { r.frame(); t += 1 / 30; if (n.phase === 'look' && was !== 'look') looks++; if (n.phase === 'look') { const o = T.otters[n.who]; assert.ok((r.p.x - o) * n.side > 0 || Math.abs(r.p.x - o) < 12, `${s}: he looks away from him: otter ${o}, him ${Math.round(r.p.x)}, side ${n.side}`); } was = n.phase; assert.ok(Math.abs(r.p.x - f.x - 70) < 3, 'he stands where he stood'); }
        assert.ok(t > 4 && t < 6.7 && looks >= 1 && r.p.hp === hp0 && !!k.worn, `${s}: ${t.toFixed(1)} s, ${looks} looks`);
        till(r, () => r.p.x > T.x1 + 40, { right: true }); assert.ok(r.p.grounded && k.worn, 'off it and onto the bank, in the basket'); run(r, 2); assert.equal(f.x, T.x1 - 140, 'it stays there, against the bank to the hair'); }
      // (a crack of a pixel at the bank: off it from any fraction of a pixel, his thumb held, and nothing holds him)
      for (let i = 0; i < 40; i++) { const { r, k, f } = fresh(), bank = r.platforms.find((p) => p.type === 'solid' && Math.abs(p.x - T.x1) < 1 && p.y === T.floor)!; bank.x += 1.4; f.x = T.x1 - 140; r.p.x = f.x + 60 + i / 9; k.worn!.x = r.p.x; let t = 0; while (r.p.x < T.x1 + 40 && t < 2.2) { k.rows[2].clock = 0; r.frame({ right: true }); t += 1 / 30; } assert.ok(r.p.x >= T.x1 + 40 && k.worn, `${s} ${i}: held at ${r.p.x.toFixed(2)}`); }
      // (he pushes on while it goes: the basket stands whole on the raft till it lies at the bank, and then off it)
      { const { r, k, n, f } = fresh(); let most = 0; till(r, () => f.x > T.x0 + 60); for (let i = 0; i < 30 * 12 && f.x < T.x1 - 140; i++) { r.frame(n.phase === 'free' ? { right: true } : {}); if (f.x < T.x1 - 141) most = Math.max(most, r.p.x - f.x); } assert.ok(most > 85 && most <= 140 - 46 + 4.6 && k.worn, `${s}: ${most.toFixed(1)} px along it`); till(r, () => r.p.x > T.x1 + 40, { right: true }, 8); }
      // (moving in a look: caught, and back in the basket on it at the near bank, and it goes again)
      { const { r, k, n, f } = fresh(); till(r, () => n.phase === 'look'); let d = 1; till(r, () => { d = -d; return !!k.caught; }, { right: true }, 1.2); till(r, () => !k.caught); run(r, 0.1);
        assert.ok(k.worn === n.raft!.basket && f.x < T.x0 + 12 && Math.abs(r.p.x - f.x - 70) < 4 && r.p.hp === hp0 - (s === 'easy' ? 0 : 1), `${s}: him at ${Math.round(r.p.x)}, the raft at ${Math.round(f.x)}`);
        till(r, () => f.x > T.x1 - 142, {}, 9); assert.ok(k.worn, 'and over'); }
      // (out of it half way, nobody looking: the gray, what gray costs, and it is back. In a look he is caught in the air instead, one price: ONE MISTAKE, ONE HEART)
      { const { r, k, n, f } = fresh(); till(r, () => f.x > T.x0 + 300 && n.phase === 'free' && n.since >= 0 && n.since < 0.3); r.frame({ press: true, jump: true, right: true }); put(r, f.x + 210, T.floor - 40); till(r, () => r.p.x < T.x0 && r.p.grounded, {}, 4);
        assert.ok(r.p.x < T.x0 + 8 && r.p.grounded && f.x === T.x0 && !k.worn && n.raft!.basket.x === T.x0 + 70, `${s}: him at ${Math.round(r.p.x)}, the raft at ${Math.round(f.x)}`); }
      // (it has gone without him: home it comes)
      { const { r, f } = fresh(); till(r, () => f.x > T.x0 + 300); put(r, T.x0 - 60, T.floor - 4); till(r, () => f.x === T.x0, {}, 5); }
    });
  }
  setDifficulty('normal');
  const bad = (f: (r: LunchRow, L: DirectLayout) => void, say: RegExp) => { const L = tricksToyLayout('normal'); f(L.beats[2].lunch![0], L); assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), say); };
  bad((r) => { r.drift!.x1 += 200; }, /no gray water under all of its way/); bad((r) => { r.drift!.floor -= 40; }, /its top stands 68 px over the water|no bank level/); bad((r) => { r.x1 += 600; }, /they watch x/); bad((r) => { r.drift!.x1 -= 300; }, /no bank level with it at its far end/);
});

test('THE ROLL: over the lip it goes by itself, his thumb does nothing, no look on the way; it stops where it is told, says so, and the one it lies in front of has the look; caught there, he is put back there', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(TRICKS_TOY, () => {
      const T = tricksRow(s).d, fresh = () => { const r = new RealPlay(TRICKS_TOY, 1), k = piece(r), n = k.rows[3]; r.safe = false; put(r, T.lip - 130, LAND_TOP - 40); till(r, () => !!k.worn && r.p.grounded); till(r, () => n.roll!.at === 'goes', { right: true }); return { r, k, n }; };
      for (const pad of [{}, { left: true }, { right: true, jump: true, press: true, punch: true }] as Pad[]) {
        const { r, k, n } = fresh(), hp = r.p.hp; let t = 0, was = r.p.x, y = r.p.y;
        while (n.roll!.at === 'goes' && t < 6) { r.frame(pad); t += 1 / 30; assert.ok(r.p.x >= was && r.p.x - was < 14 && r.p.y >= y - 0.5 && n.phase === 'free' && !!k.worn, `${s}: at ${r.p.x} after ${was}, y ${r.p.y} after ${y}, ${n.phase}, worn ${!!k.worn}, ${JSON.stringify(pad)}`); was = r.p.x; y = r.p.y; }
        assert.ok(t > 1.8 && t < 3.6 && Math.abs(r.p.x - T.stop) < 1, `${s}: ${t.toFixed(1)} s, at ${Math.round(r.p.x)} of ${T.stop}`);
        assert.ok(eng(r).moments.includes(BASKET_ROLLED)); r.frame(); assert.ok(k.blind, 'and she cannot look');
        const d = till(r, () => n.phase === 'ears', {}, 2); assert.ok(d > 0.3 && d < 0.8 && n.who === 2 && n.side === -1, `${s}: ${d.toFixed(2)} s dizzy, then the ears of ${n.who}`);
        till(r, () => n.phase === 'look'); till(r, () => n.phase === 'free'); assert.ok(r.p.hp === hp && !k.caught, 'still is right');
        till(r, () => n.phase === 'ears'); assert.notEqual(n.who, -1);
      }
      const { r, k, n } = fresh(); till(r, () => n.phase === 'look', {}, 8); till(r, () => !!k.caught, { right: true }, 1.2); till(r, () => !k.caught); run(r, 0.3);
      assert.ok(Math.abs(r.p.x - T.stop) < 4 && k.worn && n.roll!.at === 'over', `${s}: put back at ${Math.round(r.p.x)}`);
      till(r, () => r.p.x > T.x1 + 20, { right: true }); // (and on)
      // (a fall takes him back before the lip: it is there to be rolled again)
      put(r, T.lip - 300, LAND_TOP - 40); k.respawn((r.e as unknown as { pieceHost: never }).pieceHost); assert.equal(n.roll!.at, 'before');
    });
  }
  setDifficulty('normal');
  const bad = (f: (r: LunchRow, L: DirectLayout) => void, say: RegExp) => { const L = tricksToyLayout('normal'); f(L.beats[3].lunch![0], L); assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), say); };
  bad((r) => { r.roll!.to += 200; }, /its otter stands -55 px past the stop: 90 to 190/); bad((r) => { r.roll!.to -= 300; }, /254 px long: 420 to 1200/); bad((_r, L) => { L.beats[3].floors![3].x1 -= 40; }, /the ground stops/); bad((_r, L) => { L.beats[3].floors![4].y -= 60; }, /the ground goes up/); bad((r) => { r.at = [[tricksRow('normal').d.lip - 340, LAND_TOP]]; }, /no basket within 300 px before the lip|its first basket/);
});

test("SOMEBODY'S LUNCH: his look sat out he comes over, hides it, looks round, and goes: a heart, once a play; moving at any time of it is caught, and he tries again", () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(TRICKS_TOY, () => {
      const T = tricksRow(s).e, fresh = () => { const r = new RealPlay(TRICKS_TOY, 1), k = piece(r), n = k.rows[4]; r.safe = false; put(r, T.basket, 730); till(r, () => !!k.worn && r.p.grounded); till(r, () => r.p.x > T.x0 + 12, { right: true }); return { r, k, n }; };
      { const { r, k, n } = fresh(), most = r.p.maxHp; r.p.hp = 2;
        till(r, () => n.gift!.t >= 0); assert.equal(n.who, 0); let t = 0, heart = NaN; while (!n.gift!.done && t < 6) { r.frame(); t += 1 / 30; if (Number.isNaN(heart) && r.p.hp === 3) heart = t; assert.ok((n.phase === 'look' || n.gift!.done) && !k.caught, `${t} ${n.phase} ${!!k.caught}`); }
        assert.ok(t > 2 && t < 4 && heart > 0.9 && heart < t && eng(r).moments.includes(BASKET_GIFT), `${s}: ${t.toFixed(1)} s, the heart at ${heart.toFixed(1)}`);
        run(r, 26, {}, () => assert.ok(n.gift!.t < 0 || n.gift!.t > 1, 'he does not come over again')); assert.ok(r.p.hp === 3 && most >= 3 && !k.caught, 'once'); }
      { const { r, k, n } = fresh(); r.p.hp = 3; till(r, () => n.gift!.t > 0.5); till(r, () => !!k.caught, { right: true }, 1.2); assert.ok(n.gift!.t < 0 && !n.gift!.done); till(r, () => !k.caught); run(r, 0.2); const hp = r.p.hp; assert.equal(hp, s === 'easy' ? 3 : 2); run(r, 0.2, { right: true });
        till(r, () => !!n.gift!.done, {}, 16); assert.equal(r.p.hp, hp + 1, 'he tries again'); }
      { const { r, n } = fresh(); till(r, () => !!n.gift!.done, {}, 16); assert.equal(r.p.hp, r.p.maxHp, 'whole already: whole he stays'); }
    });
  }
  setDifficulty('normal');
  const bad = (gift: number, say: RegExp) => { const L = tricksToyLayout('normal'); L.beats[4].lunch![0].gift = gift; assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), say); }; bad(5, /otter 5 hides his lunch, and there are 2/);
  const L = tricksToyLayout('normal'); L.beats[2].lunch![0].gift = 0; assert.doesNotThrow(() => layDirect(threadFixtureLevel(TRICKS_TOY), tricksToyLayout('normal'), 'normal')); assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), /stands on a post: he cannot come over/);
});

test('floorUnder: two floors with a crack between them are one; a gap, or a step, is not', () => {
  const f = (x: number, y: number, width: number) => ({ id: x, x, y, width, height: 40, type: 'solid' }) as unknown as Platform, all = [f(0, 100, 140), f(141.5, 100, 200), f(360, 100, 90), f(450.8, 130, 90)];
  assert.equal(floorUnder(all, 140.7, 100, 130)?.y, 100); assert.equal(floorUnder(all, 350, 100, 130), undefined, 'a gap'); assert.equal(floorUnder(all, 450.4, 100, 130), undefined, 'a step down');
});

test('the sleepy one cannot catch him the first time, whatever he does; after that he can', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(LUNCH_TOY, () => {
      const { r, w, row } = watched(s, 0);
      till(r, () => row.phase === 'look', { right: true });
      assert.ok(row.mild && row.row.otters[row.who].sleepy);
      till(r, () => row.phase === 'free', { right: true });
      assert.ok(!w.caught && !eng(r).moments.includes(BASKET_CAUGHT));
      put(r, row.row.x0 + 300, 766);
      till(r, () => row.phase === 'look');
      till(r, () => !!w.caught, { right: true }, 1.2);
    });
  }
});

test('he is a basket: he shuffles, bumps down a ledge, stops at a lip over water, and a flick up has him out, jumping; straight up is back in', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const T = basketRow('normal'), r = worn(LUNCH_TOY, T.b.basket), w = piece(r);
    let most = 0;
    run(r, 0.8, { right: true }, () => (most = Math.max(most, r.p.vx)));
    assert.ok(Math.abs(most - PHYS.maxRun * BASKET.speed) < 8, `he shuffles at ${most}`);
    w.rows[1].done = true; // (nobody looks: this is about the basket)
    // (the ledge down)
    put(r, T.b.ledge - 60, 766);
    run(r, 1.2, { right: true });
    assert.ok(w.worn && r.p.x > T.b.ledge && Math.abs(r.p.y - T.c.low) < 2, 'down with a bump, the basket on');
    run(r, 0.3);
    // (a flick: his jump, the basket left where it was)
    const from = { x: r.p.x, y: r.p.y };
    r.frame({ press: true, jump: true });
    assert.ok(!w.worn);
    let top = from.y;
    run(r, 0.45, { jump: true }, () => (top = Math.min(top, r.p.y)));
    assert.ok(from.y - top > 80, `an ordinary jump: ${from.y - top} px`);
    run(r, 0.8);
    assert.ok(w.worn, 'and down into it again');
    // (a jump pressed a moment before he comes down into it: he is up and out again, the basket on the floor, never on him in the air)
    const z = new RealPlay(LUNCH_TOY, 1), k = piece(z);
    let flew = 0, on = 0;
    put(z, T.b.basket, 560);
    z.p.jumpsLeft = 0;
    till(z, () => z.p.y > 770 - 78, {}, 1.5);
    z.frame({ press: true, jump: true });
    run(z, 0.6, { jump: true }, () => { if (z.p.vy < -60) { flew++; if (k.worn) on++; } });
    // (the frame he leaves the floor on is the engine's; on the next he is out of it)
    assert.ok(flew > 3 && on <= 1, `the late press was a jump, with it on for ${on} of ${flew} frames`);
    assert.equal(k.baskets[1].y, 770, 'it stands on the floor');
    // (the lip)
    const lip = T.c.gap[0], q = worn(LUNCH_TOY, T.c.basket, T.c.low), v = piece(q);
    v.rows[2].done = true; // (nobody looks: this is about the basket)
    run(q, 6, { right: true });
    assert.ok(v.worn && q.p.x < lip + 14 && q.p.x > lip - 20 && q.p.grounded, `he stops at the lip ${lip}: ${Math.round(q.p.x)}`);
    run(q, 0.5, { left: true });
    assert.ok(q.p.x < lip - 30, 'and can go back');
    // (out, over and into the next one)
    run(q, 1.2, { right: true });
    q.frame({ right: true, press: true, jump: true });
    run(q, 1.6, { right: true, jump: true });
    assert.ok(v.worn && v.worn.home.x === T.c.next, 'in the next one');
  });
});

test('each line goes once he has done what it says: into a basket, still through a look, over and into the next one, on past a bite', () => {
  setDifficulty('normal');
  const done = (r: RealPlay, does: string) => (r.e as unknown as { proto: { hints: Array<{ does?: string; done?: boolean }> } }).proto.hints.find((h) => h.does === does)!.done === true;
  onToy(LUNCH_TOY, () => {
    const T = basketRow('normal'), r = new RealPlay(LUNCH_TOY, 1), row = () => piece(r).rows[0];
    r.safe = false;
    run(r, 0.5);
    assert.ok(!done(r, 'hide'));
    put(r, T.a.basket, 760);
    run(r, 0.4);
    assert.ok(done(r, 'hide') && !done(r, 'still'));
    put(r, T.a.x0 + 60, 766);
    till(r, () => row().phase === 'look');
    assert.ok(!done(r, 'still'));
    till(r, () => row().phase === 'free');
    assert.ok(done(r, 'still') && !done(r, 'over'));
    const q = worn(LUNCH_TOY, T.c.basket, T.c.low), w = piece(q);
    put(q, T.c.gap[0] - 20, T.c.low - 4);
    till(q, () => w.rows[2].since > 0.1);
    q.frame({ right: true, press: true, jump: true });
    run(q, 1.2, { right: true, jump: true });
    assert.ok(w.worn?.home.x === T.c.next && done(q, 'over'));
  });
  onToy(QUEUE_TOY, () => {
    const T = queueRow('normal'), r = worn(QUEUE_TOY, T.basket), row = piece(r).rows[0];
    put(r, T.q.x0 + T.q.pitch * 3.5, T.q.floor - 6);
    till(r, () => row.phase === 'look');
    assert.ok(!done(r, 'line'));
    till(r, () => row.phase === 'free');
    till(r, () => row.phase === 'ears');
    run(r, 0.1);
    assert.ok(done(r, 'line'));
  });
});

test('the queue: rings the moment a look ends, one bite a round, the line up one raft and him with it; the rings and the next ears far apart', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(QUEUE_TOY, () => {
      const T = queueRow(s), r = worn(QUEUE_TOY, T.basket), w = piece(r), row = w.rows[0], q = T.q;
      put(r, q.x0 + q.pitch * 3.5, q.floor - 6);
      w.worn!.x = r.p.x;
      till(r, () => row.phase === 'look');
      till(r, () => row.phase === 'free');
      assert.equal(w.spear(row).phase, 'rings', `${s}: "you may move" and "it is coming" are one moment`);
      const x = r.p.x;
      const secs = till(r, () => row.phase === 'ears');
      assert.ok(secs >= APART[s] - 0.07 && secs >= queueNeeds(s === 'easy') - 0.1, `${s}: rings to ears ${secs} s`);
      assert.ok(Math.abs(x - r.p.x - q.pitch) < 2, `${s}: a raft nearer the spear: ${x - r.p.x}`);
      assert.equal(row.bites, 1);
      // (a round's shuffling, half a second late, gains on it)
      const gain = (row.t.free - 0.5) * PHYS.maxRun * BASKET.speed - q.pitch;
      assert.ok(gain > 60, `${s}: he gains ${Math.round(gain)} px a round`);
    });
  }
});

test('standing still brings him to the spear: a heart (Easy none) and back to the ground he boarded from; beside the front basket it misses him', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(QUEUE_TOY, () => {
      const T = queueRow(s), r = worn(QUEUE_TOY, T.basket), w = piece(r), hp = r.p.hp, q = T.q;
      till(r, () => r.p.x > q.x0 - 40, { right: true });
      put(r, q.x0 + q.pitch * 1.5, q.floor - 6);
      let low = hp;
      till(r, () => { low = Math.min(low, r.p.hp); return !w.worn || r.p.x < q.x0 - 20; }, {}, 16);
      run(r, 0.6, {}, () => (low = Math.min(low, r.p.hp)));
      assert.equal(low, s === 'easy' ? hp : hp - 1, `${s}: what gray costs, once`);
      assert.ok(r.p.x < q.x0 && r.p.x > q.x0 - 260 && !r.died, `${s}: back on the dock, at ${Math.round(r.p.x)}`);
      assert.ok(w.baskets[0].x === w.baskets[0].home.x || w.worn, 'and there is a basket there for him');
      const p = worn(QUEUE_TOY, T.basket), v = piece(p), row = v.rows[0];
      put(p, q.x0 + q.pitch / 2 + 46, q.floor - 6);
      till(p, () => row.phase === 'look');
      till(p, () => v.spear(row).phase === 'hang');
      run(p, 0.4);
      assert.equal(p.p.hp, hp, `${s}: 46 px off its middle he is clear of it`);
    });
  }
});

test('from the front raft\'s middle he is out from over the rings in time, half a second late', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(QUEUE_TOY, () => {
      const T = queueRow(s), r = worn(QUEUE_TOY, T.basket), row = piece(r).rows[0], hp = r.p.hp;
      put(r, T.q.x0 + T.q.pitch / 2, T.q.floor - 6);
      till(r, () => row.phase === 'look');
      till(r, () => row.phase === 'free');
      run(r, s === 'easy' ? 0.6 : 0.4);
      run(r, 2.2, { right: true });
      assert.equal(r.p.hp, hp, `${s}`);
    });
  }
});

test('past the line his basket comes to bits: he is out, nobody looks again, and a line may wait on it', () => {
  setDifficulty('normal');
  onToy(QUEUE_TOY, () => {
    const T = queueRow('normal'), r = worn(QUEUE_TOY, T.basket), w = piece(r);
    till(r, () => r.p.x > T.q.x0 - 40, { right: true });
    put(r, T.breaks - 60, T.q.floor - 6);
    run(r, 1, { right: true });
    assert.ok(!w.worn && w.baskets[0].gone && w.rows[0].done && eng(r).moments.includes(BASKET_BROKE));
    run(r, 8);
    assert.ok(!w.caught && w.rows[0].phase === 'free');
  });
});

test('NOBODY COMES BACK WHERE HE CANNOT WIN: anywhere inside a watched stretch he has a basket on, no look starts until he has moved, and he plays on from there', () => {
  for (const s of BOTH) for (const id of [LUNCH_TOY, QUEUE_TOY, CRUX_TOY]) {
    setDifficulty(s);
    onToy(id, () => {
      const rows = piece(new RealPlay(id, 1)).rows.map((q) => q.row);
      for (const [i, w] of rows.entries()) for (let x = w.x0; x < (w.breaks ?? w.x1) - 20; x += 97) {
        const at = floorUnder(layDirect(threadFixtureLevel(id), LAYS[id](s), s).platforms, x, w.floor - 60, 200);
        if (!at || w.queue && x < w.queue.x1) continue;
        const r = new RealPlay(id, 1), k = piece(r), n = k.rows[i], hp = r.p.hp;
        r.safe = false;
        // (as any set-back does it: he is moved, then every piece is told)
        put(r, x, at.y); r.p.grounded = true; k.respawn((r.e as unknown as { pieceHost: PieceHost }).pieceHost);
        assert.ok(k.worn, `${id} ${s} x ${x}: a basket on`);
        run(r, 12);
        assert.ok(k.worn && !k.caught && Number.isNaN(n.clock) && r.p.hp === hp, `${id} ${s} x ${x}: he may stand there as long as he likes`);
        const from = r.p.x; let caught = false;
        for (let i = 0; i < 12 * 30 && r.p.x < w.x1; i++) { r.frame(n.phase === 'free' ? { right: true } : {}); caught ||= !!k.caught; }
        assert.ok(!caught && (r.p.x > from + 60 || n.done || r.p.x >= shuffleEnd(r.platforms, r.p.x, r.p.y, 1, w.x1).x - 12), `${id} ${s} x ${x}: and shuffles on, or is at the lip he hops from (${Math.round(r.p.x - from)} px)`);
      }
    });
  }
});

test('a lid that has broken stays broken for him who falls in just past it (gray puts him back inside the stretch); from before the row it is whole again', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(QUEUE_TOY, () => {
      const T = queueRow(s), r = worn(QUEUE_TOY, T.basket), k = piece(r), n = k.rows[0], host = (r.e as unknown as { pieceHost: PieceHost }).pieceHost;
      till(r, () => r.p.x > T.q.x0 - 40, { right: true });
      put(r, T.breaks - 60, T.q.floor - 6);
      till(r, () => n.done, { right: true });
      put(r, T.breaks + 40, T.q.floor); r.p.grounded = true; k.respawn(host);
      assert.ok(n.done && !k.worn && k.baskets.filter((b) => b.row === 0 && b.gone).length === 1, s);
      run(r, 1, { left: true }); run(r, 12);
      assert.ok(!k.caught && n.phase === 'free', `${s}: nobody looks at him again`);
      put(r, T.basket - 300, 764); r.p.grounded = true; k.respawn(host);
      assert.ok(!n.done && k.baskets.every((b) => !b.gone && b.x === b.home.x), `${s}: back before it, all there to be played`);
    });
  }
});

test('whose line it is (story Otter): nobody before the first ears; then the one whose ears are up, and he still after his look; one face, on him; the sitter on his stump', () => {
  setDifficulty('normal');
  onToy(LUNCH_TOY, () => {
    const T = basketRow('normal'), r = worn(LUNCH_TOY, T.b.basket), k = piece(r), n = k.rows[1], saw = new Set<number>();
    assert.equal(k.guideThings.length, 0);
    const see = () => {
      if (n.who < 0) return void assert.equal(k.guideThings.length, 0);
      const o = n.row.otters[n.who], [f] = k.guideThings; saw.add(n.who);
      assert.ok(k.guideThings.length === 1 && f.kind === 'otter' && f.x === o.x && f.y < feetOf(o, o.floor ?? n.row.floor) - 40);
    };
    for (let i = 0; i < 540; i++) { r.frame(n.phase === 'free' ? { right: true } : {}); see(); }
    assert.ok(saw.size > 1, 'by turns');
    put(r, T.b.x1 + 700, T.c.low); run(r, 0.5);
    assert.equal(k.guideThings.length, 0, 'far on, nobody of theirs speaks');
  });
  onToy(QUEUE_TOY, () => {
    const T = queueRow('normal'), r = new RealPlay(QUEUE_TOY, 1), k = piece(r); r.safe = false; put(r, T.roots[0].x1 - 60, 770);
    let sat = 0; run(r, 8, {}, () => { const on = k.sitters[0].phase === 'sit'; assert.equal(k.guideThings.length, on ? 1 : 0); if (on) sat++; });
    assert.ok(sat > 10);
  });
});

test('out past the end of the stretch no new ears go up, however long he stands there; back inside, they do, and in their own time', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(LUNCH_TOY, () => {
      const T = basketRow(s), r = worn(LUNCH_TOY, T.a.basket), k = piece(r), n = k.rows[0], phases = new Set<string>();
      till(r, () => r.p.x > T.a.x0 + 20, { right: true });
      till(r, () => n.phase === 'look'); till(r, () => n.phase === 'free');
      put(r, T.a.x1 + 60, n.row.floor); r.p.grounded = true;
      run(r, 14, {}, () => phases.add(n.phase));
      assert.deepEqual([...phases], ['free'], s); assert.ok(!Number.isNaN(n.clock), 'its clock has not been put back');
      put(r, T.a.x1 - 60, n.row.floor); r.p.grounded = true;
      let ears = 0; for (let i = 0; i < 30 * 4 && (n.phase as string) !== 'look'; i++) { r.frame({}); if ((n.phase as string) === 'ears') ears += 1 / 30; }
      assert.ok(ears > (s === 'easy' ? 1.4 : 0.9), `${s}: ${ears.toFixed(2)} s of ears before the look`);
    });
  }
});

test('caughtSay: the otter who catches him says it, the first time on the level, once a play, whichever stretch that is', () => {
  setDifficulty('normal');
  const text = "This one's off.", lay = (s: Setting): DirectLayout => { const L = lunchToyLayout(s); return { ...L, beats: L.beats.map((b) => ({ ...b, lunch: b.lunch?.map((w) => ({ ...w, caughtSay: text })) })) }; };
  const was = LAYS[LUNCH_TOY]; LAYS[LUNCH_TOY] = lay;
  try {
    for (const first of [1, 2]) onToy(LUNCH_TOY, () => {
      const r = new RealPlay(LUNCH_TOY, 1), k = piece(r), his = () => r.said.filter((l) => l.text === text);
      r.safe = false;
      for (const i of [first, first, first === 1 ? 2 : 1]) {
        const w = k.rows[i].row, before = his().length, y = w.floor;
        put(r, w.x0 + 60, y - 4); r.p.invincibleTimer = 0;
        till(r, () => !!k.caught, {}, 20);
        const o = w.otters[k.caught!.who];
        assert.ok(k.guideThings.length === 1 && k.guideThings[0].x === o.x, 'he is the one who speaks');
        run(r, 2.5);
        assert.equal(his().length, before === 0 ? 1 : before, `stretch ${i}, first ${first}`);
      }
      assert.deepEqual(his().map((l) => l.o?.who), ['Otter']);
    });
    // (not read, as when Dot's card is up over his: it goes with the put-back, and is his to say at the next catch, twice in all, and the catch is long no more)
    onToy(LUNCH_TOY, () => {
      const r = new RealPlay(LUNCH_TOY, 1), k = piece(r), w = k.rows[1].row, long: number[] = [];
      r.safe = false; k.heard = () => {};
      for (let n = 1; n <= 3; n++) {
        put(r, w.x0 + 60, w.floor - 4); till(r, () => !!k.caught, {}, 20);
        let t = 0; till(r, () => { t += 1 / 30; return !k.caught; }, {}, 5); long.push(t);
        assert.equal(r.passed.filter((q) => q.text === text).length, Math.min(n, 2), 'his card goes as he is put back');
      }
      assert.equal(r.said.filter((l) => l.text === text).length, 2);
      assert.ok(Math.abs(long[0] - 2.6) < 0.15 && Math.abs(long[1] - 2.6) < 0.15 && Math.abs(long[2] - 1) < 0.15, long.join(' '));
    });
    onToy(LUNCH_TOY, () => { const r = new RealPlay(LUNCH_TOY, 1); run(r, 6, { right: true }); assert.ok(!piece(r).caught); assert.equal(r.said.filter((l) => l.text === text).length, 0, 'not caught: never said'); });
  } finally { LAYS[LUNCH_TOY] = was; }
});

test("eats 'far' (6-5's crux): the spear is at the end ahead, each bite draws the line and him one raft toward it, and it takes him there if he only stands", () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(CRUX_TOY, () => {
      const T = cruxRow(s), r = worn(CRUX_TOY, T.basket), k = piece(r), n = k.rows[0], hp = r.p.hp, at: number[] = [];
      till(r, () => r.p.x > T.q.x0 + 30, { right: true });
      let bites = n.bites, hit = NaN;
      for (let i = 0; i < 30 * 60 && Number.isNaN(hit); i++) { const was = r.p.x; r.frame({}); if (n.bites !== bites) { bites = n.bites; at.push(r.p.x); } if (r.p.hp < hp || r.p.x < T.q.x0) hit = was; }
      for (const [i, x] of at.entries()) if (i && x < T.q.x1 - 15) assert.ok(Math.abs(x - at[i - 1] - 130) < 1.5, `${s}: bite ${i} took him ${x - at[i - 1]} px on`);
      assert.ok(at.length >= 5 && hit > T.q.x1 - 130 - 10 && hit < T.q.x1, `${s}: speared at x ${hit}, the front raft ${T.q.x1 - 130}-${T.q.x1}, after ${at.length} bites`);
      run(r, 2);
      assert.ok(r.p.x < T.q.x0 && r.p.hp === (s === 'easy' ? hp : hp - 1), `${s}: back on the ground he boarded from`);
    });
    onToy(CRUX_TOY, () => {
      // (one raft short of the front as it bites: untouched, and from there he can go back along the line)
      const T = cruxRow(s), r = worn(CRUX_TOY, T.basket), k = piece(r), n = k.rows[0], hp = r.p.hp;
      till(r, () => r.p.x > T.q.x0 + 30, { right: true }); put(r, T.q.x1 - 200, T.q.floor); r.p.grounded = true;
      till(r, () => k.spear(n).phase === 'rise' || k.spear(n).phase === 'hang'); run(r, 0.5);
      assert.equal(r.p.hp, hp, s);
      const from = r.p.x; let far = from;
      for (let i = 0; i < 14 * 30; i++) { r.frame(n.phase === 'free' ? { left: true } : {}); far = Math.min(far, r.p.x); }
      assert.ok(far < from - 260 && r.p.hp === hp, `${s}: he can always go back (${Math.round(from - far)} px)`);
    });
  }
});
test("eats 'far': the rows that cannot be got through throw, in words", () => {
  const T = cruxRow('normal'), bad = (f: (L: DirectLayout) => void, say: RegExp) => { const L = structuredClone(cruxToyLayout('normal')); f(L); assert.throws(() => layDirect(threadFixtureLevel(CRUX_TOY), L, 'normal'), say); };
  const bough = (L: DirectLayout) => L.beats[0].floors!.find((q) => q.thin)!;
  bad((L) => { L.beats[0].floors = L.beats[0].floors!.filter((q) => !q.thin); L.beats[0].lunch![0].at = [L.beats[0].lunch![0].at[0], L.beats[0].lunch![0].at[2]]; }, /no floor 130 to 175 px over it to get up onto/);
  bad((L) => { Object.assign(bough(L), { thin: 60, hung: undefined }); }, /leaves 86 px under it: 104, or his basket does not pass/);
  bad((L) => { bough(L).x1 = T.q.x1 - 60; }, /over the spear: at most x/);
  bad((L) => { bough(L).x1 = T.q.x1 - 230; }, /is 230 px: 170 at most, or he comes down where the spear does/);
  bad((L) => { L.beats[0].lunch![0].at = [L.beats[0].lunch![0].at[0], L.beats[0].lunch![0].at[2]]; }, /no basket on the floor over it/);
});

test('the otter who sits: rings first, up and onto the stump, once; he hurts nobody, and goes at once if somebody lands beside him', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(QUEUE_TOY, () => {
      const T = queueRow(s), root = T.roots[0], r = new RealPlay(QUEUE_TOY, 1);
      r.safe = false;
      put(r, root.x1 - 60, 770);
      const q = piece(r).sitters[0], saw: string[] = [], hp = r.p.hp;
      run(r, 8, {}, () => { if (saw[saw.length - 1] !== q.phase) saw.push(q.phase); });
      assert.equal(saw.join(' ').replace(/^quiet /, ''), 'rings leap sit flop done', s);
      assert.ok(q.done && eng(r).moments.includes(SITTER_SEEN));
      const p = new RealPlay(QUEUE_TOY, 1);
      p.safe = false;
      put(p, root.x1 - 60, 770);
      const v = piece(p).sitters[0];
      till(p, () => v.phase === 'sit');
      put(p, T.sit.stump - 40, 770);
      till(p, () => (v.phase as string) === 'flop', {}, 0.4);
      run(p, 1.5);
      assert.ok(p.p.hp === hp && !p.died, 'nobody is hurt');
    });
  }
});

test('the otter who sits, started from far (`near`, `stay`): a runner has him in front of him two seconds, a slow one sees him leap all the same, and the view opens to him and closes again', () => {
  for (const s of BOTH) for (const v of [285, 60]) {
    const L = queueToyLayout(s), far = L.beats[0], sit = far.sits![0];
    onToy(QUEUE_TOY, () => {
      const r = new RealPlay(QUEUE_TOY, 1), k = piece(r), q = k.sitters[0], e = eng(r) as unknown as { camFrame: { x0: number; x1: number } | null };
      r.safe = false; Object.assign(q.row, { near: 1050, stay: 4 });
      // (carried toward him at a runner's speed, and at a crawl)
      let x = sit.from - 1000, ahead = 0, leapt = NaN, framed = 0, apart = 0;
      for (let i = 0; i < 30 * 30 && x < sit.stump + 640; i++) {
        x += v / 30; Object.assign(r.p, { x, y: 700, vx: 0, vy: 0, grounded: false }); r.frame();
        if (q.phase === 'leap' && Number.isNaN(leapt)) leapt = sit.stump - x;
        if (q.phase === 'sit' && x < sit.stump - 24) ahead += 1 / 30;
        if (e.camFrame) { framed++; apart = Math.max(apart, Math.abs(x - sit.stump)); assert.ok(e.camFrame.x0 < x && e.camFrame.x1 > sit.stump, 'the two of them'); }
      }
      assert.ok(leapt > 380 && leapt <= 632, `${s} ${v}: he leapt ${Math.round(leapt)} px ahead`);
      assert.ok(ahead >= (v > 100 ? 1 : 3.5), `${s} ${v}: ${ahead.toFixed(1)} s in front`);
      assert.ok(framed > 30 && apart <= 632 && !e.camFrame, `${s} ${v}: ${framed} frames, ${apart.toFixed(0)} px apart`);
    });
  }
});

test('THE OTTER ASLEEP WITH A PETAL ON HIS NOSE: walking by, over his feet or standing there it only flutters; a hop has it off, once, and it counts; he sleeps on, and hurts nobody', () => {
  for (const s of BOTH) onToy(TRICKS_TOY, () => {
    const at = tricksRow(s).nap, nose = at - 39, fresh = (x: number) => { const r = new RealPlay(TRICKS_TOY, 1), k = piece(r), n = k.naps[0]; r.safe = false; put(r, x, 770); run(r, 0.3); return { r, k, n, c: n.petal!, had: () => (r.e as unknown as { moments: string[] }).moments.filter((m) => m === NAP_PETAL).length, got: () => r.p.fruitsCollected }; };
    // (by him both ways, a stand at his nose, a slide, a punch: it lifts and flutters, and stays)
    { const q = fresh(at - 260); let hi = 0, lo = 1e9; const see = () => { hi = Math.max(hi, 770 - q.c.y); lo = Math.min(lo, 770 - q.c.y); };
      run(q.r, 4); see(); for (let i = 0; i < 100; i++) { q.r.frame({}); see(); } assert.ok(hi - lo > 9 && hi - lo < 14, `his breath has it up ${(hi - lo).toFixed(1)} px`);
      run(q.r, 2.2, { right: true }); assert.ok(q.r.p.x > at + 100); run(q.r, 2.2, { left: true }); put(q.r, nose, 770); run(q.r, 1.5); q.r.frame({ punch: true }); run(q.r, 0.5); run(q.r, 0.5, { down: true });
      assert.ok(q.c.held && !q.c.collected && q.got() === 0 && q.had() === 0 && Math.abs(q.c.x - nose) < 4, 'still on his nose'); }
    // (a hop on the spot beside him, a hop over him either way, a double one: it flies to him and is picked up; one more petal, one moment)
    for (const [from, dir] of [[nose - 30, 0], [nose, 0], [nose - 150, 1], [nose + 190, -1]] as const) {
      const q = fresh(from), hp = q.r.p.hp; for (let i = 0; i < 24 && Math.abs(q.r.p.x - nose) > 75; i++) q.r.frame({ right: dir > 0, left: dir < 0 });
      q.r.frame({ press: true, jump: true, right: dir > 0, left: dir < 0 }); let t = 0; while (!q.c.collected && t++ < 45) q.r.frame({ jump: t < 8, right: dir > 0, left: dir < 0 });
      assert.ok(q.c.collected && t < 36, `${s} from ${from - nose}: ${(t / 30).toFixed(2)} s`); run(q.r, 3); assert.ok(q.got() === 1 && q.had() === 1 && q.r.p.hp === hp && q.n.off > 2);
    }
    // (what is drawn: he snores, a bubble no fuller than his breath is out; the petal gone, one eye, then the paw, never two at once; and he snores on)
    { const [e0, e1] = NAP.eye, [r0, r1] = NAP.rub; assert.ok(e0 + e1 <= r0 && r0 + r1 < 5 && Math.max(...[0, 0.5, 1, 1.4].map(breathUp)) < 0.01 && breathUp(2.32) > 0.95); }
    // (a hop well away from him: nothing)
    { const q = fresh(nose - 130); q.r.frame({ press: true, jump: true }); run(q.r, 1.2); assert.ok(q.c.held && !q.had()); }
  });
  const bad = (f: (n: NapRow, L: DirectLayout) => void, say: RegExp) => { const L = tricksToyLayout('normal'); f(L.beats[6].naps![0], L); assert.throws(() => layDirect(threadFixtureLevel(TRICKS_TOY), L, 'normal'), say); };
  bad((n) => { n.floor = 770 - 40; }, /no dry ground at/); bad((n) => { n.x = tricksRow('normal').f.x1 + 20; }, /no dry ground at/); bad((n) => { delete n.floor; }, /no clear water|a petal lies only/);
  bad((n, L) => { L.beats[6].floors!.push({ x0: n.x - 60, x1: n.x + 60, y: 770 - 150 }); }, /less than 200 px over him/); bad((n, L) => { L.beats[6].naps!.push({ ...n, x: n.x + 90 }); }, /another sleeps on top of him/);
});

test('THE LONG RUN (dash): on Normal 680 px in the open fit between two looks with 0.2 s or more left by the sum, more by the real run; the next basket is in the picture while he sits; Easy keeps the plain rule', () => {
  const D = DASH_AT; setDifficulty('normal');
  onToy(DASH_TOY, () => {
    const r = new RealPlay(DASH_TOY, 1), k = piece(r), n = k.rows[0], e = r.e as unknown as { camFrame: { x0: number; x1: number; wide?: number } | null }; r.safe = false;
    put(r, D.first, 730); till(r, () => !!k.worn && r.p.grounded, {}, 2); till(r, () => r.p.x > D.lip - 14, { right: true }, 12);
    // (he sits a look out at the lip; the picture holds him and the far basket)
    till(r, () => n.phase === 'look'); till(r, () => n.phase === 'free');
    assert.ok(e.camFrame && e.camFrame.x0 < r.p.x && e.camFrame.x1 > D.next && e.camFrame.wide === DASH.wide, JSON.stringify(e.camFrame));
    // (a late thumb, and off: a run, a hop at each lip)
    run(r, DASH.thumb); let t = DASH.thumb, near = false; const tops = [[1100, 1200], [1304, 1420]];
    while (!(k.worn && r.p.x > D.next - 60) && t < 6) { const lip = r.p.grounded && [D.lip, ...tops.map((q) => q[1])].some((x) => x - r.p.x < 16 && x - r.p.x > -14); r.frame({ right: true, jump: lip || near, press: lip }); near = lip || (near && r.p.vy < 0); t += 1 / 30; }
    const left = n.t.free + n.t.ears + n.t.grace - t; assert.ok(k.worn && r.p.x > D.next - 60 && left > 0.3 && left < 0.75, `${left.toFixed(2)} s left at ${Math.round(r.p.x)}, the sum says ${dashSpare(n.t, D.next - D.lip).toFixed(2)}`);
    run(r, 2); assert.ok(!k.caught && k.worn, 'and nobody caught him'); assert.equal(e.camFrame, null);
  });
  const lay = (s: Setting, f: (r: LunchRow) => void) => () => { const L = dashToyLayout(s); f(L.beats[0].lunch![0]); layDirect(threadFixtureLevel(DASH_TOY), L, s); };
  for (const s of BOTH) assert.doesNotThrow(lay(s, () => {}));
  assert.doesNotThrow(lay('normal', (r) => { (r as unknown as { at: number[] }).at = [D.first, D.next + 70]; }), 'a run of 750 px, as 6-5 lays two');
  assert.throws(lay('normal', (r) => { delete r.dash; }), /the next one is 680 px on: over 333, further than he gets between two looks on Normal/);
  assert.throws(lay('normal', (r) => { (r as unknown as { at: number[] }).at = [D.first, D.next + 80]; }), /the next one is 760 px on: over 752, which leaves him 0.2 s on Normal/);
  assert.throws(lay('easy', (r) => { (r as unknown as { at: number[] }).at = [D.first, D.next]; }), /the next one is 680 px on: over 616, further than he gets between two looks on Easy/);
});

test('ONE MISTAKE, ONE HEART, with no thumb on the glass after it: fallen in the gray among the lights, caught in the air over a gap, on the pillars and on the long run', () => {
  const lives = (r: RealPlay) => (r.e as unknown as { lives: number }).lives;
  /** drops him at x, `up` px over the floor, and lets go for ten seconds: how many hearts, where he stands, how often he was caught */
  const alone = (id: string, x: number, up: number, i: number, wait: (k: BasketPiece) => boolean, vy = 0) => {
    const r = new RealPlay(id, 1), k = piece(r), row = k.rows[i].row; r.safe = false; put(r, row.sweep ? row.x0 - 60 : row.x0 + 20, 730); run(r, 0.4); till(r, () => wait(k), {}, 14);
    const hp = r.p.hp, n = lives(r); Object.assign(r.p, { x, y: 770 - up, vx: 0, vy, grounded: false, invincibleTimer: 0 }); let caught = 0, was = false, down = 1e9; for (let f = 0; f < 300; f++) { r.frame({}); if (k.caught && !was) caught++; was = !!k.caught; if (k.caught) down = Math.min(down, 770 - r.p.y); }
    return { lost: hp - r.p.hp + 9 * (n - lives(r)), x: r.p.x, caught, down, bank: row.x0 - 30 };
  };
  setDifficulty('normal');
  onToy(TRICKS_TOY, () => {
    const F = tricksRow('normal').f, gaps = [F.tops[0][1] + 26, F.tops[1][1] + 28];
    // (into the gray at either gap, whichever way the light lies)
    for (const x of gaps) for (const side of [-1, 1]) { const q = alone(TRICKS_TOY, x, -40, 5, (k) => k.rows[5].lights![0].lit === side && !Number.isNaN(k.rows[5].clock), 300); assert.ok(q.lost === 1 && Math.abs(q.x - q.bank) < 20, `fallen at ${x}: ${q.lost} hearts, he stands at ${Math.round(q.x)}, the bank is ${q.bank}, caught ${q.caught}`); }
    // (caught in the air over a gap that is lit)
    for (const [x, side] of [[gaps[0], -1], [gaps[1], 1]] as const) { const q = alone(TRICKS_TOY, x, 170, 5, (k) => { const l = k.rows[5].lights![0]; return l.lit === side && l.ears < 0 && !Number.isNaN(k.rows[5].clock); }, -200); assert.ok(q.caught === 1 && q.lost === 1 && q.down > 0 && Math.abs(q.x - q.bank) < 20, `caught over ${x}: ${q.caught} times, ${q.lost} hearts, ${Math.round(q.down)} px over the floor at the lowest, at ${Math.round(q.x)}`); }
  });
  onToy(DASH_TOY, () => {
    // (over the long run's first gap as the look comes; and fallen in it in free time)
    const c = alone(DASH_TOY, 1250, 170, 0, (k) => k.rows[0].phase === 'look' && k.rows[0].s > 0.1, -200); assert.ok(c.caught === 1 && c.lost === 1, `caught over the gap: ${c.caught} times, ${c.lost} hearts`);
    const f = alone(DASH_TOY, 1250, -40, 0, (k) => k.rows[0].phase === 'free' && k.rows[0].clock > 0.2, 300); assert.ok(f.lost === 1, `fallen on the long run: ${f.lost} hearts, caught ${f.caught}`);
  });
});

test('PUT BACK ON A LONG RUN he can win it: caught out in the open, he is back at the lip with his basket on, and whenever he sets off he gets the whole time that follows a look', () => {
  const D = DASH_AT; setDifficulty('normal');
  onToy(DASH_TOY, () => {
    const lips = [D.lip, 1200, 1420];
    for (let late = 0; late <= 60; late += 5) {
      const r = new RealPlay(DASH_TOY, 1), k = piece(r), n = k.rows[0]; r.safe = false; put(r, D.first, 730); till(r, () => !!k.worn && r.p.grounded, {}, 2); till(r, () => r.p.x > D.lip - 14, { right: true }, 12); till(r, () => n.phase === 'look');
      // (out of his basket in the middle of the look: caught)
      till(r, () => !!k.caught, { right: true, jump: true, press: true }, 2); till(r, () => !k.caught, {}, 4); run(r, 0.3); assert.ok(k.worn && r.p.x < D.lip + 20 && Number.isNaN(n.clock), `he sits at ${r.p.x.toFixed(0)}, and nobody looks till he moves`); const hp = r.p.hp;
      for (let i = 0; i < late; i++) r.frame({}); let t = 0, near = false; while (!k.caught && !(k.worn && r.p.x > D.next - 60) && t < 6) { const lip = r.p.grounded && lips.some((x) => x - r.p.x < 16 && x - r.p.x > -14); r.frame({ right: true, jump: lip || near, press: lip }); near = lip || (near && r.p.vy < 0); t += 1 / 30; }
      assert.ok(!k.caught && k.worn && r.p.x > D.next - 60 && r.p.hp === hp, `off ${(late / 30).toFixed(2)} s after he is back: ${k.caught ? 'caught again' : 'not home'} at ${r.p.x.toFixed(0)}, ${t.toFixed(2)} s`);
    }
    // (by the clock, from his hop out of it to the next look: a run of the longest that may be laid needs all of it. The toy's own is 70 px shorter)
    const r = new RealPlay(DASH_TOY, 1), k = piece(r), n = k.rows[0]; r.safe = false; put(r, D.first, 730); till(r, () => !!k.worn && r.p.grounded, {}, 2); till(r, () => r.p.x > D.lip - 14, { right: true }, 12); till(r, () => n.phase === 'look'); till(r, () => !!k.caught, { right: true, jump: true, press: true }, 2); till(r, () => !k.caught, {}, 4); run(r, 0.3);
    till(r, () => !Number.isNaN(n.clock), { press: true, jump: true }, 1); let t = 0; while ((n.phase as string) !== 'look' && t < 6) { r.frame({}); t += 1 / 30; } assert.ok(Math.abs(t - n.t.free - n.t.ears) < 0.1, `${t.toFixed(2)} s from his hop to the look: after a look it is ${(n.t.free + n.t.ears).toFixed(2)}`);
  });
});

test('WHAT THE LIGHT LIES ON: each floor under it on its own top, the water between them faint, nothing at his feet, on a floor over his lamp or past its reach', () => {
  const f = (x: number, width: number, y: number, more = {}) => ({ id: x, x, y, width, height: 24, type: 'solid', ...more }) as never, sea = [{ x0: 700, x1: 1400, y: 900 }];
  // (he stands on the pillar 940 to 1,060 at 800; one lower, one higher, one over his lamp, one broken, the bank from 1,200)
  const got = litSpans([f(940, 120, 800), f(780, 90, 830), f(1100, 60, 770), f(1090, 80, 700), f(700, 60, 800, { broken: true }), f(1200, 400, 810)], sea, 1000, 800, 260);
  assert.deepEqual(got, [{ x0: 740, x1: 780, y: 900, wet: true }, { x0: 780, x1: 870, y: 830 }, { x0: 870, x1: 940, y: 900, wet: true }, { x0: 940, x1: 966, y: 800 },
    { x0: 1034, x1: 1060, y: 800 }, { x0: 1060, x1: 1100, y: 900, wet: true }, { x0: 1100, x1: 1160, y: 770 }, { x0: 1160, x1: 1200, y: 900, wet: true }, { x0: 1200, x1: 1260, y: 810 }]);
  assert.deepEqual(litSpans([f(0, 2000, 800)], [], 1000, 800, 260), [{ x0: 740, x1: 966, y: 800 }, { x0: 1034, x1: 1260, y: 800 }], 'one floor: one patch a side, as before');
});

test('the otter asleep on the water: on clear water, clear of everything; he hurts nobody and is no floor; a bad one throws, in words', () => {
  const P = plankRow(), at = P.x1 + 500, lay = (naps: Array<{ x: number }>) => { const L = plankToyLayout('normal'); L.beats[0].naps = naps; return L; }, go = (naps: Array<{ x: number }>) => () => layDirect(threadFixtureLevel(PLANK_TOY), lay(naps), 'normal');
  const st = go([{ x: at }])(), none = go([])();
  assert.deepEqual(st.naps, [{ x: at }]); assert.equal(st.platforms.length, none.platforms.length, 'no floor of his');
  assert.throws(go([{ x: 300 }]), /the otter asleep at x 300: no clear water 160 px wide/); assert.throws(go([{ x: P.x0 + 60 }]), /no clear water 160 px wide/);
  assert.throws(go([{ x: P.x0 + 100 }]), /something stands in the water there/); assert.throws(go([{ x: at }, { x: at + 100 }]), /another sleeps on top of him/);
  const was = DIRECT_LEVELS[PLANK_TOY];
  DIRECT_LEVELS[PLANK_TOY] = { id: PLANK_TOY, layouts: [{ normal: lay([{ x: at }]), easy: lay([{ x: at }]) }] };
  try {
    withFixtureConfig(threadFixtureLevel(PLANK_TOY), () => {
      const r = new RealPlay(PLANK_TOY, 1), hp = r.p.hp; r.safe = false; r.p.invincibleTimer = 0;
      Object.assign(r.p, { x: at, y: P.sea - 60, vx: 0, vy: 0, grounded: false }); run(r, 2);
      assert.ok(r.p.hp === hp && r.p.swim, 'through him into the water, and nothing lost');
    });
  } finally { if (was) DIRECT_LEVELS[PLANK_TOY] = was; else delete DIRECT_LEVELS[PLANK_TOY]; }
});

test('the rows: each bad one throws, in words', () => {
  const lay = (id: string, s: Setting, f: (L: DirectLayout, row: LunchRow) => void) => {
    const L = LAYS[id](s);
    f(L, L.beats.flatMap((b) => b.lunch ?? [])[id === QUEUE_TOY ? 0 : 1]);
    return () => layDirect(threadFixtureLevel(id), L, s);
  };
  const set = (o: object, v: object) => Object.assign(o, v), T = basketRow('normal'), Q = queueRow('normal');
  for (const s of BOTH) for (const id of [LUNCH_TOY, QUEUE_TOY]) assert.doesNotThrow(lay(id, s, () => {}), `${id} ${s}`);
  const bad: Array<[string, RegExp, (L: DirectLayout, r: LunchRow) => void]> = [
    [LUNCH_TOY, /no otter is within 200 px/, (_, r) => set(r, { otters: r.otters.slice(0, 1) })],
    [LUNCH_TOY, /nobody looks/, (_, r) => set(r, { otters: [] })],
    [LUNCH_TOY, /stands on nothing/, (_, r) => set(r, { otters: r.otters.map((o) => ({ ...o, floor: 500 })) })],
    [LUNCH_TOY, /on a post with no water/, (_, r) => set(r, { otters: [...r.otters, { x: 2400, post: 60 }] })],
    [LUNCH_TOY, /has the first look/, (_, r) => set(r, { otters: r.otters.map((o, i) => (i === 2 ? { ...o, sleepy: true as const } : o)) })],
    [LUNCH_TOY, /one sleepy otter, not more/, (_, r) => set(r, { otters: r.otters.map((o) => ({ ...o, sleepy: true as const })) })],
    [LUNCH_TOY, /no basket/, (_, r) => set(r, { at: [] })],
    [LUNCH_TOY, /first basket stands before the stretch/, (_, r) => set(r, { at: [T.b.x0 + 100] })],
    [LUNCH_TOY, /no floor under all of it/, (_, r) => set(r, { at: [[T.b.basket, 700]] })],
    [LUNCH_TOY, /free between looks: 2\.2 to 5/, (_, r) => set(r, { free: 1.5 })],
    [LUNCH_TOY, /two clocks on him at once/, (_, r) => set(r, { x0: T.a.x1 + 200 })],
    [LUNCH_TOY, /further than he gets between two looks/, (L) => set(L.beats[2].lunch![0], { at: [T.c.basket, T.c.x1 - 40] })],
    [LUNCH_TOY, /a flag at x 2400 inside it/, (L) => set(L.beats[1], { flags: [{ x: 1880, floor: 770 }, { x: 2400, floor: 770 }] })],
    [LUNCH_TOY, /it breaks at x/, (_, r) => set(r, { breaks: 9000 })],
    [LUNCH_TOY, /the other basket has no floor/, (L) => set(L.beats[2].lunch![0], { passer: [T.c.x1, T.c.gap[0] + 50] })],
    [QUEUE_TOY, /rafts: a whole number, 4 or more/, (_, r) => set(r.queue!, { x1: r.queue!.x1 - 60 })],
    [QUEUE_TOY, /a raft 90 px wide/, (_, r) => set(r.queue!, { pitch: 90 })],
    [QUEUE_TOY, /over the water: 14 to 40/, (_, r) => set(r.queue!, { floor: 740 })],
    [QUEUE_TOY, /no basket to board it in/, (_, r) => set(r, { x0: Q.x0 - 200, at: [[Q.basket - 260, 770]], otters: [...r.otters, { x: Q.x0 - 100, floor: 770 }] })],
    [QUEUE_TOY, /not all inside the stretch/, (_, r) => set(r, { x1: r.queue!.x1 - 100 })],
    [QUEUE_TOY, /the queue .* comes on the spot of the rings/, (L) => set(L.beats[1], { rings: [{ at: Q.q.x0 + 200, up: 'fish' }] })],
    [QUEUE_TOY, /the otter who sits .* comes on the spot of the rings/, (L) => set(L.beats[0], { rings: [{ at: Q.sit.from, up: 'otter' }] })],
    [QUEUE_TOY, /no stump there to sit on/, (L) => set(L.beats[0].sits![0], { stump: Q.roots[1].x1 + 20 })],
    [QUEUE_TOY, /no gray water there to come up through/, (L) => set(L.beats[0].sits![0], { from: 300 })],
    [QUEUE_TOY, /he leaps \d+ px: 50 to 230/, (L) => set(L.beats[0].sits![0], { stump: Q.roots[1].x1 - 34 })],
    [LUNCH_TOY, /Dot covers her eyes at 'nonsense', which nothing says/, (_L, r) => set(r, { blind: 'nonsense' })],
    [QUEUE_TOY, /he starts 100 px off: 230 to 1200/, (L) => set(L.beats[0].sits![0], { near: 100 })],
    [QUEUE_TOY, /he sits 20 s: 1.5 to 8/, (L) => set(L.beats[0].sits![0], { stay: 20 })],
    [QUEUE_TOY, /or there is no time to cross/, (L) => set(L.beats[0].sits![0], { every: 3 })],
  ];
  for (const [id, say, f] of bad) assert.throws(lay(id, 'normal', f), say, String(say));
  // (a post is a place for an otter, over the line)
  assert.equal(feetOf({ x: 0, post: 62 }, 792), 730);
});

test('the toys: checked as any stage; in no shipped game; every stand-in paints, at its size', () => {
  for (const id of [LUNCH_TOY, QUEUE_TOY, CRUX_TOY, TRICKS_TOY]) for (const s of BOTH) { const v = validateStage(layDirect(threadFixtureLevel(id), LAYS[id](s), s)); assert.deepEqual(v.errors ?? [], [], `${id} ${s}`); }
  const env = process.env.NODE_ENV;
  try { process.env.NODE_ENV = 'production'; assert.equal(threadFixtureConfig('lunch'), null); assert.equal(threadFixtureFor(QUEUE_TOY), null); } finally { process.env.NODE_ENV = env; }
  const calls: string[] = [], g = new Proxy({}, { get: (_, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (...a: unknown[]) => { calls.push(`${String(k)}${a.length}`); }), set: () => true }) as unknown as CanvasRenderingContext2D;
  for (const [n, f] of Object.entries(BASKET_FRAMES) as Array<[BasketFrame, { n: number; w: number; h: number }]>) {
    assert.ok(f.w > 0 && f.h > 0 && f.n > 0);
    if (n !== 'otter' && n !== 'post' && n !== 'lantern') for (let i = 0; i < f.n; i++) { const was = calls.length; paintBasket(n, i, g); assert.ok(calls.length > was, `${n} ${i} paints`); }
  }
  assert.ok(spearTimes(true).rings > spearTimes(false).rings);
});

test('the bots reach the door by it; with the skill off the grown-up is put back again and again and never does', () => {
  for (const id of [LUNCH_TOY, QUEUE_TOY]) onToy(id, () => {
    for (const s of BOTH) { const a = castRun('adult', s, id, 1, 'touch'); assert.ok(a.pass, `${id} ${s}: ${a.end}`); }
    BASKET_SKILL.on = false;
    try { const b = castRun('adult', 'normal', id, 1, 'touch'); assert.ok(!b.pass && (b.putBacks?.length ?? 0) > 3, `${id}: with no skill: ${b.end}, ${b.putBacks?.length} put-backs`); } finally { BASKET_SKILL.on = true; }
  });
});
