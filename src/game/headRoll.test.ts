/** THE HEAD (headRoll.ts, pieces/headPiece.ts; ENG-W7HEAD), on the real engine at 30 frames and its toy (7-94). The first proof (DIRECT-52, the lead): his feet never leave it by themselves. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HEAD_ROW, HEAD_TOY, headToyLayout } from './direct/headHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect } from './direct/lay.ts';
import { HEAD } from './headRoll.ts';
import type { HeadPiece } from './pieces/headPiece.ts';
import { ride } from '../../tools/inspect/headPlay.ts';

const BOTH = ['normal', 'easy'] as const;
function onToy<R>(s: (typeof BOTH)[number], fn: () => R, roll?: number): R { setDifficulty(s); DIRECT_LEVELS[HEAD_TOY] = { id: HEAD_TOY, layouts: [{ normal: headToyLayout('normal', roll), easy: headToyLayout('easy', roll) }] }; try { return withFixtureConfig(threadFixtureLevel(HEAD_TOY), fn); } finally { delete DIRECT_LEVELS[HEAD_TOY]; setDifficulty('normal'); } }
function play(lets = true) {
  const r = new RealPlay(HEAD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece; r.safe = false;
  let n = 0; while (k.on !== 'on' && n++ < 60) r.frame({ right: true }); assert.equal(k.on, 'on', 'he walks off his ledge and comes down on it'); if (lets) r.frame({});
  const go = (secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); each?.(); } };
  /** the head on floor n, `d` px along its open way, rolling `way` (1: the open way) */
  const put = (f: number, d: number, way: 1 | -1 = 1) => { const q = k.row.path[f], b = k.ball; Object.assign(b, { k: f, x: q.x + q.way * d, y: q.y - HEAD.r, vx: q.way * way * b.roll, vy: 0, air: false, asleep: false, dir: q.way * way, look: q.way * way, stun: 0, bumped: false, kept: null }); k.on = 'on'; Object.assign(r.p, { x: b.x, y: b.top, vx: b.vx, vy: 0, grounded: true }); r.frame({}); };
  return { r, k, b: () => k.ball, go, put, did: (w: string) => k.log.filter((q) => q.what === w).length };
}
/** whatever the head does this long, he is on its top's middle, or in a hop of his own that ends there; and nothing is lost */
function stays(q: ReturnType<typeof play>, secs: number, pad: (i: number) => Pad, name: string) {
  const hp = q.r.p.hp; let air = 0;
  for (let i = 0; i < Math.round(secs * 30); i++) {
    q.r.frame(pad(i)); const off = q.r.p.y - q.b().top, up = q.k.on === 'hop' || q.r.p.vy < -60;
    assert.ok(q.k.on === 'on' || q.k.on === 'hop', `${name}, frame ${i}: he is ${q.k.on}`);
    if (up) { air++; assert.ok(off < 3, `${name}, frame ${i}: ${off.toFixed(0)} px into the stone`); assert.ok(air < 45, `${name}: up for ${(air / 30).toFixed(2)} s`); }
    else { air = 0; assert.ok(Math.abs(off) < 3, `${name}, frame ${i}: his feet are ${off.toFixed(1)} px from its top`); }
    assert.ok(Math.abs(q.r.p.x - q.b().x) < 10, `${name}, frame ${i}: ${(q.r.p.x - q.b().x).toFixed(0)} px aside`);
  }
  assert.ok(q.r.p.hp === hp && q.did('bar') === 0, name);
}

