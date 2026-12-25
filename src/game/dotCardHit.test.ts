import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CardTrail, TRAIL_MS } from './dotCardHit.ts';
import { TouchGestures, TUNING } from './touchGestures.ts';

// R-165.201: Dot's card perched, sliding with the camera at a mushroom bounce (1-2): FIX-A's real-page runs had it move about 30 px a
// frame; the finger aimed at where the player SAW it lands a few frames later, beside the box it is drawn in now.
function bounce(trail: CardTrail, t0: number) {
  // 12 frames at 30 fps, the card 220 x 70 sliding up 30 px a frame from y 400
  for (let i = 0; i < 12; i++) trail.note(100, 400 - 30 * i, 220, 70, t0 + i * 33.3);
  return t0 + 11 * 33.3;
}

test('dotCardHit: a finger on where the card was drawn a moment ago is the card\'s, mid-bounce (the planted case: 3 of 10 punched)', () => {
  const trail = new CardTrail();
  const now = bounce(trail, 1000);
  // the card is now at y 70..140; the finger lands at y 250, where the card was 6 frames (200 ms) ago: the card's, not a punch
  assert.equal(trail.hit(210, 250, now + 5), true);
  // where it was 11 frames (371 ms) ago is past the trail: the game's
  assert.equal(trail.hit(210, 420, now + 5), false);
  // where it is now: the card's too (the DOM box takes it first on the page; the trail agrees)
  assert.equal(trail.hit(210, 100, now + 5), true);
  // beside every box it was in: the game's
  assert.equal(trail.hit(20, 420, now + 5), false);
  assert.equal(trail.hit(210, 600, now + 5), false);
});

test('dotCardHit: only the last TRAIL_MS counts, so a real jump or punch near a card is not eaten', () => {
  const trail = new CardTrail();
  trail.note(100, 400, 220, 70, 1000);
  trail.note(100, 100, 220, 70, 1000 + 33);
  // the box at y 400 was last drawn at 1000: a finger there TRAIL_MS later is the game's again
  assert.equal(trail.hit(210, 420, 1000 + TRAIL_MS - 1), true);
  assert.equal(trail.hit(210, 420, 1000 + TRAIL_MS + 1), false);
  // a card that stays put stays the card's for as long as it is up (its box's time moves on with each frame)
  for (let t = 1100; t < 5000; t += 33) trail.note(100, 100, 220, 70, t);
  assert.equal(trail.hit(210, 120, 5000), true);
  assert.ok(TRAIL_MS <= 300, 'a reaction, not longer');
});

test('dotCardHit: a claimed finger never reaches the game; its lift taps the card once, a cancel taps nothing; a card taken down frees the spot', () => {
  const trail = new CardTrail();
  let taps = 0;
  trail.setTap(() => taps++);
  // (every box in these tests is card 0's)
  const now = bounce(trail, 1000);
  assert.equal(trail.claim(7, 210, 250, now), true);
  assert.equal(trail.owns(7), true);
  trail.release(7, true);
  assert.equal(taps, 1);
  assert.equal(trail.owns(7), false);
  // released twice (a duplicate lift): one tap
  trail.release(7, true);
  assert.equal(taps, 1);
  // a system gesture took it: no tap
  assert.equal(trail.claim(8, 210, 250, now), true);
  trail.release(8, false);
  assert.equal(taps, 1);
  // a finger beside the card is the game's
  assert.equal(trail.claim(9, 20, 250, now), false);
  assert.equal(trail.owns(9), false);
  // a finger whose lift was never reported (CT-16) is let go when the glass no longer has it, and a new finger with its number starts fresh
  assert.equal(trail.claim(10, 210, 250, now), true);
  trail.keepOnly([]);
  assert.equal(trail.owns(10), false);
  assert.equal(trail.claim(11, 210, 250, now), true);
  assert.equal(trail.claim(11, 20, 900, now + 10), false);
  assert.equal(trail.owns(11), false);
  // the card is down (gone, paused): its old spots are the game's at once
  trail.clear();
  assert.equal(trail.hit(210, 100, now + 1), false);
});

