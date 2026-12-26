/**
 * HE DOES WHAT I DID (copyHand.ts, pieces/copyHandPiece.ts; SCOUT-W7's w7-10-minute.txt; ENG-W7DIG): the minute before the Golem's fight, on the real engine. The full thousand plays:
 * npx tsx tools/inspect/golemPlays.ts 500.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { golemPlay } from '../../tools/inspect/golemPlays.ts';
import { chairToy } from './direct/chairsToy.ts';
import { GOLEM_ROW as R, GOLEM_TOY, golemToyLayout } from './direct/golemHarness.ts';
import { COPY } from './copyHand.ts';
import { CopyHandPiece } from './pieces/copyHandPiece.ts';
import { roomXRange, ROOM_SEE, usualZoom } from './cameraFollow.ts';
import { sound } from './audio.ts';
import type { Pad, RealPlay } from './realPlay.ts';

const open = (setting: 'normal' | 'easy' = 'normal') => {
  const r = chairToy(GOLEM_TOY, golemToyLayout, setting), H = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as CopyHandPiece;
  return { r, p: r.p, H, it: H.it };
};
const run = (r: RealPlay, n: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
const HOP: Pad = { press: true, jump: true };

test('whatever he tries, the hand lands only where he was one breath ago, the same way round, everything comes back once and in order, and he is never shut in', () => {
  const sum = { hops: 0, punches: 0, back: 0, oofs: 0, climbs: 0 };
  // (every second play on the page\'s own loop: uneven frames, a pause in the middle)
  for (const s of ['normal', 'easy'] as const) for (let k = 1; k <= 40; k++) {
    const q = golemPlay(k, s, 24, k % 2 === 0);
    assert.deepEqual(q.red, []);
    // (the hand rising off him after it has landed on him, or a wall to get round: a third of a second, and it has no body)
    assert.ok(q.brush < 0.35, `${s} ${k}: it stood in him ${q.brush.toFixed(2)} s`);
    sum.hops += q.hops; sum.punches += q.punches; sum.back += q.back; sum.oofs += q.oofs; sum.climbs += q.climbs;
  }
  assert.equal(sum.back, sum.hops + sum.punches);
  assert.ok(sum.hops > 800 && sum.punches > 1500 && sum.oofs > 200 && sum.climbs > 2000, `the plays tried it all: ${JSON.stringify(sum)}`);
});

test('it begins still: palm up, no breath, however he walks about; the first thing he does is the first breath', () => {
  const was = { i: sound.breathIn, o: sound.breathOut }, heard: string[] = [];
  sound.breathIn = () => { heard.push('in'); }; sound.breathOut = () => { heard.push('out'); };
  try {
    const { r, H, it } = open();
    run(r, 40, { left: true }); run(r, 60, { right: true }); run(r, 60);
    assert.equal(it.awake, 0); assert.equal(it.hand.act, 'lies'); assert.equal(it.hand.x, R.lies); assert.deepEqual(heard, []); assert.deepEqual(H.told, []);
    // three signs, all on the frame it is done: a finger, the eyes, the print; and the breath
    r.frame({ punch: true });
    for (let k = 0; k < 4 && !it.count.punches; k++) r.frame();
    assert.equal(it.count.punches, 1);
    assert.equal(it.finger, 0); assert.equal((H as unknown as { wide: number }).wide, 1); assert.equal(it.prints.length, 1); assert.deepEqual(heard, ['in']);
    // it turns over and is up before the breath is out
    run(r, 30); assert.equal(it.awake, 0, 'still palm up half a breath on');
    run(r, 26); assert.ok(it.awake > 0.9 && it.count.copied === 0);
    run(r, 6); assert.equal(it.count.copied, 1); assert.equal(it.prints.length, 0, 'the print is out as the hand is there');
  } finally { sound.breathIn = was.i; sound.breathOut = was.o; }
});

test('his print burns down in exactly one breath, 2.0 s and on Easy 2.5', () => {
  for (const [s, breath] of [['normal', 2], ['easy', 2.5]] as const) {
    const { r, it } = open(s);
    run(r, 5); r.frame({ punch: true }); while (!it.prints.length) r.frame();
    let n = 0, was = 1; while (it.prints.length) { const k = it.print!; assert.ok(k <= was); was = k; r.frame(); n++; }
    assert.ok(Math.abs(n / 30 - breath) < 1 / 30 + 1e-6, `${s}: ${(n / 30).toFixed(2)} s`);
    assert.equal(it.count.copied, 1);
  }
});

test('one breath, however many things he does in it: in from the first, out once, as the last of them lands', () => {
  const was = { i: sound.breathIn, o: sound.breathOut }, heard: Array<[string, number, number]> = [];
  try {
    const { r, it } = open();
    sound.breathIn = (k: string, u: number, left: number) => { assert.equal(k, 'golem'); assert.ok(u > -1e-6 && u < 1 && left > 0); heard.push(['in', it.t, left]); }; sound.breathOut = () => { heard.push(['out', it.t, 0]); };
    run(r, 5); r.frame({ punch: true }); run(r, 20); r.frame({ punch: true }); run(r, 20); r.frame(HOP); run(r, 100);
    assert.deepEqual({ ...it.count, oofs: 0, scratched: 0 }, { hops: 1, punches: 2, copied: 3, oofs: 0, scratched: 0 });
    assert.equal(heard.filter((q) => q[0] === 'out').length, 1);
    assert.equal(heard.at(-1)![0], 'out');
    const ins = heard.filter((q) => q[0] === 'in');
    for (let i = 1; i < ins.length; i++) assert.ok(ins[i][1] - ins[i - 1][1] < 0.05, 'it never leaves off in between');
  } finally { sound.breathIn = was.i; sound.breathOut = was.o; }
});

test('with the breath switched off the hand does the very same', () => {
  const play = () => { const { r, H, p } = open(); run(r, 5); r.frame(HOP); run(r, 40); run(r, 12, { left: true }); r.frame({ punch: true }); run(r, 90); return JSON.stringify([H.told, p.x, p.y]); }, a = play();
  CopyHandPiece.breathes = false;
  try { assert.equal(play(), a); } finally { CopyHandPiece.breathes = true; }
});

test('he stands where he was: it lands on him, he rolls over and is up in 0.7 s, and it costs him nothing', () => {
  const { r, p, H, it } = open(), hearts = (r.e as unknown as { player: { health: number } }).player.health;
  run(r, 5); r.frame(HOP); while (!it.count.copied) r.frame();
  assert.equal(it.count.oofs, 1);
  const swings = (r.e as unknown as { swingId: number }).swingId;
  let n = 0, far = 0; const x = p.x;
  while (it.rolled > 1e-9) { r.frame({ left: true, punch: true }); n++; far = Math.max(far, p.x - x); }
  assert.ok(Math.abs(n / 30 - COPY.roll) < 0.04); assert.ok(far > 60, `he goes over, whatever his thumb says (${far.toFixed(0)} px)`); assert.equal((r.e as unknown as { swingId: number }).swingId, swings, 'and it does nothing');
  assert.equal(it.count.punches, 0, 'what his thumb did meanwhile was no doing of his');
  // (and the very first frame he is up, what he does is his own doing)
  r.frame({ left: true, ...HOP }); run(r, 34, { left: true }); assert.equal(it.count.hops, 2);
  run(r, 12, { right: true });
  run(r, 4, { left: true }); const y = p.x; run(r, 6, { left: true }); assert.ok(p.x < y - 20, 'and is his own again');
  assert.equal((r.e as unknown as { player: { health: number } }).player.health, hearts);
  assert.ok(H.told.some((q) => q.what === 'Oof!'));
});

test('up the vine it climbs beside him a breath later, as high as he was', () => {
  const { r, p, it } = open(), ys: number[] = [];
  run(r, 5); r.frame({ punch: true }); run(r, 75); run(r, 40, { right: true });
  let best = 0, off = 0, seen = 0;
  for (let i = 0; i < 130; i++) { r.frame(i < 40 ? { up: true } : {}); ys.push(p.y); if (it.hand.act === 'climb') { seen++; best = Math.max(best, R.floor - it.hand.y); const was = ys[ys.length - 61]; if (was !== undefined && i > 72) off = Math.max(off, Math.abs(was - it.hand.y + it.hand.up)); assert.ok(it.hand.x <= R.vine.x - COPY.beside + 50); } }
  assert.ok(R.floor - Math.min(...ys) > 100, 'he is up it');
  assert.ok(seen > 30 && best > 100, `the hand too (${best.toFixed(0)} px)`);
  // (a frame or two behind as he takes hold)
  assert.ok(off < 36, `level with where he was (${off.toFixed(0)} px off)`);
});

test('a hop remembered where he took off (the sheet\'s open question) comes back there, a breath after he left the floor', () => {
  CopyHandPiece.off = true;
  try {
    const { r, p, it } = open(); run(r, 5, { left: true });
    const x = p.x; r.frame({ ...HOP, left: true }); run(r, 20, { left: true }); assert.equal(it.count.hops, 1, 'at once');
    while (!it.count.copied) r.frame();
    assert.ok(Math.abs(it.hand.x - x) < 14 && Math.abs(p.x - x) > 60);
  } finally { CopyHandPiece.off = false; }
});

test('HE SCRATCHES HIS BELLY: he has done his first thing and stands a second; a breath after him the hand scratches the giant\'s, as long as he did, with no print and no harm (DIRECT-65)', () => {
  for (const [s, breath] of [['normal', 2], ['easy', 2.5]] as const) {
    const { r, H, it } = open(s), when = (what: string) => H.told.find((q) => q.what === what)?.t;
    run(r, 200); assert.equal(when('he scratches'), undefined, 'not before he has done anything');
    // (he goes out of the way of what will come, and stands there)
    r.frame({ punch: true }); run(r, 16, { left: true }); for (let x = Infinity; Math.abs(r.p.x - x) > 0.2;) { x = r.p.x; r.frame(); }
    const t0 = it.t; let at = 0, busy = 0;
    run(r, Math.round((1 + breath + 9) * 30), {}, () => { if (it.hand.act === 'scratch') { busy++; at ||= it.t; assert.equal(it.todo.length, 0); assert.ok(it.belly.y < R.floor - 60); } });
    assert.ok(Math.abs(when('he scratches')! - t0 - COPY.stands) < 0.07, `${s}: he scratches ${(when('he scratches')! - t0).toFixed(2)} s after`);
    assert.ok(Math.abs(at - when('he scratches')! - breath) < 0.04, `${s}: the hand ${(at - when('he scratches')!).toFixed(2)} s after him`);
    assert.ok(Math.abs(busy / 30 - COPY.scratch) < 0.07, `for ${(busy / 30).toFixed(2)} s`);
    assert.deepEqual([it.count.scratched, it.count.copied, it.count.punches + it.count.hops, it.prints.length], [1, 1, 1, 0], 'once in a stand, and it is no hop and no punch');
  }
});

test('he scratches short, so does the hand; he does something new, and it leaves off at once and is there in time; it never scratches while a thing is due', () => {
  const { r, H, it } = open(), until = (fn: () => boolean) => { let n = 0; while (!fn() && n++ < 400) r.frame(); assert.ok(n < 400); };
  run(r, 5); r.frame({ punch: true }); run(r, 16, { left: true }); until(() => H.told.some((q) => q.what === 'he scratches'));
  // (a third of a second of it, and he walks off)
  run(r, 10); run(r, 14, { right: true }); let busy = 0; run(r, 75, {}, () => { if (it.hand.act === 'scratch') busy++; });
  assert.ok(busy >= 8 && busy <= 13, `the hand scratched ${busy} frames for his ten`);
  // (he stands again, and as it scratches he hops)
  until(() => it.hand.act === 'scratch'); run(r, 6); r.frame(HOP); until(() => it.count.hops === 1);
  assert.notEqual(it.hand.act, 'scratch', 'it leaves off the moment he lands');
  const was = it.count.copied; run(r, 62, {}, () => assert.ok(!(it.hand.act === 'scratch' && it.todo.length))); assert.equal(it.count.copied, was + 1);
});

test('it turns round after him, a breath later', () => {
  const { r, it } = open(), faced: number[] = [];
  run(r, 5); r.frame({ punch: true }); run(r, 80); run(r, 3, { left: true }); run(r, 4); run(r, 3, { right: true }); run(r, 4); run(r, 3, { left: true });
  run(r, 80, {}, () => { if (faced.at(-1) !== it.hand.f) faced.push(it.hand.f); });
  assert.deepEqual(faced.slice(-3), [-1, 1, -1]);
});

test('the whole room is seen upright, its walls with it, and the camera keeps to it', () => {
  const w = 390, z = usualZoom(w, 844, R.height, { port: R.x1 - R.x0 + 2 * ROOM_SEE }), vw = w / z, [lo, hi] = roomXRange(R, vw);
  assert.ok(lo <= R.x0 - ROOM_SEE + 1 && lo + vw >= R.x1 + ROOM_SEE - 1 && hi === lo);
  assert.deepEqual(roomXRange({ x0: 0, x1: 1000 }, 500), [-ROOM_SEE, 500 + ROOM_SEE]);
});

test('up the vine the hand has the wall behind it, never his face, upright and sideways', () => {
  // (his head is 316 px wide and its chin 150 over the floor, before it is drawn bigger, higher and aside: copyHandPiece.ts drawHall)
  const mid = (R.x0 + R.x1) / 2, left = R.vine.x - COPY.beside - 34;
  for (const h of [540, 1082]) {
    const q = CopyHandPiece.size({ view: { h } } as never), side = mid - q.aside + 158 * q.k, chin = 150 * q.k + q.lift;
    assert.ok(left >= side || R.vine.high + 100 <= chin, `view ${h}: the hand from ${left}, up to ${R.vine.high + 100}; his cheek at ${side.toFixed(0)}, his chin ${chin.toFixed(0)} up`);
  }
});

test('it is drawn in every state without a broken number, and the canvas is left as it was', () => {
  for (const [w, h] of [[500, 1082], [1170, 540]]) {
    const { r, H, p } = open(); let depth = 0, calls = 0;
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (t, k) => (k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k in t ? t[k as string] : (...q: unknown[]) => { calls++; for (const v of q) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)}(${q.join(', ')})`); }),
      set: (t, k, v) => { assert.ok(typeof v !== 'number' || Number.isFinite(v), String(k)); t[k as string] = v; return true; },
    }) as unknown as CanvasRenderingContext2D, host = { view: { x: 340, y: 200, w, h, zoom: 1 }, player: p, platforms: (r.e as unknown as { platforms: unknown[] }).platforms } as never;
    const look = () => { for (const l of ['world', 'front'] as const) H.draw(ctx, l, host); assert.equal(depth, 0); };
    look(); run(r, 5); r.frame(HOP); run(r, 100, {}, look); r.frame({ punch: true }); run(r, 70, {}, look); run(r, 40, { right: true }, look); run(r, 40, { up: true }, look); run(r, 80, {}, look);
    assert.ok(calls > 5000 && H.it.count.oofs > 0);
  }
});

test('the slab: he walks up on it and off it, and it is no hop; when it breaks the hand stands on the floor', () => {
  const { r, p, it, H } = open(), S = R.slab, ys: number[] = [];
  run(r, 5, { left: true });
  for (let n = 0; n < 200 && p.x > S.x - S.w / 2 - 20; n++) { r.frame({ left: true }); ys.push(p.y); if (Math.abs(p.x - S.x) < S.w / 2 - 30) assert.ok(Math.abs(p.y - (R.floor - S.h)) < 1, `on it at ${p.x.toFixed(0)}: ${(R.floor - p.y).toFixed(0)}`); }
  assert.ok(Math.min(...ys) < R.floor - S.h + 1); for (let n = 0; n < 200 && p.x < S.x + S.w / 2 + 20; n++) r.frame({ right: true }); run(r, 10); assert.ok(Math.abs(p.y - R.floor) < 1, 'and down again');
  assert.equal(it.count.hops, 0);
  const ground = (it as unknown as { ground: (x: number) => number }).ground;
  assert.equal(ground(S.x), R.floor - S.h);
  for (const q of (r.e as unknown as { platforms: Array<{ x: number; y: number; width: number; broken?: boolean }> }).platforms) if (q.y < R.floor && q.y > R.floor - 60) q.broken = true;
  assert.equal(ground(S.x), R.floor);
  // (and thrown on his back by something else: his thumb is dead, and it is no deed)
  H.tumble(1); const x = p.x, n = it.count.hops; run(r, 15, { left: true, ...HOP }); assert.ok(p.x > x + 20, `sent ${(p.x - x).toFixed(0)}`); assert.equal(it.count.hops, n);
});