test('THE PROOF: his feet never leave it by themselves: asleep, setting off, trotting, over the edge, falling, landing, against the closed end and round again', () => {
  for (const s of BOTH) onToy(s, () => {
    const a = play(); stays(a, 3, () => ({}), `${s} asleep`); assert.ok(a.b().asleep && a.b().vx === 0, 'it sleeps until he leans'); stays(a, 14, () => ({ right: true }), `${s} two floors and a closed end`); assert.ok(a.did('land') >= 2 && a.did('bump') >= 1 && a.did('turns') >= 1, a.k.log.map((e) => e.what).join(' '));
    for (const pad of [{ left: true }, { right: true }, { down: true }] as Pad[]) { const q = play(); q.put(1, 200); stays(q, 2.2, () => pad, `${s} over an edge, ${JSON.stringify(pad)}`); assert.equal(q.did('drop'), 1); }
  });
});

test('THE PROOF, HOPPING: a hop begun at any frame before the edge, in the fall, or as it lands comes down on it again; a second jump too; and at the closed end', () => {
  for (const s of BOTH) onToy(s, () => {
    // (from 0.9 s before it drops to 0.3 s after it lands, every second frame; floors 0, 2 and 6 have no bar after them)
    for (const two of [false, true]) for (let at = 0; at < 54; at += 2) { const q = play(); q.put(1, 158); stays(q, 3, (i) => ({ press: i === at || (two && i === at + 9), jump: i >= at && i < at + (two ? 16 : 9) }), `${s} hop at frame ${at}${two ? ', and again' : ''}`); assert.ok(q.did('drop') === 1 && q.did('land') === 1); }
    for (let at = 0; at < 30; at += 3) { const q = play(); q.put(1, -110, -1); stays(q, 2, (i) => ({ press: i === at, jump: i >= at && i < at + 9 }), `${s} closed end, hop at ${at}`); assert.equal(q.did('bump'), 1); }
  });
});

test('a floor over him is a roof: jump as he will, his head never goes into it', () => {
  onToy('normal', () => { for (let at = 0; at < 20; at += 4) { const q = play(), roof = q.k.row.path[1].y + HEAD.slab; q.put(2, 120); q.b().vx = 0; let top = 1e9; for (let i = 0; i < 36; i++) { q.r.frame({ press: i === at || i === at + 8, jump: i >= at && i < at + 16 }); top = Math.min(top, q.r.p.y - 89); } assert.ok(top > roof - 12 && top < roof + 40, `his head ${Math.round(roof - top)} px into it`); } });
});

test('IT KEEPS HIS LEAN FOR THE NEXT FLOOR: never the one it is on; its eyes go there at once; it never goes before its breath is out', () => {
  for (const s of BOTH) onToy(s, () => {
    const breath = HEAD.breath[s], q = play(); q.r.frame({ right: true }); assert.ok(!q.b().asleep && q.b().look === 1); let t = 0; while (q.b().vx === 0 && t < 5) { q.r.frame({ right: true }); t += 1 / 30; } assert.ok(Math.abs(t - breath) < 0.1, `${s}: awake, it goes after ${t.toFixed(2)} s`);
    // (leaned early: it rolls on here, and goes the new way as it lands, without a wait where the breath is out)
    const long = play(false); long.go(0.8, { right: true }); assert.ok(long.b().asleep, 'the thumb that ran him onto it is no lean'); long.go(0.5, { right: true }); assert.ok(!long.b().asleep);
    const e = play(), f = e.k.row.path[1]; e.put(1, -60); e.r.frame({ left: true }); assert.equal(e.b().look, -1); e.go(0.2); assert.ok(e.k.look < -0.9, `its eyes are at ${e.k.look.toFixed(2)}`); e.go(1.5, {}, () => assert.equal(e.b().dir, f.way, 'not on this floor')); while (e.b().k === 1) e.r.frame({}); assert.equal(e.b().dir, -1); assert.ok(e.b().stun < 0.15 + (s === 'easy' ? 0.5 : 0), `${e.b().stun}`);
    // (at the last moment: it lands, and waits for the rest of its breath)
    const l = play(); l.put(1, 250); let since = 0; l.r.frame({ left: true }); while (l.b().k === 1 || l.b().vx === 0) { l.r.frame({}); since += 1 / 30; assert.ok(since < 5); } assert.ok(Math.abs(since - breath) < 0.15, `${s}: ${since.toFixed(2)} s after he said it`); assert.ok(l.b().vx < 0 && l.did('waits') === 1);
    // (changed his mind: the last word counts)
    const m = play(); m.put(1, 0); m.go(0.2, { left: true }); m.go(0.3, { right: true }); while (m.b().k === 1) m.r.frame({}); assert.equal(m.b().dir, 1);
  });
});