test('dotCardHit: the touch layer asks the trail before any gesture, on every down, move, lift and cancel (TouchController.tsx)', () => {
  // (the component's own handlers: the safety net's window listener above them has an onEnd of its own)
  const all = readFileSync(new URL('../components/TouchController.tsx', import.meta.url), 'utf8');
  const src = all.slice(all.indexOf('const onStart'));
  // the claim comes before the finger is handed to the gestures or the recorder
  const start = src.slice(src.indexOf('const onStart'), src.indexOf('const onMove'));
  assert.ok(start.indexOf('cardTrail.claim(') > 0 && start.indexOf('cardTrail.claim(') < start.indexOf('fingerDown('), 'claim before the finger is the game\'s');
  assert.ok(start.includes('cardTrail.keepOnly('), 'stale claims let go with the gestures\' own');
  const move = src.slice(src.indexOf('const onMove'), src.indexOf('const onCancel'));
  assert.ok(move.includes('fingerMove(') && move.indexOf('cardTrail.owns(') > 0 && move.indexOf('cardTrail.owns(') < move.indexOf('fingerMove('), 'a claimed finger never steers while it is the card\'s');
  const cancel = src.slice(src.indexOf('const onCancel'), src.indexOf('const onEnd'));
  assert.ok(cancel.includes('cardTrail.cancel(') && cancel.indexOf('cardTrail.owns(') < cancel.indexOf('fingerCancel('));
  const end = src.slice(src.indexOf('const onEnd'), src.indexOf('return ('));
  assert.ok(end.includes('cardTrail.up(') && end.includes('fingerUp(') && end.indexOf('cardTrail.owns(') < end.indexOf('fingerUp('), 'a claimed finger never jumps or punches on its lift');
  // the gestures and the recorder hear of a finger in one place each: no handler goes round the trail
  for (const q of ['G.down(', 'G.up(', 'G.move(', "recorder.touch('d'", "recorder.touch('u'"]) { assert.equal(all.split(q).length, 2, `${q} once`); assert.ok(all.indexOf(q) < all.indexOf('const onStart'), q); }
  // and both controllers take a card's finger that is no tap
  for (const c of ['TouchController', 'PadController']) assert.match(readFileSync(new URL(`../components/${c}.tsx`, import.meta.url), 'utf8'), /cardTrail\.setGame\(\{[\s\S]*cardTrail\.setGame\(null\)/, c);
  // and the card's view feeds the trail with every box it draws the card in, and clears it when the card is down
  const dg = readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8');
  assert.ok(dg.includes('cardTrail.note(bx, by, run.bw, run.bh, now, cur.n)'), 'each frame the card is drawn');
  // (and each frame of its fade, where it last stood: the second case the real page found, a card fading at its reading time)
  const fade = dg.slice(dg.indexOf('!cur && now < run.fadeUntil'));
  assert.ok(fade.indexOf('cardTrail.note(run.lastBx, run.lastBy, run.bw, run.bh, now, run.trailN)') > 0 && fade.indexOf('cardTrail.note(') < fade.indexOf('} else {'));
  assert.ok((dg.match(/cardTrail\.clear\(\)/g) ?? []).length >= 2, 'paused or unmounted: nothing is the card\'s');
  assert.ok(dg.includes('cardTrail.setTap((n)') && dg.includes('c.n !== n'), 'a trail tap taps only the card the finger went down on');
  // (her card and her Skip button tell the trail of a finger on them, on the very element it went down on; and each frame asks who has rested too long)
  assert.ok(dg.includes('onTouchStart={cardTouch(show!.n)}') && dg.includes('onTouchStart={cardTouch(-1, true)}') && dg.includes('const el = e.target') && dg.includes('cardTrail.tick(now)'));
});

test('dotCardHit: a card fading out at its reading time is still the card\'s under the finger (the real page\'s second case: 3 of 20 runs)', () => {
  const trail = new CardTrail();
  const tapped: number[] = [];
  trail.setTap((n) => tapped.push(n));
  // card 4 up at (134, 160) until 5000, then its 0.3 s fade where it stood (DotGuide notes each frame of it), then gone
  for (let t = 4000; t <= 5000; t += 33) trail.note(100, 160, 220, 70, t, 4);
  for (let t = 5033; t <= 5300; t += 33) trail.note(100, 160, 220, 70, t, 4);
  // the finger lands 150 ms after the fade ended, where the player saw the fading card: the card's, not a punch
  assert.equal(trail.claim(1, 134, 195, 5450), true);
  trail.release(1, true);
  assert.deepEqual(tapped, [4]);
  // past the trail it is the game's again
  assert.equal(trail.claim(2, 134, 195, 5300 + TRAIL_MS + 1), false);
});

test('dotCardHit: a finger on where the last card stood taps that card, never the one that has just replaced it elsewhere', () => {
  const trail = new CardTrail();
  const tapped: number[] = [];
  trail.setTap((n) => tapped.push(n));
  trail.note(100, 160, 220, 70, 1000, 7);
  trail.note(500, 600, 220, 70, 1033, 8);
  assert.equal(trail.claim(1, 134, 195, 1100), true);
  trail.release(1, true);
  assert.equal(trail.claim(2, 600, 620, 1100), true);
  trail.release(2, true);
  assert.deepEqual(tapped, [7, 8]);
});

// ── A THUMB PUT DOWN ON A CARD TO WALK (DIRECT-63, 12-23: every level, he stood still under a held thumb till it lifted)
type Told = Array<[string, number, number?, number?, number?]>;
function carded(on: 'card' | 'trail') {
  const trail = new CardTrail(), told: Told = [], taps: number[] = [], given: number[] = [];
  trail.setTap((n) => taps.push(n));
  trail.setGiven((n) => given.push(n));
  trail.setGame({ down: (id, x, y, t) => told.push(['down', id, x, y, t]), move: (id, x, y, t) => told.push(['move', id, x, y, t]), up: (id, x, y, t) => told.push(['up', id, x, y, t]), cancel: (id, t) => told.push(['cancel', id, t]) });
  trail.note(100, 100, 220, 70, 1000, 5);
  if (on === 'card') trail.take(7, 5, 200, 130, 1000);
  else assert.ok(trail.claim(7, 200, 130, 1000));
  return { trail, told, taps, given };
}

test('a tap is the card\'s, on it and on its trail, though the thumb rolls a little; a click after it is none of the game\'s business', () => {
  for (const on of ['card', 'trail'] as const) {
    const { trail, told, taps } = carded(on);
    trail.move(7, 200 + TUNING.tapPx - 1, 130, 1080);
    trail.tick(1000 + TUNING.holdMs - 1);
    trail.up(7, 210, 130, 1000 + TUNING.holdMs - 1);
    assert.deepEqual([told, taps], [[], [5]], on);
  }
});

test('more than a tap\'s way: it is his steering thumb, and the game hears all of it, from where and when it went down; it taps nothing', () => {
  for (const on of ['card', 'trail'] as const) {
    const { trail, told, taps, given } = carded(on);
    assert.equal(trail.move(7, 212, 130, 1030), false);
    assert.equal(trail.move(7, 200 + TUNING.tapPx + 3, 131, 1060), true);
    assert.deepEqual(told, [['down', 7, 200, 130, 1000], ['move', 7, 212, 130, 1030], ['move', 7, 200 + TUNING.tapPx + 3, 131, 1060]], on);
    assert.equal(trail.owns(7), false);
    // (one on the card itself: the glass goes on telling the card, which passes it on. One on the trail went down on the touch layer, which hears the rest by itself: never twice)
    trail.move(7, 300, 130, 1100);
    trail.up(7, 300, 130, 1200);
    if (on === 'card') assert.deepEqual(told.slice(3), [['move', 7, 300, 130, 1100], ['up', 7, 300, 130, 1200]]);
    assert.deepEqual([taps, given], [[], [5]], on);
  }
  const { trail, told, taps } = carded('card');
  trail.move(7, 300, 130, 1100); trail.cancel(7, 1200);
  assert.deepEqual([told.at(-1), taps], [['cancel', 7, 1200], []]);
});

test('longer than a tap: the same, without a move: in a frame\'s tick, or at the latest as it lifts', () => {
  for (const on of ['card', 'trail'] as const) {
    const a = carded(on);
    a.trail.tick(1000 + TUNING.holdMs + 1);
    assert.deepEqual([a.told, a.taps], [[['down', 7, 200, 130, 1000]], []], on);
    const b = carded(on);
    b.trail.up(7, 201, 130, 1000 + TUNING.holdMs + 20);
    assert.deepEqual([b.told.map((q) => q[0]), b.taps], [['down', 'up'], []], on);
  }
  // her Skip tips button may be pressed as long as he likes: only a slide off it is a thumb
  const { trail, told, taps } = carded('card');
  trail.take(8, -1, 200, 130, 1000, true);
  trail.cancel(7, 1001);
  trail.tick(9000); trail.up(8, 200, 130, 9001);
  assert.deepEqual([told, taps], [[], [-1]]);
  trail.take(8, -1, 200, 130, 9100, true);
  trail.move(8, 260, 130, 9160);
  assert.equal(told[0][0], 'down');
});

test('with no controller up nobody takes it: it stays the card\'s, and a new finger of the same number starts afresh', () => {
  const { trail, told, taps } = carded('card');
  trail.setGame(null);
  trail.move(7, 400, 130, 1100); trail.tick(5000);
  assert.ok(trail.owns(7));
  trail.up(7, 400, 130, 5001);
  assert.deepEqual([told, taps], [[], [5]]);
  const b = carded('card');
  b.trail.move(7, 300, 130, 1100); // (given; its lift is never reported)
  b.trail.take(7, 6, 200, 130, 3000);
  b.trail.up(7, 200, 130, 3100);
  assert.deepEqual(b.taps, [6]);
  b.trail.take(9, 6, 200, 130, 4000); b.trail.move(9, 300, 130, 4050); b.trail.keepOnly([]);
  const n = b.told.length; b.trail.move(9, 320, 130, 4100);
  assert.equal(b.told.length, n, 'a finger that is no longer on the glass');
});

test('through the real recogniser: a slide begun on a card walks him, turning round turns him, its lift lets go; a quick flick up jumps', () => {
  const said: string[] = [], none = () => {};
  const G = new TouchGestures({ move: (d: string) => said.push(`move ${d}`), duck: none, jumpPress: () => said.push('jump'), jumpRelease: none, punch: () => said.push('punch'), punchCancel: none, kick: () => said.push('kick'), mega: () => said.push('mega'), climb: none, feedback: none } as never, () => 844);
  const trail = new CardTrail();
  trail.setGame({ down: (id, x, y, t) => G.down(id, x, y, t), move: (id, x, y, t) => G.move(id, x, y, t), up: (id, x, y, t) => G.up(id, x, y, t), cancel: (id, t) => G.cancelFinger(id, t) });
  trail.take(1, 5, 200, 300, 1000);
  for (let i = 1; i <= 12; i++) trail.move(1, 200 + i * 5, 300, 1000 + i * 33);
  assert.deepEqual(said, ['move right']);
  for (let i = 1; i <= 20; i++) trail.move(1, 260 - i * 5, 300, 1400 + i * 33);
  assert.equal(said.at(-1), 'move left');
  trail.up(1, 160, 300, 2200);
  assert.equal(said.at(-1), 'move none');
  said.length = 0;
  trail.take(2, 5, 600, 300, 3000);
  for (let i = 1; i <= 5; i++) trail.move(2, 600, 300 - i * 18, 3000 + i * 16);
  trail.up(2, 600, 205, 3090);
  assert.ok(said.includes('jump') && !said.includes('punch'), said.join(', '));
});
