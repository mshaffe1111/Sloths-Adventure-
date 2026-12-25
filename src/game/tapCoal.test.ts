/** THE SLOW COAL HE TAPS BACK (tapCoal.ts, pieces/tapCoalPiece.ts; ENG-W9FIRE), in the real engine: it comes, he taps it, it comes again; how he meets it is how it comes back; it never costs a heart; and what is heard and seen of it really is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAL_AT, COAL_TOY, coalLayout, coalRow } from './direct/coalHarness.ts';
import type { TapCoalPiece } from './pieces/tapCoalPiece.ts';
import { tapCoalFaults } from './tapCoal.ts';
import { handFor, WHO } from '../../tools/difficulty/fireHands.ts';

const SETS = ['normal', 'easy'] as const;
const on = (set: 'normal' | 'easy', ever = false) => { const r = chairToy(COAL_TOY, () => coalLayout(ever), set), C = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'tapCoal') as unknown as TapCoalPiece; r.safe = false; return { r, C, c: () => C.runs[0] }; };
const till = (o: ReturnType<typeof on>, ok: () => boolean, pad: () => object = () => ({}), most = 300) => { let n = 0; while (!ok() && n++ < most) o.r.frame(pad()); assert.ok(ok(), `not so after ${most} steps: ${o.c().phase}, he at ${Math.round(o.r.p.x)}`); };
const count = (o: ReturnType<typeof on>, what: string) => o.C.log.filter((q) => q.what === what).length;

test('three thumbs, late, a child\'s, one that never stops: each taps six home, the last stays in the lamp, no heart is lost, both settings', () => {
  for (const set of SETS) for (const who of WHO) {
    const o = on(set), hand = handFor(who), hp = o.r.p.hp; let n = 0;
    while (o.c().phase !== 'lit' && n++ < 30 * 40) o.r.frame(hand(o.r.e as never));
    assert.equal(o.c().phase, 'lit', `${set} ${who}`); assert.equal(count(o, 'tap'), 6); assert.equal(o.r.p.hp, hp);
  }
});
test('it is heard and seen: every tap a thump, a note and sparks, every landing its dust and its sound, counted at the speaker', () => {
  const o = on('normal'), said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playSniff', 'playHitImpact', 'playRoadStep', 'playWhoosh', 'playPuzzle'], was = names.map((n) => s[n]);
  names.forEach((n, i) => { s[n] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? `${n}: no such sound` : n); return v; }; });
  try { const hand = handFor('late'); let n = 0; while (o.c().phase !== 'lit' && n++ < 1200) o.r.frame(hand(o.r.e as never)); } finally { names.forEach((n, i) => { s[n] = was[i]; }); }
  const heard = (n: string) => said.filter((q) => q === n).length;
  assert.ok(heard('playHitImpact') >= 6); assert.equal(heard('playRoadStep'), 7, 'six notes and the lamp\'s'); assert.ok(heard('playWhoosh') >= 6);
  assert.equal(heard('playPuzzle'), count(o, 'lands') + count(o, 'hot')); assert.ok(!said.some((q) => q.includes('no such')), said.join());
  assert.equal(o.C.sparks.made, count(o, 'tap') + count(o, 'lands') + count(o, 'hot') + 1);
});
test('how he meets it is how it comes back: settled it goes low; out of a jump it is a lob, and comes again higher', () => {
  const tall = (jump: boolean) => {
    const o = on('normal', true);
    till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
    if (jump) { o.r.frame({ press: true, jump: true }); for (let i = 0; i < 3; i++) o.r.frame({ jump: true }); }
    o.r.frame({ punch: true }); till(o, () => count(o, 'tap') === 1, undefined, 20);
    till(o, () => count(o, 'comes') === 2); let top = Infinity; till(o, () => o.c().phase === 'hops', () => { top = Math.min(top, o.c().y); return {}; });
    return COAL_AT.floor - top;
  };
  const low = tall(false), high = tall(true);
  assert.ok(high > low + 60, `low ${Math.round(low)}, high ${Math.round(high)}`);
});
test('a rally gets quicker, touch by touch, to about 1.1 s by the fifth, on Easy 1.4; let one settle, and it is slow again', () => {
  for (const set of SETS) {
    const o = on(set, true), taps = () => o.C.log.filter((q) => q.what === 'tap').map((q) => q.t); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true }));
    const volley = () => { const c = o.c(), d = c.x - o.r.p.x; return (c.phase === 'come' || c.phase === 'hops') && Math.abs(d) < 84 && o.r.p.y - c.y < 60 ? { punch: true } : {}; };
    till(o, () => taps().length >= 6, volley, 600);
    const t = taps(), gap = t.slice(1).map((q, i) => q - t[i]), say = `${set}, touch to touch: ${gap.map((q) => q.toFixed(2)).join(' ')}`;
    assert.ok(gap[0] > 1.5 && gap[0] < 1.95, say); for (let i = 1; i < 4; i++) assert.ok(gap[i] <= gap[i - 1] + 0.07, say);
    assert.ok(Math.abs(gap[3] - (set === 'easy' ? 1.4 : 1.1)) < 0.13, say);
    till(o, () => o.c().phase === 'spot'); assert.equal(o.c().run, 0); const n = taps().length; till(o, () => taps().length > n, () => ({ punch: o.c().phase === 'spot' }), 40); till(o, () => taps().length > n + 1, volley);
    const u = taps(); assert.ok(u[n + 1] - u[n] > 1.5, `after a miss: ${(u[n + 1] - u[n]).toFixed(2)}`);
  }
});
test('belted, it goes far, there is a sniff and a wait, and it comes again more slowly', () => {
  const o = on('normal', true); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
  const come = o.c().arc.T; void come;
  (o.r.e.input.state as { megaPunchPressed: boolean }).megaPunchPressed = true; (o.r.e as { atk: unknown }).atk = null;
  const e = o.r.e as unknown as { startAttack(w: string): void }; e.startAttack('mega'); o.r.frame({});
  till(o, () => count(o, 'belt') === 1, undefined, 20); till(o, () => count(o, 'sniff') === 1); assert.equal(count(o, 'comes'), 1); till(o, () => count(o, 'comes') === 2);
  assert.ok(o.c().arc.T > 1.05, `${o.c().arc.T}`); assert.equal(o.c().taps, 1, 'and it counts');
});
test('it never costs a heart, and never puts him in a wall or off the floor: he runs through it both ways, stands, hops on it; two walls beside him', () => {
  for (const set of SETS) for (const way of [1, -1, 0]) {
    const o = on(set, true), hp = o.r.p.hp; till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
    for (let i = 0; i < 240; i++) { const f = Math.floor(i / 40) % 2 ? -way : way; o.r.frame({ right: f > 0, left: f < 0, press: way === 0 && i % 25 === 0, jump: way === 0 }); assert.ok(o.r.p.y <= COAL_AT.floor + 1 && o.r.p.x > 20 && o.r.p.x < COAL_AT.width); }
    assert.equal(o.r.p.hp, hp); if (way) assert.ok(count(o, 'hot') > 0, 'it is hot');
  }
  // (a wall close behind him: he hops up, never back into it)
  const o = on('normal', true); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
  const side = o.c().x > o.r.p.x ? 1 : -1, face = o.r.p.x - side * 40, wall = { ...o.r.platforms[0], id: 9999, x: side > 0 ? face - 40 : face, y: COAL_AT.floor - 300, width: 40, height: 300 }; o.r.platforms.push(wall);
  let n = 0; while (!count(o, 'hot') && n++ < 90) o.r.frame({ right: side > 0, left: side < 0 });
  assert.ok(count(o, 'hot')); for (let i = 0; i < 30; i++) { o.r.frame({}); assert.ok((o.r.p.x - face) * side > 0, `in the wall: ${o.r.p.x - face}`); }
});
test('a row that cannot run fair is refused, by name', () => {
  const floors = [{ x0: 0, x1: 2000, y: 1000 }];
  assert.deepEqual(tapCoalFaults(coalRow(640, 1000), floors), []);
  assert.match(tapCoalFaults(coalRow(640, 900), floors).join(), /level floor/); assert.match(tapCoalFaults(coalRow(640, 1000, { from: { x: 700, up: 100 } }), floors).join(), /out of the dark/); assert.match(tapCoalFaults(coalRow(640, 1000, { from: { x: 1100, up: 150 } }), floors).join(), /out of the picture/); assert.match(tapCoalFaults(coalRow(640, 1000, { beside: 6 }), floors).join(), /fewer than all/);
});