/** he has met one already */
const knows = (k: HeadPiece) => { (k as unknown as { shown: boolean }).shown = true; };
test('THE CLUB: the head goes under; he ducks under it, or hops, with a quarter of a second to spare, and it swings away; the first he ever meets he ducks by himself, no thumb on it; he who does neither at the next is off it, no heart, and up again in under two seconds', () => {
  for (const s of BOTH) onToy(s, () => {
    let ok = 0; for (let at = 0; at < 24; at++) { const q = play(); knows(q.k); q.put(4, 60); q.go(1.4, {}, undefined); const z = play(); knows(z.k); z.put(4, 60); for (let i = 0; i < 42; i++) z.r.frame({ press: i === at, jump: i >= at && i < at + 9 }); if (z.did('over') === 1 && z.did('bar') === 0) ok++; if (at === 0) assert.equal(q.did('bar'), 1); }
    assert.ok(ok / 30 >= 0.25, `${s}: the hop may begin in ${(ok / 30).toFixed(2)} s`); console.log(`    ${s}: the hop over a bar may begin in a window of ${(ok / 30).toFixed(2)} s`);
    for (const pad of [{}, { left: true }, { right: true, jump: true, press: true }] as Pad[]) { const q = play(), hp = q.r.p.hp; knows(q.k); q.put(4, 110); let t = 0; while (q.did('bar') === 0 && t < 2) { q.r.frame({}); t += 1 / 30; } const x = q.b().x; t = 0; while (q.k.on !== 'on' && t < 5) { q.r.frame(pad); t += 1 / 30; } assert.ok(Math.abs(q.b().x - x) < 30, `it waits for him: ${Math.round(q.b().x - x)} px on`); assert.ok(t < 2 && q.r.p.hp === hp, `${t.toFixed(1)} s`); q.go(1); assert.equal(q.did('bar'), 1, 'not twice'); }
    // (thumb down: under it, from half a second before it on; let go before it is there, it has him)
    for (const [upto, off] of [[40, 0], [10, 1]] as const) { const q = play(); knows(q.k); q.put(4, 60); for (let i = 0; i < 45; i++) q.r.frame({ down: i < upto }); assert.equal(q.did('bar'), off, `${s}: down for ${upto} frames`); if (!off) assert.equal(q.did('over'), 1); }
    // (the first: he ducks by himself, and is under it; the second has him)
    const q = play(); q.put(4, 60); let low = 0; for (let i = 0; i < 45; i++) { q.r.frame({}); low += Number(q.r.p.ducking); } assert.ok(low > 5 && q.did('bar') === 0 && q.did('over') === 1, `${s}: low for ${low} frames`); q.put(7, 60); q.go(1.5); assert.equal(q.did('bar'), 1);
  });
});

test('EVERYBODY GETS DOWN: who reads the next floor, who leans at the last moment, a first-time child; who leans early is quickest. WHO NEVER LEANS AGAIN does not: it comes down one floor and waits there for a word, for ever; one lean, and it goes that way', () => {
  for (const s of BOTH) {
    const [sure, late, child] = (['sure', 'late', 'child'] as const).map((w) => [1, 2, 3].map((seed) => ride(w, s, { seed, bars: seed === 3 ? 0 : 1 })));
    for (const [n, L] of Object.entries({ sure, late, child })) for (const q of L) assert.ok(q.down && q.t < 90 && q.feet < 3 && q.aside < 10, `${s} ${n}: ${q.down} ${q.t.toFixed(0)} s, feet ${q.feet.toFixed(1)}, aside ${q.aside.toFixed(1)}`);
    assert.ok(sure[0].t < late[0].t - 3 && sure[0].bumps === 0);
    onToy(s, () => { for (const way of [1, -1] as const) { const q = play(); q.go(0.2); q.go(0.1, way > 0 ? { right: true } : { left: true }); q.go(60); assert.equal(q.b().k, 1, `${s}: a minute with no thumb: floor ${q.b().k + 1}`); assert.ok(q.b().asks && q.b().vx === 0 && q.k.on === 'on'); const x = q.b().x; q.go(1.2, way > 0 ? { right: true } : { left: true }); assert.ok((q.b().x - x) * way > 40, 'and at a word it goes'); } });
    console.log(`    ${s}: ${Object.entries({ sure, late, child }).map(([n, L]) => `${n} ${L.map((q) => `${q.t.toFixed(0)} s`).join('/')} (wrong ends ${L.map((q) => q.bumps).join('/')})`).join(', ')}`);
  }
});

test('AT THE END it lets him go: he walks off it and out by the door', () => {
  onToy('normal', () => { const q = play(), last = q.k.row.path.length - 1; q.put(last, 200); let t = 0; while (!(q.r.e as unknown as { isGameOver: boolean }).isGameOver && t < 12) { q.r.frame({ right: true }); t += 1 / 30; } assert.ok(q.k.on === 'done' && q.r.p.x > q.k.row.end.x + 300, `${q.k.on} at ${Math.round(q.r.p.x)} after ${t.toFixed(1)} s`); });
});

/** him on his ledge, the head asleep under it */
function ledge() { const r = new RealPlay(HEAD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece; r.safe = false; return { r, k }; }
test('ASLEEP IT IS EASY TO LAND ON: any hop off the ledge, one or two, his thumb held or let go, comes down on it, and gently', () => {
  for (const s of BOTH) onToy(s, () => {
    for (let at = 0; at < 9; at++) for (const two of [false, true]) for (const held of [true, false]) {
      const { r, k } = ledge(), name = `${s}, a hop at frame ${at}${two ? ', and again' : ''}${held ? '' : ', his thumb let go'}`; let fast = 0, on = false;
      for (let i = 0; i < 90 && k.on === 'waits'; i++) { const x = r.p.x; r.frame({ right: held || i <= at + 1, press: i === at || (two && i === at + 12), jump: i >= at && i < at + (two ? 24 : 12) }); if (k.on !== 'waits') { on = true; break; } fast = Math.max(fast, Math.abs(r.p.x - x) * 30); assert.ok(r.p.y < k.ball.top + 40, `${name}: he is past it, at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`); }
      assert.ok(on, name); assert.ok(fast < 480, `${name}: ${fast.toFixed(0)} px/s across`);
    }
  });
});

test('WHOEVER IS ON THE FLOOR BESIDE IT has not lost his ride: it is shut till the head rolls, a hop has him up, the head pushes the stopper out, and a put-back sets it again', () => {
  for (const s of BOTH) onToy(s, () => {
    const f = HEAD_ROW.path[0], open = f.x + HEAD.open;
    for (const from of [-200, 130, 220]) {
      const { r, k } = ledge(), hp = r.p.hp; Object.assign(r.p, { x: f.x + from, y: f.y, vx: 0, vy: 0, grounded: true });
      if (from > 0) for (let i = 0; i < 90; i++) { r.frame({ right: true, press: i % 40 === 0 || i % 40 === 12, jump: i % 40 < 24 }); assert.ok(r.p.x < open - 4 && r.p.y < f.y + 5, `${s}: he is out, at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`); if (k.on !== 'waits') break; }
      for (let i = 0; i < 240 && k.on === 'waits'; i++) { const d = k.ball.x - r.p.x; r.frame({ left: d < -30, right: d > 30, press: i % 30 === 0 || i % 30 === 12, jump: i % 30 < 22 }); }
      assert.equal(k.on, 'on', `${s}, from ${from}: he never gets on it`); assert.equal(r.p.hp, hp);
    }
    const q = play(), pl = q.r.platforms.find((p) => p.id === q.k.row.plug)!; assert.ok(!pl.broken); let t = 0; while (q.did('land') === 0 && t < 12) { q.r.frame({ right: true }); t += 1 / 30; } assert.ok(pl.broken && q.did('plug') === 1 && q.did('land') === 1, `${s}: it goes on down`); q.k.respawn(); assert.ok(!pl.broken);
  });
});

test('FASTER RIDES (170 and 190 px/s): his feet never leave it there either, a hop comes down on it, the bars can be hopped, and everybody gets down', () => {
  for (const v of [170, 190]) for (const s of BOTH) {
    onToy(s, () => {
      const a = play(); stays(a, 12, () => ({ right: true }), `${s} at ${v}`); assert.ok(a.did('land') >= 2); assert.equal(a.b().roll, v); const w = play(); w.put(1, 0); w.go(1); assert.ok(Math.abs(Math.abs(w.b().vx) - v) < 2, `${w.b().vx}`);
      for (let at = 0; at < 54; at += 6) { const q = play(); q.put(1, 158); stays(q, 3, (i) => ({ press: i === at, jump: i >= at && i < at + 9 }), `${s} at ${v}, hop at frame ${at}`); }
      let ok = 0; for (let at = 0; at < 24; at++) { const z = play(); z.put(4, 60); for (let i = 0; i < 42; i++) z.r.frame({ press: i === at, jump: i >= at && i < at + 9 }); if (z.did('over') === 1 && z.did('bar') === 0) ok++; } assert.ok(ok / 30 >= 0.25, `${s} at ${v}: a window of ${(ok / 30).toFixed(2)} s`); console.log(`    ${s} at ${v}: the hop over a bar may begin in ${(ok / 30).toFixed(2)} s`);
    }, v);
    const R = (['sure', 'late', 'child', 'never'] as const).map((w) => ride(w, s, { roll: v, bars: 1 })); for (const q of R) assert.ok(q.down && q.t < 90 && q.feet < 3 && q.aside < 10); console.log(`    ${s} at ${v}: ${R.map((q) => `${q.t.toFixed(0)} s`).join(' / ')}`);
  }
});

test('a bad one throws, in words', () => {
  const bad = (f: (L: ReturnType<typeof headToyLayout>) => void, say: RegExp) => { const L = structuredClone(headToyLayout('normal')); f(L); assert.throws(() => layDirect(threadFixtureLevel(HEAD_TOY), L, 'normal'), say); }, h = (L: ReturnType<typeof headToyLayout>) => L.beats[0].heads![0];
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEAD_TOY), headToyLayout(s), s));
  bad((L) => { L.beats[0].floors![2].x0 += 60; }, /no floor under it at x/); bad((L) => { L.beats[0].floors![2].x1 += 120; }, /its open end is not open/); bad((L) => { h(L).path[3].x += 40; }, /the next landing is at/); bad((L) => { h(L).path[4].bar = 60; }, /its bar hangs 60 px along/);
  bad((L) => { h(L).roll = 260; }, /the head rolls 260 px\/s: 120 to 190/); bad((L) => { h(L).end.y += 20; }, /the head's end/); bad((L) => { h(L).path.splice(3, 1); }, /the next landing is at/); bad((L) => { L.beats[0].heads!.push(h(L)); }, /one a level/);
  bad((L) => { for (const f of L.beats[0].floors!) if (f.y > h(L).path[3].y) f.y -= 20; h(L).path = h(L).path.map((q, k) => (k > 3 ? { ...q, y: q.y - 20 } : q)); h(L).end.y -= 20; }, /the next floor is 325 px down: 340 or more/);
});
